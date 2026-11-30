import { describe, expect, it, vi } from "vitest";
import { signInWithEmailPassword, GENERIC_LOGIN_ERROR } from "../loginAlias";
import { aliasPasswordSignIn, type AliasServerDeps } from "../loginAlias.server";

const session = { access_token: "a", refresh_token: "r" };
const owner = "00000000-0000-0000-0000-0000000000b1";

function server(over: Partial<AliasServerDeps> = {}) {
  const deps: AliasServerDeps = {
    resolve: vi.fn(async (e: string) => e === "afdeling@example.test" ? { is_alias: true, user_id: owner } : e === "wacht@example.test" ? { is_alias: true, user_id: null } : { is_alias: false, user_id: null }),
    primaryEmail: vi.fn(async () => "bestuurder@example.test"),
    passwordSignIn: vi.fn(async (_e: string, p: string) => p === "persoonlijk-ww" ? session : null),
    ...over,
  };
  return deps;
}

describe("alias sign-in on the server", () => {
  it("signs in an approved alias as the single owner with the owner's own password", async () => {
    const d = server();
    expect(await aliasPasswordSignIn(d, " Afdeling@Example.test ", "persoonlijk-ww", "ip")).toEqual({ alias: true, ok: true, session });
    expect(d.passwordSignIn).toHaveBeenCalledWith("bestuurder@example.test", "persoonlijk-ww");
  });
  it("mailbox access alone is not enough: wrong password fails generically", async () => {
    expect(await aliasPasswordSignIn(server(), "afdeling@example.test", "wachtwoord-van-mailbox", "ip")).toEqual({ alias: true, ok: false });
  });
  it("pending, revoked-by-limit or rate-limited aliases never call Auth", async () => {
    const d = server();
    expect(await aliasPasswordSignIn(d, "wacht@example.test", "persoonlijk-ww", "ip")).toEqual({ alias: true, ok: false });
    expect(d.passwordSignIn).not.toHaveBeenCalled();
  });
  it("unknown addresses are left to normal login", async () => {
    expect(await aliasPasswordSignIn(server(), "lid@example.test", "x", "ip")).toEqual({ alias: false });
  });
});

describe("browser password sign-in", () => {
  const browser = (alias: Awaited<ReturnType<typeof aliasPasswordSignIn>>) => ({
    aliasSignIn: vi.fn(async () => alias),
    directSignIn: vi.fn(async (_e: string, p: string) => ({ error: p === "goed" ? null : { message: "Invalid login credentials" } })),
    setSession: vi.fn(async () => ({ error: null })),
  });
  it("ordinary member login is unchanged", async () => {
    const d = browser({ alias: false });
    expect(await signInWithEmailPassword(d, "Lid@Example.test", "goed")).toEqual({ error: null, invalidCredentials: false });
    expect(d.directSignIn).toHaveBeenCalledWith("lid@example.test", "goed");
  });
  it("ordinary wrong password keeps the generic message", async () => {
    expect((await signInWithEmailPassword(browser({ alias: false }), "lid@example.test", "fout")).error).toBe(GENERIC_LOGIN_ERROR);
  });
  it("a refused alias never falls back to a direct login with that address", async () => {
    const d = browser({ alias: true, ok: false });
    const r = await signInWithEmailPassword(d, "joachim@coffeeshopbond.nl", "oud-ww");
    expect(r).toEqual({ error: GENERIC_LOGIN_ERROR, invalidCredentials: true });
    expect(d.directSignIn).not.toHaveBeenCalled();
  });
  it("an accepted alias installs the Auth-issued session only", async () => {
    const d = browser({ alias: true, ok: true, session });
    expect((await signInWithEmailPassword(d, "afdeling@example.test", "x")).error).toBeNull();
    expect(d.setSession).toHaveBeenCalledWith(session);
  });
  it("an unreachable alias check falls back to normal login", async () => {
    const d = { ...browser({ alias: false }), aliasSignIn: vi.fn(async () => { throw new Error("offline"); }) };
    expect((await signInWithEmailPassword(d, "lid@example.test", "goed")).error).toBeNull();
  });
});
