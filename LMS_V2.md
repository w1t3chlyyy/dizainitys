# LMS v2 — isolated foundation
This branch is not production-ready. Build rejects VERCEL_ENV=production. Deploy only a Preview; the static fixture intentionally uses synthetic data and no services. Existing account/course/Telegram API exports reject every request, including demonstration purchases. No production environment values are needed or allowed. Do not merge into main.
 
## Database
SQL drafts in migrations-v2/ are intended only for an isolated restored database, not production. Supabase CLI/PostgreSQL was unavailable for execution; do not deploy the migrations until PostgreSQL validation and permissions/advisors checks pass. Restore the private logical snapshot of academy.records into isolated academy.records first. Storage manifest is metadata only; copy the actual files privately before media tests. Do not commit any real snapshot, lesson content, tokens, or learner data to this public repository. Legacy invitations/demo entitlements become pending_review; no payment is fabricated. Aggregate progress is kept separately because old records do not contain individual attempts. First lesson's legacy media identifiers require a future secured media adapter. Verify 003, compare all counts, then design scoped server-side data-access and Telegram authentication. All tables remain closed to anon/authenticated; there is no public service key. Production migration needs approval and a tested rollback plan.
 
## Verification
node --test tests/*.test.js
VERCEL_ENV=preview node scripts/preview-build.js
The first course fixture is synthetic; real first lesson and answers stay in private backup and existing database. Real payment requires a verified provider webhook with idempotency, server-side price checks and transactional entitlement issuance. Preview is not an LMS for paying students.
