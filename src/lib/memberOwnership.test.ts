// @vitest-environment node
import { describe, it, expect, vi } from "vitest";
import {
  readMemberOwnershipLinks,
  ownershipFailureReason,
} from "./memberOwnership.server";
const ROOT = "11111111-1111-4111-8111-111111111111",
  PEER = "22222222-2222-4222-8222-222222222222";
const ENV = {
  origin: "https://coffeeshopbeleid.com",
  key: "synthetic-only-key",
};
const eigen = {
    id: "own",
    bron_id: ROOT,
    telt_mee: true,
    vervallen: false,
    status: "verleend",
  },
  peer = {
    id: "peer",
    bron_id: PEER,
    telt_mee: true,
    vervallen: false,
    status: "verleend",
  };
function ctx(o: any = {}) {
  return {
    userId: "synthetic-user",
    supabase: {
      rpc: async (name: string) => ({
        data:
          name === "has_role"
            ? o.admin !== false
            : name === "is_board_member"
              ? !!o.board
              : true,
        error: o.authError ? {} : null,
      }),
      from: (table: string) => {
        let filters: any[] = [];
        const q: any = {
          select: () => q,
          eq: (k: string, v: any) => {
            filters.push([k, v]);
            return q;
          },
          in: (k: string, v: any[]) => {
            filters.push([k, v]);
            return q;
          },
          limit: () => q,
          then: (yes: any, no: any) =>
            Promise.resolve({
              data: (table === "coffeeshop_member_links"
                ? [{ register_id: "own", member_id: 7, status: "bevestigd" }]
                : (o.rows ?? [eigen, peer])
              ).filter((r: any) =>
                filters.every(([k, v]) =>
                  Array.isArray(v) ? v.includes(r[k]) : r[k] === v,
                ),
              ),
              error: o.readError ? {} : null,
            }).then(yes, no),
        };
        return q;
      },
    },
  };
}
function payload(o: any = {}) {
  return {
    ok: true,
    verband_schema: 1,
    verbanden: [
      {
        vergunning_id: ROOT,
        verbanden: [
          {
            vergunning_id: PEER,
            naam: "Synthetische shop",
            gemeente: "Amsterdam",
            soorten: ["holding"],
            onderbouwing: "Holding BV · KvK 90000001 · bron: uittreksel",
          },
        ],
      },
    ],
    ...o,
  };
}
const mockFetch = (body: any = payload()) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })) as any;
describe("bestaande BCD-koppeling voor brongebonden eigendomsverbanden", () => {
  it("leest alleen de door eigen RLS bevestigde shops, houdt sleutel op de server en koppelt het juiste registerdossier", async () => {
    const f = mockFetch(),
      r = await readMemberOwnershipLinks(ctx(), 7, ENV, f);
    expect(r).toMatchObject({
      status: "ok",
      shops: [
        { id: "peer", bron_id: PEER, extern_url: null, soorten: ["holding"] },
      ],
    });
    const [url, options] = f.mock.calls[0];
    expect(url.origin).toBe("https://coffeeshopbeleid.com");
    expect(url.pathname).toBe("/api/public/leden-dossier");
    expect(url.searchParams.get("verbanden")).toBe(ROOT);
    expect(options.headers).toEqual({ "x-bcd-sleutel": "synthetic-only-key" });
    expect(options.redirect).toBe("manual");
    expect(JSON.stringify(r)).not.toContain(ENV.key);
  });
  it("weigert gewone leden voordat bron of register wordt opgevraagd", async () => {
    const f = mockFetch();
    await expect(
      readMemberOwnershipLinks(ctx({ admin: false }), 7, ENV, f),
    ).rejects.toThrow("Geen toegang");
    expect(f).not.toHaveBeenCalled();
  });
  it("behoudt toegang voor huidig bestuur", async () => {
    expect(
      (
        await readMemberOwnershipLinks(
          ctx({ admin: false, board: true }),
          7,
          ENV,
          mockFetch(),
        )
      ).status,
    ).toBe("ok");
  });
  it("stopt bij onzekere rechten en onvolledige lokale reads", async () => {
    for (const o of [{ authError: true }, { readError: true }, { rows: [] }]) {
      const f = mockFetch();
      await expect(
        readMemberOwnershipLinks(ctx(o), 7, ENV, f),
      ).rejects.toThrow();
      expect(f).not.toHaveBeenCalled();
    }
  });
  it("behandelt ontbrekende bronversie niet als geen verbanden", async () => {
    await expect(
      readMemberOwnershipLinks(
        ctx(),
        7,
        ENV,
        mockFetch({ ok: true, leden: [] }),
      ),
    ).rejects.toThrow("ondersteunt");
  });
  it("weigert afwijkende of dubbele bronwortels en ongeschikte relatietypes", async () => {
    for (const x of [
      payload({ verbanden: [] }),
      payload({ verbanden: [{ vergunning_id: PEER, verbanden: [] }] }),
      payload({
        verbanden: [
          {
            vergunning_id: ROOT,
            verbanden: [
              {
                vergunning_id: PEER,
                naam: "shop",
                gemeente: null,
                soorten: ["pand"],
                onderbouwing: "zelfde verhuurder",
              },
            ],
          },
        ],
      }),
    ])
      await expect(
        readMemberOwnershipLinks(ctx(), 7, ENV, mockFetch(x)),
      ).rejects.toThrow();
  });
  it("toont alleen een vaste directe bronlink als de lokale synchronisatie het dossier nog niet heeft", async () => {
    expect(
      await readMemberOwnershipLinks(
        ctx({ rows: [eigen] }),
        7,
        ENV,
        mockFetch(),
      ),
    ).toMatchObject({
      status: "ok",
      shops: [
        {
          bron_id: PEER,
          extern_url: `https://coffeeshopbeleid.com/vergunningen/${PEER}`,
        },
      ],
    });
  });
  it("neemt een lokaal vervallen shop niet opnieuw als actueel op", async () => {
    expect(
      await readMemberOwnershipLinks(
        ctx({ rows: [eigen, { ...peer, vervallen: true }] }),
        7,
        ENV,
        mockFetch(),
      ),
    ).toEqual({ status: "ok", shops: [] });
  });
  it("doet geen bronverzoek zonder bestaande sleutel of naar een andere host", async () => {
    for (const env of [
      { ...ENV, key: undefined },
      { ...ENV, origin: "https://example.com" },
    ]) {
      const f = mockFetch();
      await expect(
        readMemberOwnershipLinks(ctx(), 7, env, f),
      ).rejects.toThrow();
      expect(f).not.toHaveBeenCalled();
    }
  });
});

