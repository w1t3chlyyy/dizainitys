-- DRAFT: execute only on a disposable isolated PostgreSQL/Supabase database.
-- No legacy table is altered, no API roles are granted privileges.
begin;
create schema academy_v2;
revoke all on schema academy_v2 from public, anon, authenticated;
create table academy_v2.profiles (
 id bigint generated always as identity primary key,
 legacy_id text unique, telegram_id bigint unique, display_name text not null,
 role text not null default 'student' check(role in ('student','teacher','admin','partner')),
 created_at timestamptz not null default now()
);
create table academy_v2.courses (
 id bigint generated always as identity primary key, slug text not null unique,
 title text not null, published boolean not null default false
);
create table academy_v2.tariffs (
 id bigint generated always as identity primary key, course_id bigint not null references academy_v2.courses,
 code text not null, title text not null, price_kopecks bigint not null check(price_kopecks>=0),
 currency text not null default 'RUB' check(currency='RUB'), access_days integer not null check(access_days>0),
 unique(course_id,code), unique(course_id,id)
);
create table academy_v2.modules (
 id bigint generated always as identity primary key, course_id bigint not null references academy_v2.courses,
 title text not null, position integer not null check(position>0), unique(course_id,position),unique(course_id,id)
);
create table academy_v2.lessons (
 id bigint generated always as identity primary key, course_id bigint not null references academy_v2.courses,
 module_id bigint not null, title text not null, position integer not null check(position>0),
 body text not null default '', published boolean not null default false,
 gate text not null default 'test' check(gate in ('none','test','video','homework','both')),
 foreign key(course_id,module_id) references academy_v2.modules(course_id,id),
 unique(module_id,position),unique(course_id,id)
);
create table academy_v2.materials (
 id bigint generated always as identity primary key, lesson_id bigint not null references academy_v2.lessons,
 kind text not null check(kind in ('video','pdf','image','link','legacy')),
 title text not null, locator jsonb not null, position integer not null check(position>0),
 unique(lesson_id,position)
);
create table academy_v2.tests (
 id bigint generated always as identity primary key, lesson_id bigint not null unique references academy_v2.lessons,
 passing_percent integer not null default 100 check(passing_percent between 1 and 100)
);
create table academy_v2.questions (
 id bigint generated always as identity primary key,test_id bigint not null references academy_v2.tests,
 position integer not null check(position>0), prompt text not null, options jsonb not null,
 correct_indices jsonb not null, unique(test_id,position),
 check(jsonb_typeof(options)='array' and jsonb_typeof(correct_indices)='array')
);
create table academy_v2.enrollments (
 id bigint generated always as identity primary key, profile_id bigint not null references academy_v2.profiles,
 course_id bigint not null references academy_v2.courses, tariff_id bigint,
 status text not null default 'pending_review' check(status in ('pending_review','active','suspended','expired')),
 source text not null check(source in ('paid','manual','legacy_demo','legacy_invite')),
 starts_at timestamptz, ends_at timestamptz, unique(profile_id,course_id), unique(id,course_id),
 foreign key(course_id,tariff_id) references academy_v2.tariffs(course_id,id)
);
create table academy_v2.payments (
 id bigint generated always as identity primary key,enrollment_id bigint not null references academy_v2.enrollments,
 provider text not null, provider_payment_id text not null, amount_kopecks bigint not null check(amount_kopecks>0),
 currency text not null default 'RUB' check(currency='RUB'),
 status text not null check(status in ('pending','confirmed','failed','refunded')),
 confirmed_at timestamptz, unique(provider,provider_payment_id),
 check(status<>'confirmed' or confirmed_at is not null)
);
create table academy_v2.lesson_progress (
 enrollment_id bigint not null,course_id bigint not null,lesson_id bigint not null,
 completed_at timestamptz, video_watched boolean not null default false, test_passed boolean not null default false,
 primary key(enrollment_id,lesson_id),foreign key(enrollment_id,course_id) references academy_v2.enrollments(id,course_id),
 foreign key(course_id,lesson_id) references academy_v2.lessons(course_id,id)
);
create table academy_v2.test_attempts (
 id bigint generated always as identity primary key,enrollment_id bigint not null references academy_v2.enrollments,
 test_id bigint not null references academy_v2.tests, score integer not null check(score>=0),
 total integer not null check(total>0 and score<=total), submitted_at timestamptz not null default now()
);
create table academy_v2.legacy_progress (
 enrollment_id bigint primary key references academy_v2.enrollments,
 done integer not null check(done>=0), tries integer not null check(tries>=0),
 last_score text, last_attempt_at timestamptz
);
-- Fail closed: current Telegram auth has no Supabase JWT; no direct client policies.
-- Design later: server-only database role + audited authorization and scoped grants.
do $$ declare t record; begin
 for t in select tablename from pg_tables where schemaname='academy_v2' loop
  execute format('alter table academy_v2.%I enable row level security',t.tablename);
 end loop;
end $$;
revoke all on all tables in schema academy_v2 from public, anon, authenticated;
revoke all on all sequences in schema academy_v2 from public, anon, authenticated;
insert into academy_v2.courses(slug,title) values ('vk','ПРОдвижение ВКонтакте'),('decor','Декоратор интерьера');
insert into academy_v2.tariffs(course_id,code,title,price_kopecks,access_days)
select c.id,t.code,t.title,t.price,t.days from academy_v2.courses c
cross join (values ('basic','Базовый',2370000,90),('standard','Стандарт',5070000,180),('premium','Премиум',8070000,365)) t(code,title,price,days)
where c.slug='vk';
commit;
