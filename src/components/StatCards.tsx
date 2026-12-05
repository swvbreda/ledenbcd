import { useNavigate } from "@/lib/router-compat";
import { Users, Building2, MapPin, PieChart, BarChart3 } from "lucide-react";
import { summarizeRepresentation } from "@/lib/representationSummary";
import type { Member } from "@/data/types";
import { useRegisterStats } from "@/hooks/useRegisterStats";
import { pctColor } from "@/lib/pctColor";


interface StatCardsProps {
  members: Member[];
}

const StatCards = (_props: StatCardsProps) => {
  const navigate = useNavigate();
  const stats = useRegisterStats();
  const { dataUpdatedAt, refetch: refetchStats, isFetching: statsFetching } = stats;
  const rep = summarizeRepresentation(stats);
  const ok = rep.status === "ok" ? rep : null;
  const marketPct = ok?.marketPct ?? 0;
  const Unavailable = () =>
    rep.status === "loading" ? (
      <p className="text-sm text-muted-foreground">Laden…</p>
    ) : (
      <div className="text-center">
        <p className="text-sm text-destructive">Centrale telling niet beschikbaar</p>
        <button
          onClick={(e) => { e.stopPropagation(); refetchStats(); }}
          className="mt-1 text-[11px] text-muted-foreground hover:underline"
        >
          Opnieuw proberen
        </button>
      </div>
    );

  const MiniGauge = ({ pct }: { pct: number }) => {
    const radius = 28;
    const stroke = 5;
    const circumference = Math.PI * radius;
    const filled = (pct / 100) * circumference;
    return (
      <svg width="70" height="42" viewBox="0 0 70 42" className="mx-auto">
        <path
          d="M 7 38 A 28 28 0 0 1 63 38"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d="M 7 38 A 28 28 0 0 1 63 38"
          fill="none"
          stroke={pctColor(pct)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
        />
      </svg>
    );
  };

  return (
    <div className={`grid w-full max-w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5`}>
      {/* Aangesloten Coffeeshops */}
      <div
        className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 transition-colors hover:border-primary sm:p-5 cursor-pointer"
        onClick={() => navigate("/leden?tab=coffeeshops")}
      >
        <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <p className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">Vertegenwoordigde Coffeeshops</p>
          <Users size={18} className="text-brand-red justify-self-end" />
        </div>
        <div className="mt-auto pt-3 text-center">
          {ok ? (<>
          <p className="text-3xl sm:text-4xl font-bold font-display tabular-nums">{ok.totaalRepresented}</p>
          <p className="text-xs text-muted-foreground mt-1">aangesloten coffeeshops</p></>) : <Unavailable />}
          {ok && dataUpdatedAt > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                refetchStats();
              }}
              className="mt-1 text-[11px] text-muted-foreground hover:text-foreground hover:underline"
            >
              {statsFetching
                ? "bijwerken…"
                : `bijgewerkt ${new Date(dataUpdatedAt).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })} · ververs`}
            </button>
          )}
        </div>
      </div>

      {/* Gemeenten */}
      <div
        className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 transition-colors hover:border-primary sm:p-5 cursor-pointer"
        onClick={() => navigate("/locaties")}
      >
        <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <p className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">Gemeenten</p>
          <Building2 size={18} className="text-brand-red justify-self-end" />
        </div>
        <div className="mt-auto pt-3 text-center">
          {ok ? (<>
          <p className="text-3xl sm:text-4xl font-bold font-display tabular-nums">{ok.gemeentenPct}%</p>
          <p className="text-xs text-muted-foreground mt-1">
            in {ok.gemeentenVertegenwoordigd} van {ok.gemeentenNL} gemeenten
          </p></>) : <Unavailable />}
        </div>
      </div>

      {/* Marktaandeel gauge */}
      <div
        className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 transition-colors hover:border-primary sm:p-5 cursor-pointer"
        onClick={() => navigate("/locaties")}
      >
        <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <p className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">Vertegenwoordiging</p>
          <PieChart size={18} className="text-brand-red justify-self-end" />
        </div>
        <div className="mt-auto pt-2">
{ok ? (<>
          <MiniGauge pct={ok.marketPct} />
          <p className="text-center text-xl sm:text-2xl font-bold font-display tabular-nums -mt-1">{ok.marketPct}%</p>
          <p className="text-xs text-muted-foreground text-center mt-0.5">{ok.totaalRepresented}/{ok.totaalNL} coffeeshops</p></>) : <Unavailable />}
        </div>
      </div>

      {/* G4 dekking */}
      <div
        className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 transition-colors hover:border-primary sm:p-5 cursor-pointer"
        onClick={() => navigate("/locaties")}
      >
        <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <p className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">G4 dekking</p>
          <MapPin size={18} className="text-success justify-self-end" />
        </div>
        <div className="mt-auto pt-2">
{ok ? (<>
          <MiniGauge pct={ok.g4Pct} />
          <p className="text-center text-xl sm:text-2xl font-bold font-display tabular-nums -mt-1">{ok.g4Pct}%</p>
          <p className="text-xs text-muted-foreground text-center mt-0.5">{ok.g4Represented}/{ok.g4Total} coffeeshops</p></>) : <Unavailable />}
        </div>
      </div>

      {/* Benchmark */}
      <div className="flex h-full min-w-0 flex-col overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 sm:col-span-2 sm:p-5 lg:col-span-1">
        <div className="mb-2 grid min-h-11 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <p className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">Benchmark</p>
          <BarChart3 size={18} className="text-brand-red justify-self-end" />
        </div>
        <div className="mt-auto space-y-1.5">
          {[
            ...(ok ? [{ name: "BCD", pct: marketPct }] : []),
            { name: "KHN", pct: 21 },
            { name: "CVAH", pct: 17 },
            { name: "MKB-NL", pct: 7 },
          ].map((b) => (
            <div key={b.name} className="flex items-center gap-2">
              <span className="text-xs font-medium w-14 shrink-0">{b.name}</span>
              <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${b.pct}%`, backgroundColor: pctColor(b.pct) }}
                />
              </div>
              <span className="text-xs font-bold w-8 text-right">{b.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <section aria-label="Verdeling vertegenwoordigde coffeeshops" className="col-span-full min-w-0 overflow-hidden rounded-lg border-2 border-primary/60 bg-card p-4 sm:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-3">
          <h2 className="min-w-0 text-xs font-medium leading-tight text-muted-foreground sm:text-sm">Coffeeshops binnen en buiten Amsterdam</h2>
          <MapPin size={18} className="text-brand-red justify-self-end" />
        </div>
        {ok ? (
          <>
            <dl className="mt-4 grid grid-cols-2 divide-x divide-border text-center">
              <div className="px-2">
                <dt className="text-xs text-muted-foreground sm:text-sm">Amsterdam</dt>
                <dd className="mt-2 text-3xl sm:text-4xl font-display font-bold tabular-nums">{ok.amsterdam}</dd>
                <dd className="mt-1 text-xs tabular-nums text-muted-foreground">{ok.amsterdamPct.toLocaleString("nl-NL", { minimumFractionDigits: 1 })}% van het totaal</dd>
              </div>
              <div className="px-2">
                <dt className="text-xs text-muted-foreground sm:text-sm">Buiten Amsterdam</dt>
                <dd className="mt-2 text-3xl sm:text-4xl font-display font-bold tabular-nums">{ok.buitenAmsterdam}</dd>
                <dd className="mt-1 text-xs tabular-nums text-muted-foreground">{ok.buitenAmsterdamPct.toLocaleString("nl-NL", { minimumFractionDigits: 1 })}% van het totaal</dd>
              </div>
            </dl>
            <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">We streven naar een representatieve afspiegeling van coffeeshops in heel Nederland.</p>
          </>
        ) : <div className="mt-4"><Unavailable /></div>}
      </section>
    </div>
  );
};

export default StatCards;
