(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, it, expect, vi } from "vitest";
const h = vi.hoisted(() => ({
  admin: true,
  board: false,
  query: {
    isPending: false,
    isError: false,
    isFetching: false,
    data: { eigen: [], gelieerd: [] },
    refetch: vi.fn(),
  },
  network: vi.fn(),
}));
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ isAdmin: h.admin, isBoard: h.board }),
}));
vi.mock("@/hooks/useMemberShopNetwork", () => ({
  useMemberShopNetwork: (...args: any[]) => {
    h.network(...args);
    return h.query;
  },
}));
import { MemberShops } from "../MemberShops";
const member: any = {
  id: 1,
  naam: "Voorbeeld",
  plaats: "Amsterdam",
  aantalLocaties: 2,
  locaties: [
    { naam: "Shop A", adres: "Straat1" },
    { naam: "Shop B", adres: "Straat2" },
  ],
};
let root: Root | null = null,
  el: HTMLDivElement;
afterEach(() => {
  act(() => root?.unmount());
  el?.remove();
  root = null;
  h.admin = true;
  h.board = false;
  h.query = {
    isPending: false,
    isError: false,
    isFetching: false,
    data: { eigen: [], gelieerd: [] },
    refetch: vi.fn(),
  };
  h.network.mockClear();
});
async function render() {
  el = document.createElement("div");
  document.body.append(el);
  root = createRoot(el);
  await act(async () => root!.render(createElement(MemberShops, { member })));
  return el;
}
describe("shops in het ledenprofiel", () => {
  it("toont alle vastgelegde shops direct", async () => {
    const e = await render();
    expect(e.textContent).toContain("Shops van dit lid");
    expect(e.textContent).toContain("Shop A");
    expect(e.textContent).toContain("Shop B");
  });
  it("houdt gewone leden en inhuur buiten deze zakelijke netwerklezing", async () => {
    h.admin = false;
    const e = await render();
    expect(e.textContent).toBe("");
    expect(h.network).not.toHaveBeenCalled();
  });
  it("toont het bestuur dezelfde zakelijke samenvatting", async () => {
    h.admin = false;
    h.board = true;
    expect((await render()).textContent).toContain("Shop A");
  });
  it("geeft een klikbare aanvullende shop met de KvK-onderbouwing zonder die shop aan het lidmaatschap toe te voegen", async () => {
    h.query.data = {
      eigen: [],
      gelieerd: [
        {
          id: "peer",
          naam: "Andere shop",
          gemeente: "Amsterdam",
          via_kvk: "00123456",
        },
      ] as any,
    };
    const e = await render();
    expect(
      e.querySelector('a[href="/coffeeshopregister?shop=peer"]'),
    ).not.toBeNull();
    expect(e.textContent).toContain("00123456");
    expect(e.textContent).toContain("niet automatisch onderdeel");
    expect(member.aantalLocaties).toBe(2);
  });
  it("behoudt de eigen shops bij een ophaalfout en meldt geen afwezigheid van verbanden", async () => {
    h.query.isError = true;
    const e = await render();
    expect(e.textContent).toContain("Shop A");
    expect(e.querySelector("[role=alert]")).not.toBeNull();
    expect(e.textContent).not.toContain("Geen aanvullende shops");
  });
  it("toont holdingbewijs en de directe bronlink wanneer de registersync het dossier nog mist", async () => {
    h.query.data = {
      eigen: [],
      gelieerd: [
        {
          id: "peer",
          naam: "Holding shop",
          gemeente: "Amsterdam",
          via_kvk: "",
          extern_url: "https://coffeeshopbeleid.com/vergunningen/source-id",
          onderbouwing: "Holding BV · KvK 90000001 · bron: uittreksel",
        },
      ] as any,
    };
    const e = await render();
    expect(
      e.querySelector(
        'a[href="https://coffeeshopbeleid.com/vergunningen/source-id"]',
      ),
    ).not.toBeNull();
    expect(e.textContent).toContain("bron: uittreksel");
    expect(e.textContent).toContain("UBO of holding");
  });
  it("houdt KvK-resultaten zichtbaar en meldt een afzonderlijke onvolledige eigendomslezing", async () => {
    (h.query.data as any).eigendom_status = "fout";
    h.query.data.gelieerd = [
      {
        id: "peer",
        naam: "KvK shop",
        gemeente: "Amsterdam",
        via_kvk: "00123456",
      },
    ] as any;
    const e = await render();
    expect(e.textContent).toContain("KvK shop");
    expect(e.querySelector("[role=alert]")).not.toBeNull();
    expect(e.textContent).not.toContain("Geen aanvullende bronbevestigde");
  });
});
