import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { listAliasDesignations, linkAliasDirect } from "@/lib/loginAlias.functions";

const LABEL: Record<string, string> = { active: "Actief", pending_verification: "Wacht op code", pending_approval: "Wacht op goedkeuring" };

/** Admin: link pre-designated department addresses directly to the designated person. */
export default function AliasDesignationsCard() {
  const qc = useQueryClient();
  const list = useServerFn(listAliasDesignations);
  const link = useServerFn(linkAliasDirect);
  const q = useQuery({ queryKey: ["login-alias-designations"], queryFn: () => list() });
  const m = useMutation({
    mutationFn: (aliasEmail: string) => link({ data: { aliasEmail } }),
    onSuccess: (r) => { (r.ok ? toast.success : toast.error)(r.message); qc.invalidateQueries({ queryKey: ["login-alias-designations"] }); qc.invalidateQueries({ queryKey: ["login-aliases"] }); },
    onError: () => toast.error("Koppelen is niet gelukt."),
  });
  if (!q.data?.length) return null;
  return (
    <Card className="p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Link2 size={18} className="text-brand-red shrink-0" />
        <h2 className="font-display text-lg uppercase">Aangewezen afdelingsadressen</h2>
      </div>
      <p className="text-sm text-muted-foreground">Koppelt het afdelingsadres als extra inlognaam aan het persoonlijke account. Er gaat geen e-mail of code uit; inloggen blijft met het eigen wachtwoord en tweestapsverificatie.</p>
      <ul className="divide-y">
        {q.data.map((d) => (
          <li key={d.alias_email} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-2 items-center">
            <div className="min-w-0 text-sm">
              <div className="font-medium truncate">{d.alias_email}</div>
              <div className="text-muted-foreground truncate">{d.person_label} · {d.person_email} · {d.alias_status ? LABEL[d.alias_status] ?? d.alias_status : d.has_account ? "Niet gekoppeld" : "Geen account"}</div>
            </div>
            <Button size="sm" className="shrink-0" disabled={d.alias_status === "active" || !d.has_account || m.isPending} onClick={() => m.mutate(d.alias_email)}>Direct koppelen</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
