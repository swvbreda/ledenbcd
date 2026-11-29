import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { OwnershipResult } from "./memberOwnership.server";
export const getMemberOwnershipLinks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { member_id: number }) => {
    if (!Number.isSafeInteger(d?.member_id) || d.member_id <= 0)
      throw new Error("Ongeldig lid.");
    return { member_id: d.member_id };
  })
  .handler(async ({ data, context }): Promise<OwnershipResult> => {
    const { readMemberOwnershipLinks, ownershipFailureReason } =
      await import("./memberOwnership.server");
    try {
      return await readMemberOwnershipLinks(context as any, data.member_id, {
        origin: process.env["BELEIDSMONITOR_BASE_URL"],
        key: process.env["BCD_KOPPEL_SLEUTEL"],
      });
    } catch (e) {
      return { status: "fout", reden: ownershipFailureReason(e) };
    }
  });
