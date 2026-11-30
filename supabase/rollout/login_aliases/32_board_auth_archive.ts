// Explicit operational command, not a server endpoint or migration.
// Requires 31_board_prepare.sql; never creates sessions, sends mail, or logs credentials.
import { createClient } from "@supabase/supabase-js";
import { archiveBoardSource, BOARD_ARCHIVE_PAIRS, type ArchiveDeps } from "../../../src/lib/boardConsolidation";

const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
if (!url || !key) throw new Error("Auth Admin credentials unavailable");
const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const apply = process.argv.includes("--apply");
const deps: ArchiveDeps = {
  phase: async decision => {
    const { data, error } = await admin.from("identity_consolidations").select("execution_phase,status").eq("decision_key", decision).maybeSingle();
    if (error || data?.status !== "applied") return null;
    return data.execution_phase;
  },
  read: async id => {
    const { data, error } = await admin.auth.admin.getUserById(id);
    if (error || !data.user) return null;
    return data.user;
  },
  update: async (id, fields) => {
    if (!apply) throw new Error("--apply required");
    const { error } = await admin.auth.admin.updateUserById(id, fields);
    if (error) throw new Error("Supported Auth Admin archive rejected; operation remains safely prepared");
  },
  randomPassword: () => crypto.randomUUID() + crypto.randomUUID(),
};
for (const pair of BOARD_ARCHIVE_PAIRS) {
  if (!apply) { console.log(pair.decision + ": " + (await deps.phase(pair.decision) ?? "not prepared")); continue; }
  console.log(pair.decision + ": " + await archiveBoardSource(deps, pair.decision));
}