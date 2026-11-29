import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, it, expect, vi } from "vitest";
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const h = vi.hoisted(() => ({
  admin: true,
  board: false,
  pending: false,
  error: false,
  counts: { 1: 2 } as Record<number, number>,
}));
const members = [
  {
    id: 1,
    naam: "Via koppeling",
    plaats: "Amsterdam",
    aantalLocaties: 1,
    locaties: [{ naam: "Een", adres: "Straat1" }],
  },
  {
    id: 2,
    naam: "Via lidopgave",
    plaats: "Alkmaar",
    aantalLocaties: 2,
    locaties: [
      { naam: "Twee", adres: "Weg2" },
      { naam: "Drie", adres: "Weg3" },
    ],
  },
  {
    id: 3,
    naam: "Enkele shop",
    plaats: "Utrecht",
    aantalLocaties: 1,
    locaties: [{ naam: "Een", adres: "Weg4" }],
  },
  {
    id: 99,
    naam: "Lead met twee",
    plaats: "Utrecht",
    aantalLocaties: 2,
    locaties: [],
  },
];
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ isAdmin: h.admin, isBoard: h.board, isInhuur: false }),
}));
vi.mock("@/hooks/useMemberShopNetwork", () => ({
  useMemberShopCounts: () => ({
    data: h.counts,
    isPending: h.pending,
    isError: h.error,
    isSuccess: !h.pending && !h.error,
    refetch: vi.fn(),
  }),
}));
vi.mock("@/lib/router-compat", () => ({
  useSearchParams: () => [new URLSearchParams("tab=meerdere")],
}));
vi.mock("@/hooks/useMembers", () => ({
  useMembers: () => ({
    searchedMembers: members,
    allMembers: members,
    activeLeadIds: new Set([99]),
    searchQuery: "",
    cities: [],
    stadsdelen: [],
    hasActiveFilters: false,
  }),
}));
vi.mock("@/contexts/MembersDataContext", () => ({
  useMembersData: () => ({
    isLoading: false,
    isError: false,
    rawOldMembers: [],
  }),
}));
vi.mock("@/hooks/useMemberEdits", () => ({
  useMergedMembers: () => ({ members: [] }),
}));
vi.mock("@/components/BcdHeroBanner", () => ({
  default: ({ title, subtitle }: any) => (
    <header>
      {title} {subtitle}
    </header>
  ),
}));
vi.mock("@/components/MemberTable", () => ({
  default: ({ members }: any) => (
    <div data-testid="member-list">
      {members.map((m: any) => (
        <span key={m.id}>{m.naam}</span>
      ))}
    </div>
  ),
}));
vi.mock("@/components/CoffeeshopTable", () => ({ default: () => null }));
vi.mock("@/components/MemberFilters", () => ({ default: () => null }));
vi.mock("@/components/SearchBar", () => ({ default: () => null }));
vi.mock("@/components/ExportButton", () => ({ default: () => null }));
vi.mock("@/components/MailingExportButton", () => ({ default: () => null }));
vi.mock("@/components/NewMemberDialog", () => ({ default: () => null }));
import LedenPage from "@/pages/LedenPage";
let root: Root | null = null,
  el: HTMLDivElement;
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  el?.remove();
  h.admin = true;
  h.board = false;
  h.pending = false;
  h.error = false;
});
async function render() {
  el = document.createElement("div");
  document.body.append(el);
  root = createRoot(el);
  await act(async () => root!.render(createElement(LedenPage)));
  return el;
}
describe("volledig overzicht leden met meerdere shops", () => {
  it("toont de leden op eigen opgave én bevestigde shopkoppelingen, zonder leads of een enkele shop", async () => {
    const e = await render(),
      list = e.querySelector("[data-testid=member-list]")!.textContent;
    expect(list).toContain("Via koppeling");
    expect(list).toContain("Via lidopgave");
    expect(list).not.toContain("Enkele shop");
    expect(list).not.toContain("Lead met twee");
  });
  it("noemt een onvolledige lezing geen compleet overzicht", async () => {
    h.error = true;
    const e = await render();
    expect(e.querySelector("[role=alert]")).not.toBeNull();
    expect(e.querySelector("[data-testid=member-list]")).toBeNull();
  });
  it("geeft geen voorlopige nul of gedeeltelijke ledenlijst tijdens laden", async () => {
    h.pending = true;
    const e = await render();
    expect(e.textContent).toContain("Shopkoppelingen laden");
    expect(e.querySelector("[data-testid=member-list]")).toBeNull();
  });
  it("zet de directe URL voor gewone leden terug naar hun bestaande ledenlijst", async () => {
    h.admin = false;
    const e = await render();
    expect(e.textContent).not.toContain("Meerdere shops");
  });
});
