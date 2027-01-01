-- DRAFT. Source must be an isolated restored snapshot of academy.records.
-- Run once after 001. A failure rolls back the entire import.
begin;
do $$ begin
 if not exists(select 1 from academy.records where id='lessons' and jsonb_typeof(data)='array' and jsonb_array_length(data)>0) then
  raise exception 'Missing source lessons';
 end if;
 if exists(select 1 from academy_v2.profiles) or exists(select 1 from academy_v2.lessons) then
  raise exception 'Destination must be empty';
 end if;
end $$;
insert into academy_v2.profiles(legacy_id,telegram_id,display_name)
select id,case when data->>'tg' ~ '^[0-9]+$' then (data->>'tg')::bigint end,coalesce(nullif(data->>'name',''),'Ученик')
from academy.records where id like 's-%';
insert into academy_v2.modules(course_id,title,position)
select id,'Импорт существующих уроков',1 from academy_v2.courses;
insert into academy_v2.lessons(course_id,module_id,title,position,body)
select c.id,m.id,l.item->>'title',l.n::int,coalesce(l.item->>'body','')
from academy.records r join academy_v2.courses c on c.slug=case r.id when 'lessons' then 'vk' when 'lessons-decor' then 'decor' end
join academy_v2.modules m on m.course_id=c.id
cross join lateral jsonb_array_elements(r.data) with ordinality l(item,n);
insert into academy_v2.tests(lesson_id)
select id from academy_v2.lessons;
insert into academy_v2.questions(test_id,position,prompt,options,correct_indices)
select t.id,q.n::int,q.item->>'title',q.item->'options',q.item->'key'
from academy.records r join academy_v2.courses c on c.slug=case r.id when 'lessons' then 'vk' when 'lessons-decor' then 'decor' end
cross join lateral jsonb_array_elements(r.data) with ordinality l(item,n)
join academy_v2.lessons x on x.course_id=c.id and x.position=l.n
join academy_v2.tests t on t.lesson_id=x.id
cross join lateral jsonb_array_elements(coalesce(l.item->'quiz','[]'::jsonb)) with ordinality q(item,n);
-- Keep external media references privately; no public asset links published.
insert into academy_v2.materials(lesson_id,kind,title,locator,position)
select x.id,'legacy','Импортированная ссылка',jsonb_build_object('video',l.item->'video','files',l.item->'files'),1
from academy.records r join academy_v2.courses c on c.slug=case r.id when 'lessons' then 'vk' when 'lessons-decor' then 'decor' end
cross join lateral jsonb_array_elements(r.data) with ordinality l(item,n)
join academy_v2.lessons x on x.course_id=c.id and x.position=l.n
where l.item ? 'video' or l.item ? 'files';
-- Initial VK lesson had hardcoded media streaming, not file rows; map only the private legacy identifiers.
insert into academy_v2.materials(lesson_id,kind,title,locator,position)
select l.id,'legacy',v.title,jsonb_build_object('legacy_media_index',v.idx,'bucket','lessons'),v.idx+2
from academy_v2.lessons l join academy_v2.courses c on c.id=l.course_id
cross join (values(0,'Глоссарий'),(1,'Видео 1'),(2,'Видео 2'),(3,'Видео 3')) v(idx,title)
where c.slug='vk' and l.position=1;
-- Existing demo access is preserved for review, never considered paid.
with legacy as (
 select p.id profile_id,c.id course_id,c.slug,r.data,case when c.slug='decor' then r.data->'decor' else r.data end state
 from academy.records r join academy_v2.profiles p on p.legacy_id=r.id cross join academy_v2.courses c
 where (c.slug='vk' and coalesce(r.data->>'course','vk')='vk') or (c.slug='decor' and r.data ? 'decor')
)
insert into academy_v2.enrollments(profile_id,course_id,tariff_id,status,source,starts_at,ends_at)
select z.profile_id,z.course_id,t.id,'pending_review',
 case when z.state->>'demo'='true' then 'legacy_demo' else 'legacy_invite' end,
 case when z.state->>'start' ~ '^[0-9]+$' then to_timestamp((z.state->>'start')::double precision/1000) end,
 case when z.state->>'until' ~ '^[0-9]+$' then to_timestamp((z.state->>'until')::double precision/1000) end
from legacy z left join academy_v2.tariffs t on t.course_id=z.course_id and t.title=z.state->>'plan'
where z.state ? 'plan';
insert into academy_v2.legacy_progress(enrollment_id,done,tries,last_score,last_attempt_at)
select e.id,coalesce((s.state->>'done')::int,0),coalesce((s.state->>'tries')::int,0),s.state->>'score',
 case when s.state->>'last' ~ '^[0-9]+$' then to_timestamp((s.state->>'last')::double precision/1000) end
from academy_v2.enrollments e join academy_v2.profiles p on p.id=e.profile_id
join academy.records r on r.id=p.legacy_id join academy_v2.courses c on c.id=e.course_id
cross join lateral (select case when c.slug='decor' then r.data->'decor' else r.data end state) s;
do $$ begin
 if (select count(*) from academy_v2.profiles)<>(select count(*) from academy.records where id like 's-%') then raise exception 'Profile mismatch'; end if;
 if (select count(*) from academy_v2.lessons)<>(select sum(jsonb_array_length(data)) from academy.records where id in ('lessons','lessons-decor')) then raise exception 'Lesson mismatch'; end if;
 if exists(select 1 from academy_v2.enrollments where status='active') or exists(select 1 from academy_v2.payments) then raise exception 'Unexpected active access or payment'; end if;
end $$;
commit;
