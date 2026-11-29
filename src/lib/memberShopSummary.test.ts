import { describe, it, expect } from "vitest";
import { memberShopSummary } from "./memberShopSummary";
const member = (locaties: any[], aantalLocaties = locaties.length) => ({
  id: 1,
  naam: "Voorbeeld",
  plaats: "Amsterdam",
  locaties,
  aantalLocaties,
});
describe("shops van één bestaand lid", () => {
  it("telt twee huisnummers met dezelfde postcode afzonderlijk", () =>
    expect(
      memberShopSummary(
        member([
          { naam: "A", adres: "Straat 1", postcode: "1012AB" },
          { naam: "B", adres: "Straat 3", postcode: "1012AB" },
        ]),
      ).vastgelegd,
    ).toBe(2));
  it("telt een dubbele adresvermelding niet als tweede shop en bewaart de opgave", () => {
    const r = memberShopSummary(
      member(
        [
          { naam: "A", adres: "Straat 1" },
          { naam: "Alias A", adres: "Straat 1" },
        ],
        1,
      ),
    );
    expect(r.vastgelegd).toBe(1);
    expect(r.meerdere).toBe(false);
  });
  it("houdt toevoegingen A en B apart", () =>
    expect(
      memberShopSummary(
        member([
          { naam: "A", adres: "Straat 1A" },
          { naam: "B", adres: "Straat 1B" },
        ]),
      ).vastgelegd,
    ).toBe(2));
  it("bewart een grotere lidopgave als opgave; maakt geen extra adressen", () => {
    const r = memberShopSummary(member([{ naam: "A", adres: "Straat 1" }], 3));
    expect(r).toMatchObject({ vastgelegd: 1, opgegeven: 3, meerdere: true });
    expect(r.locaties).toHaveLength(1);
  });
  it("verwerpt een ongeldige opgave", () =>
    expect(memberShopSummary(member([], NaN))).toMatchObject({
      vastgelegd: 0,
      opgegeven: null,
      meerdere: false,
    }));
  it("verandert de ledenbron niet", () => {
    const m = member([{ naam: "A", adres: "Straat 1" }], 2),
      old = structuredClone(m);
    memberShopSummary(m);
    expect(m).toEqual(old);
  });
});
