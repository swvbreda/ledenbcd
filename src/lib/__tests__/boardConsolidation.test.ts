import { describe, expect, it, vi } from "vitest";
import { archiveBoardSource, BOARD_ARCHIVE_PAIRS, type ArchiveDeps } from "../boardConsolidation";

function fixture(index: number) {
  const pair = BOARD_ARCHIVE_PAIRS[index];
  if (!pair) throw new Error("fixture_pair");
  let archived = false;
  const update = vi.fn(async () => { archived = true; });
  const deps: ArchiveDeps = {
    phase: async () => "prepared",
    read: async id => id === pair.canonicalId
      ? { id, email: pair.primary, email_confirmed_at: "2026-01-01" }
      : { id, email: archived ? `retired+${id}@invalid.local` : pair.alias, email_confirmed_at: "2026-01-01", ...(archived ? { banned_until: "2126-01-01" } : {}) },
    update, randomPassword: () => "synthetic-test-only-discarded-credential",
  };
  return { pair, deps, update };
}
describe("three approved board consolidations", () => {
  it.each([0, 1, 2])("archives only the approved source, preserves canonical credentials and is idempotent: %i", async index => {
    const { pair, deps, update } = fixture(index);
    expect(await archiveBoardSource(deps, pair.decision)).toBe("archived");
    expect(update).toHaveBeenCalledExactlyOnceWith(pair.sourceId, {
      email: `retired+${pair.sourceId}@invalid.local`, ban_duration: "876000h", password: "synthetic-test-only-discarded-credential",
    });
    expect(await archiveBoardSource(deps, pair.decision)).toBe("already_archived");
    expect(update).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalledWith(pair.canonicalId, expect.anything());
  });
  it("refuses any unapproved pair including Joachim", async () => {
    const { deps, update } = fixture(0);
    await expect(archiveBoardSource(deps, "joachim-helms-2026-11-30")).rejects.toThrow("unapproved_pair");
    expect(update).not.toHaveBeenCalled();
  });
  it("does not change Auth before the transactional preparation", async () => {
    const { pair, deps, update } = fixture(0);
    deps.phase = async () => null;
    await expect(archiveBoardSource(deps, pair.decision)).rejects.toThrow("not_prepared");
    expect(update).not.toHaveBeenCalled();
  });
  it("refuses a changed canonical primary", async () => {
    const { pair, deps, update } = fixture(0);
    deps.read = async id => ({ id, email: "unexpected@example.test", email_confirmed_at: "2026-01-01" });
    await expect(archiveBoardSource(deps, pair.decision)).rejects.toThrow("canonical_guard");
    expect(update).not.toHaveBeenCalled();
  });
  it("refuses a source email mismatch", async () => {
    const { pair, deps, update } = fixture(0);
    const read = deps.read;
    deps.read = async id => id === pair.sourceId ? { id, email: "other@example.test", email_confirmed_at: "2026-01-01" } : read(id);
    await expect(archiveBoardSource(deps, pair.decision)).rejects.toThrow("source_guard");
    expect(update).not.toHaveBeenCalled();
  });
  it("fails closed when the supported API rejects the update", async () => {
    const { pair, deps } = fixture(0);
    deps.update = async () => { throw new Error("provider_rejected"); };
    await expect(archiveBoardSource(deps, pair.decision)).rejects.toThrow("provider_rejected");
  });
});