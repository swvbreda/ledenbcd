import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BoardAliasDesignationsCard from "../BoardAliasDesignationsCard";

const mocks = vi.hoisted(() => ({ list: vi.fn(), link: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/loginAlias.functions", () => ({ listBoardAliasDesignations: mocks.list, linkBoardAliasDirect: mocks.link }));
vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });
const row = { board_id: "01807589-cb88-4237-bf0c-c5f670d2e6eb", person_label: "Synthetic Tim", person_email: "tim@example.test", alias_email: "board@example.test", status: "ready", blocker: null };
function mount() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={qc}><BoardAliasDesignationsCard userId="admin-fixture" /></QueryClientProvider>);
}
describe("board account assignment", () => {
  it("sends only the board ID, then reads back active status", async () => {
    mocks.list.mockResolvedValueOnce([row]).mockResolvedValue([{ ...row, status: "active" }]);
    mocks.link.mockResolvedValue({ ok: true, message: "ok" });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Direct koppelen" }));
    await waitFor(() => expect(mocks.link).toHaveBeenCalledExactlyOnceWith({ data: { boardId: row.board_id } }));
    await waitFor(() => expect(mocks.list).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Direct koppelen" })).toBeNull());
  });
  it.each(["blocked", "skipped", "unchanged", "active"])("never permits assignment for %s", async status => {
    mocks.list.mockResolvedValue([{ ...row, status }]);
    mount();
    await screen.findByText(/Synthetic Tim/);
    expect(screen.queryByRole("button", { name: "Direct koppelen" })).toBeNull();
    expect(mocks.link).not.toHaveBeenCalled();
  });
  it("does not report success for a rejected conflict", async () => {
    mocks.list.mockResolvedValue([row]);
    mocks.link.mockResolvedValue({ ok: false, message: "conflict" });
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Direct koppelen" }));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith("conflict"));
    expect(mocks.success).not.toHaveBeenCalled();
  });
});