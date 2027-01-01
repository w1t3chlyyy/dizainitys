-- Read only, run after the two drafts on an isolated database.
select (select count(*) from academy_v2.profiles) profiles,
 (select count(*) from academy_v2.courses) courses,
 (select count(*) from academy_v2.lessons) lessons,
 (select count(*) from academy_v2.questions) questions,
 (select count(*) from academy_v2.enrollments where status='active') active_enrollments,
 (select count(*) from academy_v2.payments) payments;
select c.relname,c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='academy_v2' and c.relkind='r';
