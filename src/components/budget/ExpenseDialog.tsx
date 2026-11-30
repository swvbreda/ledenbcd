import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, ArrowDownToLine, Pencil, Check, X, UserPlus, Unlink } from "lucide-react";
import { useMemo, useState, Fragment } from "react";
import type { BudgetExpense, BudgetCategory } from "@/hooks/useBudget";
import { CurrencyCell } from "@/components/budget/CurrencyAmount";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import DossierSplitEditor from "@/components/budget/DossierSplitEditor";
import { classifyRowId, entryKeyFromRowId, parseLedgerEntryKey } from "@/lib/ledgerRowId";
import { ledgerSaveTransition } from "@/lib/expenseEditState";

interface MemberOption { id: number; naam: string }

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lineItemName: string;
  lineItemId: string;
  categoryName?: string;
  expenses: BudgetExpense[];
  onAddExpense: (expense: { line_item_id: string; description?: string; amount: number; expense_date?: string; creditor_name?: string; invoice_reference?: string; dossier?: string; created_by: string }) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateExpense?: (id: string, fields: { line_item_id?: string; dossier?: string | null; direction?: "in" | "out" }) => void;
  onUpdateBankTransaction?: (id: string, fields: { line_item_id?: string | null; dossier?: string | null }) => void;
  onUpdatePontoTransaction?: (id: string, fields: { budget_line_item_id?: string | null; dossier?: string | null }) => void;
  /** Canonieke Informer-regel: opslaan in ledger_entry_overrides. */
  onSaveLedgerOverride?: (input: {
    doc_type: string;
    informer_id: string;
    line_item_id?: string | null;
    dossier?: string | null;
    exclusionReason?: string;
  }) => Promise<unknown>;
  onLinkPayment?: (input: { member_id: number; amount: number; paid_at: string | null }) => void;
  categories?: BudgetCategory[];
  members?: MemberOption[];
  userId: string;
  /** Alle bestaande dossiernamen, zodat splitsen ook naar andere dossiers kan. */
  allDossiers?: string[];
  year?: number;
}

