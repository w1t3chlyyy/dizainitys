-- DRAFT only. Requires 001_schema.sql; apply exclusively to an isolated test database.
begin;
create table academy_v2.assignments (
 id bigint generated always as identity primary key,
 lesson_id bigint not null references academy_v2.lessons,
 title text not null, instructions text not null
);
create table academy_v2.submissions (
 id bigint generated always as identity primary key,
 assignment_id bigint not null references academy_v2.assignments,
 enrollment_id bigint not null references academy_v2.enrollments,
 body text not null default '', status text not null default 'pending' check (status in ('pending','accepted','revision')),
 reviewer_id bigint references academy_v2.profiles, review_comment text, submitted_at timestamptz default now(),
 unique(assignment_id,enrollment_id)
);
create table academy_v2.levels (
 id bigint generated always as identity primary key, title text not null, min_points integer not null unique check(min_points>=0)
);
create table academy_v2.rewards (
 id bigint generated always as identity primary key, title text not null, cost integer not null check(cost>0), stock integer not null check(stock>=0), archived boolean not null default false
);
create table academy_v2.points_ledger (
 id bigint generated always as identity primary key, profile_id bigint not null references academy_v2.profiles,
 amount integer not null check(amount<>0), reason text not null, created_at timestamptz not null default now()
);
create table academy_v2.redemptions (
 id bigint generated always as identity primary key, reward_id bigint not null references academy_v2.rewards,
 profile_id bigint not null references academy_v2.profiles, ledger_id bigint not null unique references academy_v2.points_ledger,
 status text not null default 'pending' check(status in ('pending','fulfilled','cancelled')), created_at timestamptz not null default now()
);
do $$ declare t text; begin
 foreach t in array array['assignments','submissions','levels','rewards','points_ledger','redemptions'] loop
  execute format('alter table academy_v2.%I enable row level security',t);
 end loop;
end $$;
revoke all on all tables in schema academy_v2 from public, anon, authenticated;
revoke all on all sequences in schema academy_v2 from public, anon, authenticated;
-- Server-side authorization plus transactional issuance with per-account locking
-- are required before activating points/rewards; do not grant client writes.
commit;
