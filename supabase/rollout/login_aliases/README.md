# Login aliases rollout (NOT a migration)

These files are deliberately outside `drizzle/migrations` and are never applied
automatically. Apply them only after the login code that reads them has been
published separately and reviewed.

Order:
1. `01_schema.sql` – alias tables, attempt limits, service-only RPCs.
2. Publish login code with `LOGIN_ALIASES_ENABLED=true` server env.
3. `10_joachim_helms_consolidation.sql` – one-person decision (idempotent).
4. Auth step (defense in depth, via existing admin tooling): ban the retired
   account `86ba346a-…` so its old password can no longer open an empty session.

Rollback: `11_joachim_helms_rollback.sql`, then `02_schema_rollback.sql` if needed.
Local isolated tests: `supabase/tests/login_aliases_run.sh`.
