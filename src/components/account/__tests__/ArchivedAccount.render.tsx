import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AccountBeheerPage from "@/pages/AccountBeheerPage";

const mocks = vi.hoisted(() => ({ navigate: vi.fn(), invoke: vi.fn() }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ isAdmin: true, user: { id: "admin-fixture" } }) }));
vi.mock("@/lib/router-compat", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@/contexts/MembersDataContext", () => ({ useMembersData: () => ({ allMembersAndLeads: [], isLoading: false }) }));
vi.mock("@/hooks/useMemberEdits", () => ({ useMemberEdits: () => ({ data: new Map() }) }));
vi.mock("@/hooks/useMemberMedia", () => ({ useContactPhotosBulk: () => ({ data: {} }), contactSlug: (s: string) => s }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ in: async () => ({ data: [], error: null }) }) }) } }));
vi.mock("@/lib/invokeFunction", () => ({ invokeWithAuth: mocks.invoke }));
vi.mock("@/components/account/LoginAliasesCard", () => ({ default: () => null }));
vi.mock("@/components/account/AliasDesignationsCard", () => ({ default: () => null }));
vi.mock("@/components/account/BoardAliasDesignationsCard", () => ({ default: () => null }));
vi.mock("@/components/accounts/PasswordResetForm", () => ({ PasswordResetForm: () => null }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

describe("archived source account presentation", () => {
  it("keeps original identity and canonical mapping visible without editing/deletion controls", async () => {
    mocks.invoke.mockResolvedValue({ data: { users: [
      { id: "source-fixture", email: "source@example.test", full_name: "Synthetic Person", role: "archived", archived: true, canonical_user_id: "canonical-fixture", canonical_email: "canonical@example.test", member_ids: [], member_id: null, created_at: "2026-01-01", last_sign_in_at: null },
      { id: "canonical-fixture", email: "canonical@example.test", role: "admin", member_ids: [], member_id: null, created_at: "2026-01-01", last_sign_in_at: null },
    ] }, error: null });
    render(<QueryClientProvider client={new QueryClient()}><AccountBeheerPage /></QueryClientProvider>);
    const original = await screen.findByText("source@example.test");
    const sourceRow = original.closest("tr");
    if (!sourceRow) throw new Error("source row absent");
    expect(within(sourceRow).getByText("Synthetic Person")).toBeTruthy();
    expect(within(sourceRow).getByText("Behouden: canonical@example.test")).toBeTruthy();
    expect(within(sourceRow).queryByRole("button")).toBeNull();
    expect(screen.getAllByTitle("Bewerken")).toHaveLength(1);
    expect(mocks.invoke).toHaveBeenCalledExactlyOnceWith("manage-users", { body: { action: "list" } });
  });
});