// Auth step for the Joachim Helms consolidation (run after 10_). Supported Auth Admin API only.
// Ban + move the retired account's address to a non-deliverable tombstone so no Auth
// account carries the alias (reset/OTP/signup can never reach it). Idempotent.
// Usage: bun 12_joachim_auth_step.ts [--apply | --rollback]   (default: dry run)
import { createClient } from "@supabase/supabase-js";
const OLD = "86ba346a-1bce-4880-bd1a-d9a971ecc8cb";
const ORIGINAL = "joachim@coffeeshopbond.nl";
const TOMB = `retired+${OLD}@invalid.local`;
const mode = process.argv[2] ?? "--dry-run";
const url = process.env["SUPABASE_URL"]!, key = process.env["SUPABASE_SERVICE_ROLE_KEY"]!;
const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: c } = await admin.from("identity_consolidations" as never).select("status").eq("decision_key", "joachim-helms-2026-11-30").maybeSingle();
const { data: u, error } = await admin.auth.admin.getUserById(OLD);
if (error || !u.user) throw new Error("retired account not found");
const state = { consolidation: (c as { status?: string } | null)?.status ?? null, email: u.user.email, banned_until: (u.user as { banned_until?: string }).banned_until ?? null };
console.log(JSON.stringify({ mode, before: state }));
if (mode === "--apply") {
  if (state.consolidation !== "applied") throw new Error("consolidation not applied; refusing");
  if (![ORIGINAL, TOMB].includes(String(u.user.email).toLowerCase())) throw new Error("unexpected email; refusing");
  const r = await admin.auth.admin.updateUserById(OLD, { ban_duration: "876000h", email: TOMB, email_confirm: true });
  if (r.error) throw new Error("auth update failed: " + r.error.message);
} else if (mode === "--rollback") {
  const r = await admin.auth.admin.updateUserById(OLD, { ban_duration: "none", email: ORIGINAL, email_confirm: true });
  if (r.error) throw new Error("auth rollback failed: " + r.error.message);
}
const { data: after } = await admin.auth.admin.getUserById(OLD);
console.log(JSON.stringify({ after: { email: after.user?.email, banned_until: (after.user as { banned_until?: string } | null)?.banned_until ?? null } }));
