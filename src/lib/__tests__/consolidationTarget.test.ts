import { describe, expect, it } from "vitest";
import { isArchivedMutation } from "../../../supabase/functions/_shared/consolidationTarget";

describe("archived account management boundary", () => {
  const source = "synthetic-source";
  const ids = new Set([source]);
  it.each(["delete", "update_user", "update_role", "reset_password", "link_member", "unlink_member"])("refuses %s on an archived source", action => {
    expect(isArchivedMutation(action, source, ids)).toBe(true);
  });
  it("still allows read-only account history", () => {
    expect(isArchivedMutation("list", source, ids)).toBe(false);
  });
  it("does not change ordinary account administration", () => {
    expect(isArchivedMutation("update_user", "different-canonical", ids)).toBe(false);
    expect(isArchivedMutation("create", undefined, ids)).toBe(false);
  });
});