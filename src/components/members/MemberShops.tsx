import type { Member } from "@/data/types";
import { memberShopSummary } from "@/lib/memberShopSummary";
import { useMemberShopNetwork } from "@/hooks/useMemberShopNetwork";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Store } from "lucide-react";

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
        <h4 className="text-sm font-semibold">Gelieerde shops via KvK</h4>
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
              Deze shops delen een KvK-inschrijving met een bevestigde
              shopkoppeling van dit lid. Dat maakt ze niet automatisch onderdeel
              van dit lidmaatschap.
            </p>
            <ul className="space-y-2">
              {q.data.gelieerd.map((s) => (
                <li key={s.id} className="text-sm">
                  <a
                    href={`/coffeeshopregister?shop=${encodeURIComponent(s.id)}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {s.naam}
                  </a>
                  <span className="text-muted-foreground">
                    {" "}
                    · {s.gemeente || s.plaats} · KvK {s.via_kvk}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {q.data?.eigen.length
              ? "Geen aanvullende shops met dezelfde vastgelegde KvK-inschrijving gevonden."
              : "Nog geen bevestigde shopkoppeling beschikbaar voor deze vergelijking."}
          </p>
        )}
      </div>
    </section>
  );
}
