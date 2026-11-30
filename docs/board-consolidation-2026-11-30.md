# Three approved board consolidations

Scope: Bernard (member 8), Dorine (21), Stef (14), exactly the immutable pairs in `board_consolidation_pairs()` and `BOARD_ARCHIVE_PAIRS`. Joachim and all other identities are outside scope.

## Actual data checked before execution

Each canonical BCD account is confirmed, has its existing password and admin role, and has no member_profile. Each source has one confirmed email, one user role and exactly the matching member_profile. The merged contact rows uniquely identify the same board member. No source UUID occurs in tasks, project participation, external organization links, private documents, declarations, notifications or passkeys. Bernard and Stef each have one historical survey completion. Source sessions: Bernard 0, Dorine 2, Stef 4. Canonical sessions: Bernard 7, Dorine 1, Stef 0. No canonical verified Auth MFA factors exist; Dorine's source has an unverified TOTP factor, which stays on the archived source. Existing MFA requirements are unchanged; no factor is transferred or newly verified.

## Execution

1. Apply `30_board_consolidation.sql` and `34_board_rollback.sql` as one project migration. These install procedures only.
2. Apply `31_board_prepare.sql` as a project **data migration**. All three checks and profile moves are in one transaction. Sources are immediately denied by existing REST/Storage/role helpers. Original role rows stay inert history. Pending login-only aliases reserve the released names; no actor is fabricated.
3. Run `32_board_auth_archive.ts --apply`. Supported Auth Admin updates only each source: non-deliverable tombstone email, ban and a cryptographically random discarded password. No email-confirm flag, no mail, no session issuance, no Auth table SQL.
4. Apply `33_board_finish.sql` as a project data migration. It requires banned tombstone users, zero sessions/unrevoked refresh tokens and preserved canonical identity/MFA before activating aliases. Existing alias password login and MFA remain authoritative.
5. Deploy the existing `manage-users` function and publish the app. The older app remains compatible during the data saga.

Ban alone does not log out sessions. Supabase Auth `v2.186.0/internal/models/user.go`, `UpdatePassword` calls `Logout(userId)` for Admin password updates. Actual session/refresh-token readback, not that implementation assumption, gates completion.

## Audit and history

`identity_consolidations` stores explicit migration method, UUID mapping, profile/role rows, original addresses, non-secret MFA identifiers/statuses, source session count and original survey completion rows. No password, factor secret, recovery code, session cookie, JWT or refresh token is saved. Canonical credentials are never updated. The original survey rows keep their source foreign keys; `identity_survey_completions` exposes only the caller's own mapped completions. Accountbeheer labels archived source rows and disallows editing/deletion; the server independently rejects mutations targeting archived users.

## Rollback

Do not perform rollback without separate approval. For a completed operation:
1. Through Auth Admin restore each source's original email **while still banned** (no confirmation override).
2. Call the service-only `board_consolidation_rollback(decision)` through an explicitly approved data migration; unchanged profile/role checkpoints are mandatory. It moves the same profile row back, revokes the alias, preserves audit/FKs and leaves the source banned.
3. Unban only after readback. The source needs a **regular password reset** before reuse: its discarded password and old sessions are intentionally not recoverable. Canonical password/MFA/session state never changed. No rollback auto-sends mail or revives source sessions.

Prepared operations can be rolled back before the Auth step without restoring an email first. Rolled-back decisions cannot silently be re-applied; a new decision/review is required.

## Verification limits

## Production execution results

- Project migrations `0101_safe_three_board_consolidation_procedures`, `0102_prepare_three_approved_board_accounts`, `0103_activate_three_approved_board_login_aliases` applied successfully and read back.
- Supported Auth Admin archive command executed for all three source UUIDs, without creating sessions, deleting accounts or sending mail. All three have banned tombstone accounts, zero sessions and zero active refresh tokens. Canonical session counts remain 7/1/0.
- All three aliases are active on the approved canonical UUIDs, method `migration_assignment`, no mailbox verification timestamp, no pending code or fabricated administrator actor. Member profiles retain their original row IDs and member IDs 8/21/14 on canonical accounts.
- Production helper readback: canonical admin=true, source user=false, source board=false. Original role rows remain inert archived history, not effective permissions. Original source survey completions remain 1/0/1.
- Existing `manage-users` deployed (source SHA-256 `fc4bbf54bca16e510af45a226dab1dda4bc05659276ad4253a89e8a2e626b613`); unauthenticated request returns 401.
- 26 local SQL assertions plus explicit exception tests, 25 logic tests, 7 render tests and Deno check passed; automatic app build OK. No production password/MFA login was attempted, and no unrelated account changed by this procedure.
- Frontend publication requested for `https://leden.coffeeshopbond.nl` from commit `52e9369b`; the publication tool confirmed scheduling, not completed deployment.

Offline SQL covers the three approved identities, unapproved pair refusal, unique contact/profile/alias conflicts, unreviewed UUID/JSON links, atomicity, source JWT denial, surviving-session/refresh-token failure, idempotence, role/credential preservation, history privacy and rollback. Auth orchestration tests never use real passwords or produce sessions. No password/MFA login is attempted as these people.
