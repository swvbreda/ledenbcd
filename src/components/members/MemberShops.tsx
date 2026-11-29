import type { Member } from "@/data/types";
import { memberShopSummary } from "@/lib/memberShopSummary";
import { useMemberShopNetwork } from "@/hooks/useMemberShopNetwork";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Store } from "lucide-react";

const eigendomFoutTekst: Record<string, string> = {
  niet_geconfigureerd:
    "De bestaande Beleidsmonitor-verbinding is niet beschikbaar in de website.",
  geen_toegang: "De huidige toegang kon niet worden bevestigd.",
  limiet: "De bronlimiet is bereikt. Probeer het later opnieuw.",
  lokale_lezing:
    "De eigen shopkoppelingen konden niet volledig worden gecontroleerd.",
  bron_toegang: "De bron accepteert de bestaande verbinding niet.",
  bron_formaat: "De bron geeft nog geen volledig bruikbaar antwoord.",
  bron_timeout: "De bron antwoordt te langzaam.",
  bron_http_500: "De bron meldt een interne ophaalfout (500).",
  bron_http_502: "De bron is tijdelijk niet bereikbaar (502).",
  bron_http_503: "De bron is tijdelijk niet beschikbaar (503).",
  bron_runtime: "Het bronverzoek kan in de website nog niet worden uitgevoerd.",
  bron_onbereikbaar: "De bron is momenteel niet bereikbaar.",
};
export function MemberShops({ member }: { member: Member }) {
  const { isAdmin, isBoard } = useAuth();
  if (!isAdmin && !isBoard) return null;
  return <MemberShopsContent member={member} />;
}
function MemberShopsContent({ member }: { member: Member }) {
  const summary = memberShopSummary(member),
    q = useMemberShopNetwork(member.id);
  return (
    <section
      className="bg-card rounded-lg border border-border p-5 space-y-4"
      aria-label="Shops en zakelijke verbanden"
    >
      <h3 className="text-sm font-semibold font-display flex items-center gap-2">
        <Store size={16} className="text-brand-red" />
        Shops van dit lid
      </h3>
      <p className="text-sm">
        {summary.vastgelegd}{" "}
        {summary.vastgelegd === 1 ? "vestiging" : "vestigingen"} uitgewerkt
        {summary.opgegeven !== null && summary.opgegeven !== summary.vastgelegd
          ? ` · ${summary.opgegeven} opgegeven`
          : ""}
        .
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {summary.locaties.map((loc, i) => (
          <li key={i} className="text-sm border rounded-md p-3">
            <a href="#vestigingen" className="font-medium hover:underline">
              {loc.naam || member.naam}
            </a>
            <p className="text-xs text-muted-foreground">
              {[loc.adres, loc.postcode, loc.plaats || member.plaats]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </li>
        ))}
      </ul>
      {!q.isPending && !q.isError && !!q.data?.eigen.length && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Bevestigde shopkoppelingen ({q.data.eigen.length})
          </p>
          <ul className="flex flex-wrap gap-2">
            {q.data.eigen.map((s) => (
              <li key={s.id}>
                <a
                  className="text-sm text-primary hover:underline"
                  href={`/coffeeshopregister?shop=${encodeURIComponent(s.id)}`}
                >
                  {s.naam} · {s.gemeente || s.plaats}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="border-t pt-3 space-y-2">
        <h4 className="text-sm font-semibold">
          Gelieerde shops via KvK, UBO of holding
        </h4>
        {q.isPending ? (
          <p className="text-sm text-muted-foreground">Verbanden ophalen…</p>
        ) : q.isError ? (
          <div role="alert">
            <p className="text-sm">
              De zakelijke verbanden konden niet worden geladen.
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={q.isFetching}
              onClick={() => void q.refetch()}
            >
              Opnieuw proberen
            </Button>
          </div>
        ) : q.data?.gelieerd.length ? (
          <>
            <p className="text-xs text-muted-foreground">
              Deze shops hebben een onderbouwd zakelijk verband met een
              bevestigde shopkoppeling van dit lid. Dat maakt ze niet
              automatisch onderdeel van dit lidmaatschap.
            </p>
            <ul className="space-y-2">
              {q.data.gelieerd.map((s) => (
                <li key={s.id} className="text-sm">
                  <a
                    href={
                      s.extern_url ||
                      `/coffeeshopregister?shop=${encodeURIComponent(s.id)}`
                    }
                    className="font-medium text-primary hover:underline"
                  >
                    {s.naam}
                  </a>
                  <span className="text-muted-foreground">
                    {" "}
                    · {s.gemeente || s.plaats}
                    {s.via_kvk ? ` · KvK ${s.via_kvk}` : ""}
                  </span>
                  {s.onderbouwing && (
                    <p className="text-xs text-muted-foreground">
                      {s.onderbouwing}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {q.data?.eigendom_status === "fout"
              ? "De KvK-lezing is afgerond; UBO- en holdingverbanden konden niet worden gecontroleerd."
              : q.data?.eigen.length
                ? "Geen aanvullende bronbevestigde zakelijke verbanden gevonden."
                : "Nog geen bevestigde shopkoppeling beschikbaar voor deze vergelijking."}
          </p>
        )}
        {!q.isPending && !q.isError && q.data?.eigendom_status === "fout" && (
          <div role="alert" className="space-y-2">
            <p className="text-sm">
              UBO- en holdingverbanden konden niet worden geladen. De
              bovenstaande KvK-verbanden blijven zichtbaar.{" "}
              {eigendomFoutTekst[q.data.eigendom_reden ?? ""] ?? ""}
            </p>
            <Button
              variant="outline"
              size="sm"
              disabled={q.isFetching}
              onClick={() => void q.refetch()}
            >
              Opnieuw proberen
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
