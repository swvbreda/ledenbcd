import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link2, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { listBoardAliasDesignations, linkBoardAliasDirect } from "@/lib/loginAlias.functions";

const labels = { ready: "Niet gekoppeld", active: "Actief", unchanged: "Actief · ongewijzigd", blocked: "Afzonderlijke accounts", skipped: "Overgeslagen" };

export default function BoardAliasDesignationsCard({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const list = useServerFn(listBoardAliasDesignations);
  const link = useServerFn(linkBoardAliasDirect);
  const key = ["board-login-aliases", userId];
  const q = useQuery({ queryKey: key, queryFn: () => list() });
  const m = useMutation({
    mutationFn: (boardId: string) => link({ data: { boardId } }),
    onSuccess: (r) => {
      (r.ok ? toast.success : toast.error)(r.message);
      void qc.invalidateQueries({ queryKey: key });
      void qc.invalidateQueries({ queryKey: ["login-aliases"] });
    },
    onError: () => toast.error("Koppelen is niet gelukt."),
  });
  return <Card className="p-5 space-y-3">
    <div className="flex items-center gap-2">
      <Link2 size={18} className="text-brand-red shrink-0" />
      <h2 className="font-display text-lg uppercase">Bestuursleden · inlogadressen</h2>
    </div>
    {q.isPending && <p className="text-sm text-muted-foreground">Laden…</p>}
    {q.isError && <div className="flex items-center gap-2 text-sm text-destructive">
      Bestuurskoppelingen konden niet worden geladen.
      <Button variant="ghost" size="icon" aria-label="Opnieuw laden" title="Opnieuw laden" onClick={() => void q.refetch()}><RefreshCw size={16} /></Button>
    </div>}
    <ul className="divide-y">
      {q.data?.map(d => <li key={d.board_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="min-w-0 flex-1 basis-52 text-sm space-y-1">
          <div className="font-medium">{d.person_label} · {labels[d.status]}</div>
          <div className="text-muted-foreground break-all">Primair: {d.person_email}</div>
          {d.alias_email && <div className="text-muted-foreground break-all">Extra inlognaam: {d.alias_email}</div>}
          {d.blocker && <div className="text-muted-foreground">{d.blocker}</div>}
        </div>
        {d.status === "ready" && <Button size="sm" disabled={m.isPending} onClick={() => m.mutate(d.board_id)}>Direct koppelen</Button>}
      </li>)}
    </ul>
  </Card>;
}