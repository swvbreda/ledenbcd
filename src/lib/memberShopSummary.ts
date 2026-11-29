import type { Member, Location } from "@/data/types";

const norm = (s: unknown) =>
  String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
/** Read-only summary of the member's own recorded locations; postcode alone never joins shops. */
export function memberShopSummary(
  member: Pick<
    Member,
    "id" | "naam" | "plaats" | "locaties" | "aantalLocaties"
  >,
) {
  const unique = new Map<string, Location>();
  for (const loc of member.locaties ?? []) {
    const address = norm(loc.adres),
      place = norm(loc.plaats || member.plaats),
      pc = norm(loc.postcode).replace(/\s/g, "");
    if (!norm(loc.naam) && !address) continue;
    const key =
      address && place
        ? `adres:${address}|${pc}|${place}`
        : `naam:${norm(loc.naam)}|${pc}|${place}`;
    if (!unique.has(key)) unique.set(key, loc);
  }
  const locaties = [...unique.values()];
  const opgegeven =
    Number.isSafeInteger(member.aantalLocaties) && member.aantalLocaties > 0
      ? member.aantalLocaties
      : null;
  return {
    locaties,
    vastgelegd: locaties.length,
    opgegeven,
    meerdere: locaties.length > 1 || (opgegeven ?? 0) > 1,
  };
}
