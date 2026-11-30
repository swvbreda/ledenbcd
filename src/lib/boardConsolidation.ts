/** Supported Auth Admin archiving only. Never authenticates as either account. */
export type ArchiveUser = {
  id: string; email?: string; email_confirmed_at?: string;
  banned_until?: string; deleted_at?: string;
};
export type BoardArchivePair = { decision: string; canonicalId: string; sourceId: string; primary: string; alias: string };
export const BOARD_ARCHIVE_PAIRS: readonly BoardArchivePair[] = [
  { decision: "board-bernard-2026-11-30", canonicalId: "15adafb2-cb6a-4212-8604-68d27814ba59", sourceId: "c12897fa-2b62-4796-addf-45870e8a33d5", primary: "bernard@coffeeshopbond.nl", alias: "info@coffeeshop-relax.nl" },
  { decision: "board-dorine-2026-11-30", canonicalId: "0646db6f-86f0-4fef-89ab-10f069782bc7", sourceId: "fb4bed57-445c-45d0-86a1-c4f1b0394b43", primary: "dorine@coffeeshopbond.nl", alias: "dorine@vanhamholding.com" },
  { decision: "board-stef-2026-11-30", canonicalId: "c10ee30e-c82e-47e5-8c81-ab97eb2fd69a", sourceId: "5d06a536-dae8-4dc3-bbf4-1a2e0e3e629b", primary: "stef@coffeeshopbond.nl", alias: "stef@thepink.nl" },
];
export interface ArchiveDeps {
  phase(decision: string): Promise<string | null>;
  read(id: string): Promise<ArchiveUser | null>;
  update(id: string, fields: { email: string; ban_duration: string; password: string }): Promise<void>;
  randomPassword(): string;
}

export async function archiveBoardSource(deps: ArchiveDeps, decision: string): Promise<"archived" | "already_archived"> {
  const pair = BOARD_ARCHIVE_PAIRS.find(p => p.decision === decision);
  if (!pair) throw new Error("unapproved_pair");
  const phase = await deps.phase(decision);
  if (phase !== "prepared" && phase !== "complete") throw new Error("not_prepared");
  const canonical = await deps.read(pair.canonicalId);
  const source = await deps.read(pair.sourceId);
  if (!canonical || canonical.id !== pair.canonicalId || canonical.email !== pair.primary || !canonical.email_confirmed_at || canonical.deleted_at || (canonical.banned_until && Date.parse(canonical.banned_until) > Date.now())) throw new Error("canonical_guard");
  const tomb = `retired+${pair.sourceId}@invalid.local`;
  if (!source || source.id !== pair.sourceId || !source.email_confirmed_at || source.deleted_at || ![pair.alias, tomb].includes(source.email ?? "")) throw new Error("source_guard");
  if (source.email === tomb && source.banned_until && Date.parse(source.banned_until) > Date.now()) return "already_archived";
  if (phase === "complete") throw new Error("archive_state_conflict");
  // Ban alone does NOT terminate sessions. Supported Admin password update calls
  // Auth's UpdatePassword → Logout(userId), clears pending tokens, and never mails.
  // Discard only the retired credential; canonical password/MFA are never touched.
  await deps.update(pair.sourceId, { email: tomb, ban_duration: "876000h", password: deps.randomPassword() });
  const after = await deps.read(pair.sourceId);
  if (!after || after.email !== tomb || !after.banned_until || Date.parse(after.banned_until) <= Date.now()) throw new Error("archive_readback_failed");
  return "archived";
}