export default function ExpenseDialog({
  open,
  onOpenChange,
  lineItemName,
  categoryName,
  expenses,
  onDeleteExpense,
  onUpdateExpense,
  onUpdateBankTransaction,
  onUpdatePontoTransaction,
  onSaveLedgerOverride,
  onLinkPayment,
  categories,
  members = [],
  allDossiers = [],
  year,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCategoryId, setEditCategoryId] = useState<string>("");
  const [editLineItemId, setEditLineItemId] = useState<string>("");
  const [editDossier, setEditDossier] = useState<string>("");
  const [editMemberId, setEditMemberId] = useState<string>("");
  const [excludePayment, setExcludePayment] = useState(false);
  const [exclusionReason, setExclusionReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const isIncomeCategory = useMemo(
    () => /inkomst|contribut|subsid|opbreng/i.test(categoryName || ""),
    [categoryName]
  );
  const isContributionLine = useMemo(
    () => /^contribut/i.test(lineItemName || ""),
    [lineItemName]
  );

  const sortedMembers = useMemo(
    () => [...members].sort((a, b) => (a.naam || "").localeCompare(b.naam || "")),
    [members]
  );

  const dossierOptions = useMemo(() => {
    const set = new Set<string>();
    expenses.forEach((e) => {
      const d = (e.dossier || "").trim();
      if (d) set.add(d);
    });
    allDossiers.forEach((d) => {
      if (d && d.trim()) set.add(d.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [expenses, allDossiers]);


  const startEdit = (e: BudgetExpense) => {
    setEditingId(e.id);
    setEditLineItemId(e.line_item_id);
    setEditDossier(e.dossier || "");
    setEditMemberId("");
    setSaveError(null);
    setExcludePayment(false);
    setExclusionReason("");
    const cat = (categories || []).find((c) => c.line_items.some((li) => li.id === e.line_item_id));
    setEditCategoryId(cat?.id || "");
  };

  // Sluit de bewerkmodus altijd (intern gebruik, ook direct na een geslaagde opslag).
  const resetEditState = () => {
    setEditingId(null);
    setExcludePayment(false);
    setExclusionReason("");
    setEditCategoryId("");
    setEditLineItemId("");
    setEditDossier("");
    setEditMemberId("");
    setSaveError(null);
  };

  // Gebruikersactie "Annuleren": geblokkeerd zolang er wordt opgeslagen.
  const cancelEdit = () => {
    if (saving) return;
    resetEditState();
  };

  const saveEdit = async (e: BudgetExpense) => {
    if (!editingId || saving) return;
    const target = classifyRowId(editingId);
    const dossierValue = editDossier.trim() ? editDossier.trim() : null;
    const lineItemChanged = !!editLineItemId && editLineItemId !== e.line_item_id;

    if (target.kind === "ledger") {
      // Canonieke Informer-regel: toewijzing hoort in ledger_entry_overrides.
      if (!onSaveLedgerOverride) {
        setSaveError("Deze boeking kan hier niet worden verplaatst.");
        return;
      }
      if (excludePayment && !exclusionReason.trim()) {
        setSaveError("Vul de reden in waarom deze betaling niet nogmaals als kosten meetelt.");
        return;
      }
      setSaving(true);
      setSaveError(null);
      try {
        await onSaveLedgerOverride({
          doc_type: target.ref.doc_type,
          informer_id: target.ref.informer_id,
          ...(lineItemChanged ? { line_item_id: editLineItemId } : {}),
          dossier: dossierValue,
          ...(excludePayment ? { exclusionReason: exclusionReason.trim() } : {}),
        });
        const t = ledgerSaveTransition({ ok: true });
        setSaving(false);
        if (t.reset) resetEditState();
      } catch (err: any) {
        const t = ledgerSaveTransition({ ok: false, message: err?.message });
        setSaving(false);
        setSaveError(t.saveError);
      }
      return;
    }

    if (target.kind === "ponto") {
      onUpdatePontoTransaction?.(target.id, {
        ...(lineItemChanged ? { budget_line_item_id: editLineItemId } : {}),
        dossier: dossierValue,
      });
    } else if (target.kind === "bank") {
      onUpdateBankTransaction?.(target.id, {
        ...(lineItemChanged ? { line_item_id: editLineItemId } : {}),
        dossier: dossierValue,
      });
    } else if (target.kind === "contrib") {
      // Contributiebetalingen worden hier niet rechtstreeks verschoven.
    } else {
      onUpdateExpense?.(target.id, {
        ...(lineItemChanged ? { line_item_id: editLineItemId } : {}),
        dossier: dossierValue,
      });
    }
    cancelEdit();
  };

  const saveMemberLink = (e: BudgetExpense) => {
    if (!editMemberId || !onLinkPayment) return;
    onLinkPayment({
      member_id: Number(editMemberId),
      amount: Number(e.amount) || 0,
      paid_at: e.expense_date || e.paid_date || null,
    });
    cancelEdit();
  };

  const fmtDate = (d?: string | null) => {
    if (!d) return "";
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return d.slice(0, 10);
    return dt.toLocaleDateString("nl-NL", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const parseBankLine = (raw?: string | null): { merchant: string; note: string } => {
    if (!raw) return { merchant: "", note: "" };
    const s = raw.replace(/\s+/g, " ").trim();
    const bea = s.match(/^BEA,\s*(?:Apple Pay|Betaalpas|Google Pay)\s*(.+?)(?:,\s*PAS\d+.*)?$/i);
    if (bea?.[1]) {
      const merchant = bea[1].replace(/^[\s,*]+|[\s,]+$/g, "").replace(/\s{2,}/g, " ");
      return { merchant, note: "Pinbetaling" };
    }
    if (/^\/TRTP\//i.test(s)) {
      const field = (k: string) => {
        const m = s.match(new RegExp(`/${k}/([^/]+)`, "i"));
        return m?.[1]?.trim() || "";
      };
      const merchant = field("NAME") || field("Wero") || "iDEAL betaling";
      const note = field("REMI") || field("EREF") || "iDEAL betaling";
      return { merchant, note };
    }
    const naam = s.match(/Naam:\s*(.+?)(?:\s+(?:Omschrijving|Kenmerk|IBAN|BIC|Machtiging|Incassant):|$)/i)?.[1]?.trim();
    const omschr = s.match(/Omschrijving:\s*(.+?)(?:\s+(?:Kenmerk|IBAN|BIC|Machtiging|Incassant|Naam):|$)/i)?.[1]?.trim();
    if (naam || omschr) {
      return { merchant: naam || "", note: omschr || "" };
    }
    const cleaned = s
      .replace(/IBAN:\s*\S+/gi, "")
      .replace(/BIC:\s*\S+/gi, "")
      .replace(/Machtiging:\s*\S+/gi, "")
      .replace(/Incassant:\s*\S+/gi, "")
      .replace(/Kenmerk:\s*\S+/gi, "")
      .replace(/PAS\d+\s*\d{2}-\d{2}-\d{4}[^,]*/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    return { merchant: "", note: cleaned };
  };

  // Voor uitgaven-posten tonen we ook bijschrijvingen (bijv. terugstortingen
  // van dubbel geboekte betalingen), zodat de penningmeester ze kan zien en
  // corrigeren. Bijschrijvingen worden van het totaal afgetrokken.
  const visibleExpenses = [...expenses].sort((a, b) =>
    (b.expense_date || "").localeCompare(a.expense_date || ""),
  );
  const total = visibleExpenses.reduce(
    (s, e) => s + (e.direction === "in" ? -e.amount : e.amount),
    0,
  );

  // Een bijschrijving is alleen echt een "terugstorting" als er op deze post
  // een uitgave staat naar dezelfde tegenpartij. Anders is het een externe
  // bijdrage (bijv. PCN die meebetaalt aan juridische kosten).
  const outgoingParties = new Set(
    visibleExpenses
      .filter((e) => e.direction !== "in")
      .map((e) =>
        (e.creditor_name || "")
          .toLowerCase()
          .replace(/\b(bv|b\.v\.|vof|nv|n\.v\.)\b/g, " ")
          .replace(/[^a-z0-9]+/g, " ")
          .trim(),
      )
      .filter(Boolean),
  );
  const isRefundRow = (e: BudgetExpense) => {
    const opposite = isIncomeCategory ? "out" : "in";
    if (e.direction !== opposite) return false;
    if (isIncomeCategory) return true; // afboeking op inkomstenpost = terugstorting
    const party = (e.creditor_name || "")
      .toLowerCase()
      .replace(/\b(bv|b\.v\.|vof|nv|n\.v\.)\b/g, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (!party) return false;
    for (const p of outgoingParties) {
      if (p && (p === party || p.includes(party) || party.includes(p))) return true;
    }
    return false;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] w-[calc(100%-2rem)] min-w-0 flex-col overflow-hidden p-4 sm:max-w-4xl sm:p-6">
        <DialogHeader className="min-w-0 shrink-0 pr-8 text-left">
          <DialogTitle className="min-w-0 whitespace-normal break-words text-left text-lg leading-snug">Transacties – {lineItemName}</DialogTitle>
        </DialogHeader>
        <div className="flex min-h-0 min-w-0 flex-col gap-4">
          {visibleExpenses.length > 0 ? (
            <div className="min-h-0 min-w-0 max-w-full overflow-auto overscroll-contain">
              <table className="w-full min-w-[42rem] table-fixed text-sm">
                <colgroup>
                  <col className="w-28" />
                  <col className="w-32" />
                  <col className="w-[22%]" />
                  <col />
                  <col className="w-20" />
                </colgroup>
                <thead className="sticky top-0 bg-background">
                  <tr className="border-b border-border">
                    <th className="text-left px-2 py-1 text-muted-foreground font-medium whitespace-nowrap">Datum</th>
                    <th className="text-right px-2 py-1 text-muted-foreground font-medium whitespace-nowrap w-36">Bedrag</th>
                    <th className="text-left px-2 py-1 text-muted-foreground font-medium">Leverancier</th>
                    <th className="text-left px-2 py-1 text-muted-foreground font-medium">Omschrijving / factuurnr.</th>
                    <th className="w-16" />
                  </tr>
                </thead>
                <tbody>
                  {visibleExpenses.map((e) => {
                    const isBank = !!(e as unknown as { _fromBank?: boolean })._fromBank;
                    const parsed = isBank ? parseBankLine(e.description) : { merchant: "", note: e.description || "" };
                    const merchant = e.creditor_name || parsed.merchant;
                    const note = parsed.note || (isBank ? "" : e.description || "");
                    const isEditing = editingId === e.id;
                    const isContribRow = e.id.startsWith("contrib:");
                    const canEdit = !isContribRow;
                    const isNegative = isIncomeCategory ? e.direction === "out" : e.direction === "in";
                    const isRefund = isNegative && isRefundRow(e);
                    const isContribution = isNegative && !isRefund;
                    const signedAmount = isNegative ? -Math.abs(e.amount) : e.amount;
                    return (
                      <Fragment key={e.id}>
                        <tr
                          className={`border-b border-border/50 ${canEdit ? "cursor-pointer hover:bg-muted/40" : ""} ${isEditing ? "bg-muted/40" : ""} ${isNegative ? "bg-green-50/40" : ""}`}
                          onClick={() => {
                            if (!canEdit) return;
                            if (isEditing) cancelEdit();
                            else startEdit(e);
                          }}
                        >
                          <td className="px-2 py-1 whitespace-nowrap align-top">
                            {fmtDate(e.expense_date)}
                            <div className="mt-1 flex flex-wrap gap-1">
                              {isBank && (
                                <div className="inline-block text-[10px] uppercase tracking-wide bg-primary/10 text-primary rounded-sm px-1 py-0.5">Bank</div>
                              )}
                              {isRefund && (
                                <div className="inline-block text-[10px] uppercase tracking-wide bg-green-100 text-green-700 rounded-sm px-1 py-0.5">Terugstorting</div>
                              )}
                              {isContribution && (
                                <div className="inline-block text-[10px] uppercase tracking-wide bg-green-100 text-green-700 rounded-sm px-1 py-0.5">Bijdrage</div>
                              )}
                              {e._mergedDuplicate && (
                                <div
                                  className="inline-block text-[10px] uppercase tracking-wide bg-amber-100 text-amber-800 rounded-sm px-1 py-0.5"
                                  title="Dezelfde betaling stond meerdere keren in het systeem. Die telt hier nog maar één keer mee."
                                >
                                  Samengevoegd
                                </div>
                              )}

                            </div>
                          </td>
                          <td className={`text-right px-2 py-1 whitespace-nowrap font-medium tabular-nums ${isNegative ? "text-green-700" : ""}`}><CurrencyCell value={signedAmount} /></td>
                          <td className="px-2 py-1 max-w-[200px]">
                            <div className="truncate" title={merchant}>{merchant || "—"}</div>
                          </td>
                          <td className="px-2 py-1 align-top max-w-[320px]">
                            <div className="truncate font-medium" title={note}>
                              {note || merchant || "—"}
                            </div>
                            {e.invoice_reference && (
                              <div className="text-[11px] text-muted-foreground truncate" title={e.invoice_reference}>Factuur: {e.invoice_reference}</div>
                            )}
                          </td>
                          <td className="px-1" onClick={(ev) => ev.stopPropagation()}>
                            <div className="flex items-center gap-0.5">
                              {canEdit && !isEditing && (
                                <button
                                  onClick={() => startEdit(e)}
                                  className="p-1 text-muted-foreground hover:text-foreground"
                                  title="Bewerken"
                                >
                                  <Pencil size={12} />
                                </button>
                              )}
                              {onUpdateExpense && !isBank && (
                                <button
                                  onClick={() => {
                                    if (confirm("Markeren als bijschrijving? De regel verdwijnt dan uit de uitgavenlijst.")) {
                                      onUpdateExpense(e.id, { direction: "in" });
                                    }
                                  }}
                                  className="p-1 text-muted-foreground hover:text-green-600"
                                  title="Markeer als bijschrijving (geen uitgave)"
                                >
                                  <ArrowDownToLine size={12} />
                                </button>
                              )}
                              {isBank && (
                                <button
                                  onClick={() => {
                                    if (!confirm("Deze bankboeking loskoppelen van deze post? De banktransactie blijft bestaan, maar telt niet meer mee in de begroting.")) return;
                                    const cleanId = e.id.split(":")[1];
                                    if (e.id.startsWith("ponto:")) onUpdatePontoTransaction?.(cleanId, { budget_line_item_id: null });
                                    else onUpdateBankTransaction?.(cleanId, { line_item_id: null });
                                  }}
                                  className="p-1 text-muted-foreground hover:text-destructive"
                                  title="Loskoppelen van deze post"
                                >
                                  <Unlink size={12} />
                                </button>
                              )}
                              {!isBank && (
                                <button onClick={() => onDeleteExpense(e.id)} className="p-1 text-muted-foreground hover:text-destructive" title="Verwijderen">
                                  <Trash2 size={12} />
                                </button>
                              )}

                            </div>
                          </td>
                        </tr>
                        {isEditing && (
                          <tr className="bg-muted/20 border-b border-border">
                            <td colSpan={5} className="px-3 py-3">
                              <div className="mb-3 rounded-sm border border-border bg-background p-3 space-y-1 text-xs">
                                <div className="flex flex-wrap gap-x-4 gap-y-1">
                                  <div><span className="text-muted-foreground">Datum: </span><span className="font-medium">{fmtDate(e.expense_date) || "—"}</span></div>
                                  <div><span className="text-muted-foreground">Bedrag: </span><span className="font-medium tabular-nums">€ {(Number(e.amount) || 0).toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                                  {e.creditor_name && <div><span className="text-muted-foreground">Tegenpartij: </span><span className="font-medium">{e.creditor_name}</span></div>}
                                  {e.invoice_reference && <div><span className="text-muted-foreground">Referentie: </span><span className="font-medium">{e.invoice_reference}</span></div>}
                                </div>
                                {e.description && (
                                  <div>
                                    <div className="text-muted-foreground mb-0.5">Volledige omschrijving:</div>
                                    <div className="whitespace-pre-wrap break-words font-mono text-[11px] bg-muted/40 rounded-sm p-2">{e.description}</div>
                                  </div>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                                <div>
                                  <label className="text-[11px] font-medium text-muted-foreground">Categorie</label>
                                  <Select
                                    value={editCategoryId}
                                    onValueChange={(v) => {
                                      setEditCategoryId(v);
                                      const cat = (categories || []).find((c) => c.id === v);
                                      if (!cat?.line_items.some((li) => li.id === editLineItemId)) setEditLineItemId("");
                                    }}
                                  >
                                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Categorie..." /></SelectTrigger>
                                    <SelectContent>
                                      {(categories || []).map((c) => (
                                        <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-[11px] font-medium text-muted-foreground">Begrotingspost</label>
                                  <Select value={editLineItemId} onValueChange={setEditLineItemId} disabled={!editCategoryId}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Begrotingspost..." /></SelectTrigger>
                                    <SelectContent>
                                      {((categories || []).find((c) => c.id === editCategoryId)?.line_items || []).map((li) => (
                                        <SelectItem key={li.id} value={li.id} className="text-xs">{li.name}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <label className="text-[11px] font-medium text-muted-foreground">Dossier</label>
                                  <Select
                                    value={editDossier || "__none__"}
                                    onValueChange={(v) => setEditDossier(v === "__none__" ? "" : v)}
                                  >
                                    <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Geen dossier" /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="__none__" className="text-xs">Geen dossier</SelectItem>
                                      {dossierOptions.map((d) => (
                                        <SelectItem key={d} value={d} className="text-xs">{d}</SelectItem>
                                      ))}
                                      {editDossier && !dossierOptions.includes(editDossier) && (
                                        <SelectItem value={editDossier} className="text-xs">{editDossier}</SelectItem>
                                      )}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="flex gap-2">
                                  <Button size="sm" className="h-8 text-xs" disabled={saving} onClick={() => { void saveEdit(e); }}>
                                    <Check size={12} className="mr-1" /> {saving ? "Opslaan…" : "Opslaan"}
                                  </Button>
                                  <Button size="sm" variant="outline" className="h-8 text-xs" disabled={saving} onClick={cancelEdit}>
                                    <X size={12} className="mr-1" /> Annuleren
                                  </Button>
                                </div>
                              </div>
                              {classifyRowId(e.id).kind === "ledger" && parseLedgerEntryKey(entryKeyFromRowId(e.id) || "")?.informer_id.startsWith("bankbook:") && (
                                <div className="mt-3 space-y-2 text-xs">
                                  <label className="flex items-center gap-2">
                                    <input type="checkbox" checked={excludePayment} disabled={saving} onChange={(event) => setExcludePayment(event.target.checked)} />
                                    Betaling niet nogmaals als kosten meetellen
                                  </label>
                                  {excludePayment && <label className="block">Reden
                                    <input className="mt-1 w-full rounded border p-2" value={exclusionReason} disabled={saving} onChange={(event) => setExclusionReason(event.target.value)} />
                                  </label>}
                                  {excludePayment && <p>De registratie blijft bewaard. Alleen de telling in de realisatie wordt aangepast.</p>}
                                </div>
                              )}
                              {saveError && (
                                <p className="mt-2 text-[11px] text-destructive">{saveError}</p>
                              )}


                              {entryKeyFromRowId(e.id) && (
                                <DossierSplitEditor
                                  entryKey={entryKeyFromRowId(e.id)!}
                                  totalAmount={Number(e.amount) || 0}
                                  year={year ?? (Number((e.expense_date || "").slice(0, 4)) || new Date().getFullYear())}
                                  dossierOptions={dossierOptions}
                                />
                              )}

                              {isIncomeCategory && isContributionLine && onLinkPayment && (
                                <div className="mt-3 pt-3 border-t border-border/60">
                                  <div className="text-[11px] font-medium text-muted-foreground mb-1">
                                    Contributie koppelen aan lid
                                  </div>
                                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
                                    <div className="flex-1">
                                      <Select value={editMemberId} onValueChange={setEditMemberId}>
                                        <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Kies lid..." /></SelectTrigger>
                                        <SelectContent>
                                          {sortedMembers.map((m) => (
                                            <SelectItem key={m.id} value={String(m.id)} className="text-xs">
                                              #{m.id} — {m.naam}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <Button
                                      size="sm"
                                      className="h-8 text-xs"
                                      disabled={!editMemberId}
                                      onClick={() => saveMemberLink(e)}
                                    >
                                      <UserPlus size={12} className="mr-1" /> Registreer betaling
                                    </Button>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mt-1">
                                    Maakt een contributiebetaling aan voor dit lid met bovenstaand bedrag en datum.
                                  </p>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  <tr className="font-medium bg-muted/30">
                    <td className="px-2 py-1">Totaal</td>
                    <td className="text-right px-2 py-1 whitespace-nowrap tabular-nums"><CurrencyCell value={total} /></td>
                    <td colSpan={3} />
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Nog geen transacties geregistreerd.</p>
          )}

          <p className="shrink-0 text-xs text-muted-foreground border-t border-border pt-3">
            Klik op een regel om de post te wijzigen{isIncomeCategory && isContributionLine ? " of een contributiebetaling aan een lid te koppelen." : "."}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}