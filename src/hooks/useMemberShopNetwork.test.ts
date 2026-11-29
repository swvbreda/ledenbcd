import { describe, it, expect, vi } from "vitest";
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({}) }));
vi.mock("@/lib/callerClient", () => ({
  callerSupabase: vi.fn(),
  boundedSignal: () => undefined,
}));
import {
  readMemberShopNetwork,
  combineMemberShopNetwork,
  readMemberShopCounts,
  projectMemberShopNetwork,
  type MemberNetworkShop,
} from "./useMemberShopNetwork";
vi.mock("@/lib/memberOwnership.functions", () => ({
  getMemberOwnershipLinks: vi.fn(),
}));
const s = (id: string, kvk = "00123456", o: any = {}): MemberNetworkShop => ({
  id,
  bron_id: id,
  naam: id,
  straat: "Straat",
  huisnummer: "1",
  huisnummer_toevoeging: null,
  postcode: "1012AB",
  plaats: "Amsterdam",
  gemeente: "Amsterdam",
  kvk_nummer: kvk,
  telt_mee: true,
  vervallen: false,
  status: "verleend",
  ...o,
});
function db(shops: any[], links: any[], fail?: string) {
  return {
    from: (table: string) => {
      const filters: any[] = [];
      let a = 0,
        b = 999;
      const q: any = {
        select: () => q,
        eq: (k: string, v: any) => {
          filters.push([k, v]);
          return q;
        },
        order: () => q,
        range: (x: number, y: number) => {
          a = x;
          b = y;
          return q;
        },
        abortSignal: () => q,
        then: (ok: any, no: any) => {
          const rows = (table === "coffeeshop_register" ? shops : links)
            .filter((r) => filters.every(([k, v]) => r[k] === v))
            .slice(a, b + 1);
          return Promise.resolve({
            data: fail === table ? null : rows,
            error: fail === table ? { message: "read failed" } : null,
          }).then(ok, no);
        },
      };
      return q;
    },
  };
}
describe("aantoonbare zakelijke verbanden", () => {
  it("gebruikt een exact KvK-nummer inclusief voorloopnul en telt lidmaatschap niet samen", () => {
    const r = projectMemberShopNetwork(
      [s("own"), s("peer"), s("other", "99123456")],
      new Set(["own"]),
    );
    expect(r.eigen.map((x) => x.id)).toEqual(["own"]);
    expect(r.gelieerd.map((x) => x.id)).toEqual(["peer"]);
    expect(r.gelieerd[0].via_kvk).toBe("00123456");
  });
  it("een eigen tweede shop verschijnt niet als externe gelieerde shop", () =>
    expect(
      projectMemberShopNetwork([s("one"), s("two")], new Set(["one", "two"]))
        .gelieerd,
    ).toEqual([]));
  it("maakt geen verband uit gelijke naam, pandeigenaar of ontbrekend KvK", () =>
    expect(
      projectMemberShopNetwork(
        [s("own", ""), s("peer", "", { naam: "own" })],
        new Set(["own"]),
      ).gelieerd,
    ).toEqual([]));
  it("houdt vervallen dossiers en niet-meetellende verhuisaliassen buiten het huidige overzicht", () =>
    expect(
      projectMemberShopNetwork(
        [
          s("own"),
          s("old", "00123456", { vervallen: true }),
          s("alias", "00123456", { telt_mee: false }),
        ],
        new Set(["own"]),
      ).gelieerd,
    ).toEqual([]));
  it("een ingetrokken aanvraag sluit een bestaande open shop niet", () =>
    expect(
      projectMemberShopNetwork(
        [s("own"), s("peer", "00123456", { status: "ingetrokken" })],
        new Set(["own"]),
      ).gelieerd,
    ).toHaveLength(1));
  it("dedupliceert dezelfde bronidentiteit", () =>
    expect(
      projectMemberShopNetwork(
        [
          s("own"),
          s("p1", "00123456", { bron_id: "source" }),
          s("p2", "00123456", { bron_id: "source" }),
        ],
        new Set(["own"]),
      ).gelieerd,
    ).toHaveLength(1));
  it("gebruikt uitsluitend bevestigde member-shopkoppelingen", async () => {
    const r = await readMemberShopNetwork(
      db(
        [s("own"), s("peer")],
        [
          { member_id: 1, register_id: "own", status: "bevestigd" },
          { member_id: 1, register_id: "peer", status: "voorstel" },
        ],
      ),
      1,
    );
    expect(r.eigen.map((x) => x.id)).toEqual(["own"]);
    expect(r.gelieerd.map((x) => x.id)).toEqual(["peer"]);
  });
  for (const table of ["coffeeshop_member_links", "coffeeshop_register"])
    it(`meldt leesfouten uit ${table}`, async () => {
      await expect(
        readMemberShopNetwork(
          db(
            [s("own")],
            [{ member_id: 1, register_id: "own", status: "bevestigd" }],
            table,
          ),
          1,
        ),
      ).rejects.toThrow();
    });
  it("maakt een onleesbare bevestigde shop geen lege succesvolle lijst", async () => {
    await expect(
      readMemberShopNetwork(
        db([], [{ member_id: 1, register_id: "own", status: "bevestigd" }]),
        1,
      ),
    ).rejects.toThrow("Niet alle");
  });
  it("telt bevestigde shops per lid eenmaal; voorstellen en verhuisaliassen niet", async () => {
    const r = await readMemberShopCounts(
      db(
        [s("one"), s("two"), s("old", "00123456", { telt_mee: false })],
        [
          { id: "1", member_id: 1, register_id: "one", status: "bevestigd" },
          { id: "2", member_id: 1, register_id: "one", status: "bevestigd" },
          { id: "3", member_id: 1, register_id: "two", status: "bevestigd" },
          { id: "4", member_id: 1, register_id: "old", status: "bevestigd" },
          { id: "5", member_id: 2, register_id: "two", status: "voorstel" },
        ],
      ),
    );
    expect(r).toEqual({ 1: 2 });
  });
  it("pagineert voorbij1000shoprijen", async () => {
    const shops = Array.from({ length: 1001 }, (_, i) => s("shop" + i));
    expect(
      (
        await readMemberShopCounts(
          db(shops, [
            {
              id: "l",
              member_id: 1,
              register_id: "shop1000",
              status: "bevestigd",
            },
          ]),
        )
      )[1],
    ).toBe(1);
  });
});

describe("combinatie met actuele bronketens", () => {
  it("voegt bewijs bij een bestaande KvK-treffer en telt die shop niet dubbel", () => {
    const local = projectMemberShopNetwork(
      [s("own"), s("peer")],
      new Set(["own"]),
    );
    const result = combineMemberShopNetwork(local, {
      status: "ok",
      shops: [
        {
          id: "peer",
          bron_id: "peer",
          naam: "peer",
          gemeente: "Amsterdam",
          extern_url: null,
          soorten: ["holding"],
          onderbouwing: "bronbewijs",
        },
      ],
    });
    expect(result.gelieerd).toHaveLength(1);
    expect(result.gelieerd[0].via_kvk).toBe("00123456");
    expect(result.gelieerd[0].onderbouwing).toBe("bronbewijs");
    expect(result.eigen).toEqual(local.eigen);
  });
  it("markeert een mislukte bronlezing expliciet zonder de bestaande KvK-treffers te verliezen", () => {
    const local = projectMemberShopNetwork(
      [s("own"), s("peer")],
      new Set(["own"]),
    );
    expect(combineMemberShopNetwork(local, { status: "fout" })).toMatchObject({
      eigendom_status: "fout",
      gelieerd: local.gelieerd,
    });
  });
});
