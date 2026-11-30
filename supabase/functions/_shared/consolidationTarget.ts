/** Retired UUIDs are read-only historical identities in account administration. */
export function isArchivedMutation(action: string, userId: unknown, archivedIds: ReadonlySet<string>): boolean {
  return action !== "list" && typeof userId === "string" && archivedIds.has(userId);
}