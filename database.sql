create schema if not exists academy;
create table academy.records (id text primary key, data jsonb not null);
alter table academy.records enable row level security;
create function public.school(k text, v jsonb default null) returns jsonb language plpgsql security definer set search_path='' as $$
begin
if encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-school','UTF8')),'hex') is distinct from 'HASH' then raise exception 'denied'; end if;
if k='all' then return (select jsonb_object_agg(id,data) from academy.records where id like 's-%'); end if;
if v is not null then insert into academy.records values(k,v) on conflict(id) do update set data=excluded.data; end if;
return (select data from academy.records where id=k);
end;$$;
revoke all on function public.school(text,jsonb) from public;
grant execute on function public.school(text,jsonb) to anon;
insert into storage.buckets(id,name,public) values('lessons','lessons',false);
create policy staff_read on storage.objects for select to anon using(bucket_id='lessons' and encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-school','UTF8')),'hex')='HASH');
create policy staff_write on storage.objects for insert to anon with check(bucket_id='lessons' and encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-school','UTF8')),'hex')='HASH');
