import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AtSign } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { listLoginAliases, requestLoginAlias, verifyLoginAlias, decideLoginAlias } from "@/lib/loginAlias.functions";

const STATUS: Record<string, string> = {
  pending_verification: "Wacht op controlecode",
  pending_approval: "Wacht op goedkeuring bestuur",
  active: "Actief",
  revoked: "Ingetrokken",
};

/** mode "self": own addresses. mode "admin": all addresses, approve/revoke, designate. */
export default function LoginAliasesCard({ mode, userId }: { mode: "self" | "admin"; userId?: string }) {
  const qc = useQueryClient();
  const list = useServerFn(listLoginAliases);
  const request = useServerFn(requestLoginAlias);
  const verify = useServerFn(verifyLoginAlias);
  const decide = useServerFn(decideLoginAlias);
  const key = ["login-aliases", userId ?? "none", mode];
  const q = useQuery({ queryKey: key, queryFn: () => list({ data: {} }), enabled: !!userId });
  const [email, setEmail] = useState("");
  const [shared, setShared] = useState(false);
  const [forUser, setForUser] = useState("");
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const refresh = () => qc.invalidateQueries({ queryKey: ["login-aliases"] });

  const add = useMutation({
    mutationFn: () => request({ data: { email, kind: shared ? "shared_department" : "personal", ...(mode === "admin" && forUser ? { forUserId: forUser.trim() } : {}) } }),
    onSuccess: (r) => { (r.ok ? toast.success : toast.error)(r.message); if (r.ok) setEmail(""); refresh(); },
    onError: () => toast.error("Deze aanvraag is niet toegestaan."),
  });
  const check = useMutation({
    mutationFn: (id: string) => verify({ data: { aliasId: id, code: codes[id] ?? "" } }),
    onSuccess: (r) => { r.ok ? toast.success("Adres bevestigd. Het bestuur beoordeelt de koppeling.") : toast.error("De code klopt niet of is verlopen."); refresh(); },
    onError: () => toast.error("De code klopt niet of is verlopen."),
  });
  const act = useMutation({
    mutationFn: (v: { id: string; action: "approve" | "revoke" }) => decide({ data: { aliasId: v.id, action: v.action, note: notes[v.id] } }),
    onSuccess: (r) => { (r.ok ? toast.success : toast.error)(r.message); refresh(); },
  });

  if (!q.data?.enabled) return null;
  const rows = q.data.aliases.filter((a) => mode === "admin" || a.user_id === q.data.self);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2">
        <AtSign size={18} className="text-brand-red shrink-0" />
        <h2 className="font-display text-lg uppercase">{mode === "admin" ? "Extra inlogadressen" : "Mijn extra inlogadressen"}</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Log met een extra adres in op hetzelfde persoonlijke account, met je eigen wachtwoord en tweestapsverificatie.
        Een inloglink, registratie of wachtwoordherstel werkt nooit via een extra adres. Rechten veranderen niet.
      </p>

      {rows.length === 0 && <p className="text-sm text-muted-foreground">Nog geen extra inlogadressen.</p>}
      <ul className="space-y-3">
        {rows.map((a) => (
          <li key={a.id} className="rounded-md border p-3 space-y-2">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center">
              <div className="min-w-0">
                <p className="truncate font-medium">{a.email}</p>
                <p className="text-xs text-muted-foreground">
                  {a.kind === "shared_department" ? "Gedeeld afdelingsadres" : "Persoonlijk adres"} · {STATUS[a.status] ?? a.status}
                  {mode === "admin" && <> · account {a.user_id.slice(0, 8)}</>}
                </p>
              </div>
              {a.status !== "revoked" && (mode === "admin" || a.user_id === q.data.self) && (
                <Button size="sm" variant="outline" onClick={() => act.mutate({ id: a.id, action: "revoke" })} disabled={act.isPending}>Intrekken</Button>
              )}
            </div>
            {a.status === "pending_verification" && a.user_id === q.data.self && (
              <div className="flex gap-2">
                <Input inputMode="numeric" maxLength={6} placeholder="Code uit de mail" aria-label="Controlecode" value={codes[a.id] ?? ""} onChange={(e) => setCodes({ ...codes, [a.id]: e.target.value.replace(/\D/g, "") })} />
                <Button size="sm" onClick={() => check.mutate(a.id)} disabled={check.isPending || (codes[a.id] ?? "").length !== 6}>Bevestigen</Button>
              </div>
            )}
            {mode === "admin" && a.status === "pending_approval" && a.user_id !== q.data.self && (
              <div className="flex gap-2">
                <Input placeholder="Besluit / toelichting" aria-label="Toelichting goedkeuring" value={notes[a.id] ?? ""} onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })} />
                <Button size="sm" onClick={() => act.mutate({ id: a.id, action: "approve" })} disabled={act.isPending || (notes[a.id] ?? "").trim().length < 3}>Goedkeuren</Button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
        {mode === "admin" && (
          <div className="space-y-1">
            <Label htmlFor="alias-user">Account (UUID) van bestuurder of aangewezen woordvoerder</Label>
            <Input id="alias-user" value={forUser} onChange={(e) => setForUser(e.target.value)} placeholder="00000000-…" />
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="alias-email">Extra inlogadres</Label>
          <Input id="alias-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} /> Dit is een gedeeld afdelingsadres
        </label>
        <Button type="submit" disabled={add.isPending || !email || (mode === "admin" && !forUser)}>Controlecode sturen</Button>
      </form>
    </Card>
  );
}