describe("veilige diagnose van de bestaande koppeling", () => {
  it("geeft alleen een vaste foutcategorie, zonder onderliggende gegevens", () => {
    expect(
      ownershipFailureReason(
        new Error("De bestaande Beleidsmonitor-koppeling is niet beschikbaar."),
      ),
    ).toBe("niet_geconfigureerd");
    expect(ownershipFailureReason(new Error("bron_toegang"))).toBe(
      "bron_toegang",
    );
    expect(ownershipFailureReason(new Error("sensitive-token-or-person"))).toBe(
      "bron_onbereikbaar",
    );
  });
});

describe("draagbare begrenzing van het bestaande bronverzoek", () => {
  it("behoudt een veilige HTTP-status zonder bronfouttekst door te geven", async () => {
    try {
      await readMemberOwnershipLinks(
        ctx(),
        7,
        ENV,
        (async () =>
          new Response("private source detail", { status: 500 })) as any,
      );
      throw new Error("expected refusal");
    } catch (e) {
      expect(ownershipFailureReason(e)).toBe("bron_http_500");
      expect(ownershipFailureReason(e)).not.toContain("private");
    }
  });
  it("breekt ook een vastgelopen antwoordbody af en heeft geen AbortSignal.timeout nodig", async () => {
    vi.useFakeTimers();
    try {
      const f = vi.fn(async (_url: any, options: any) => ({
        ok: true,
        text: () =>
          new Promise((_yes, no) =>
            options.signal.addEventListener(
              "abort",
              () =>
                no(Object.assign(new Error("aborted"), { name: "AbortError" })),
              { once: true },
            ),
          ),
      }));
      const done = readMemberOwnershipLinks(ctx(), 7, ENV, f as any).catch(
        (e) => ownershipFailureReason(e),
      );
      await vi.advanceTimersByTimeAsync(12001);
      expect(await done).toBe("bron_timeout");
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("ondersteunde Workers-doorverwijzingsbewaking", () => {
  it("werkt wanneer de hosting redirect:error vóór de aanvraag weigert", async () => {
    const f = vi.fn(async (_url: any, options: any) => {
      if (options.redirect === "error")
        throw new TypeError("Unsupported redirect mode");
      return new Response(JSON.stringify(payload()), { status: 200 });
    });
    expect(
      (await readMemberOwnershipLinks(ctx(), 7, ENV, f as any)).status,
    ).toBe("ok");
    expect(f.mock.calls[0][1].redirect).toBe("manual");
  });
  it("volgt geen redirect en stuurt de sleutel nooit naar de Location-bestemming", async () => {
    const f = vi.fn(
      async (_url: any, _options: any) =>
        new Response("", {
          status: 302,
          headers: { Location: "https://untrusted.example/collect" },
        }),
    );
    await expect(
      readMemberOwnershipLinks(ctx(), 7, ENV, f as any),
    ).rejects.toThrow("bron_http_302");
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0]?.[0] ?? "")).not.toContain(
      "untrusted.example",
    );
  });
});
