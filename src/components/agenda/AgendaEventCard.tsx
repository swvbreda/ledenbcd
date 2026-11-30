import { useState } from "react";
import { Ban, CalendarDays, Clock, MapPin, Megaphone, Pencil, Trash2, Undo2, Users, Video } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { handleRpcAuthError } from "@/lib/invokeFunction";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LinkedText } from "@/components/ui/LinkedText";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useAgendaMutations,
  downloadAgendaPdf,
  useAgendaImageUrl,
  useAgendaBoardAttendance,
  formatEventDate,
  formatTimeRange,
  isUpcoming,
  isCancelled,
  type AgendaEvent,
  type AgendaRegistration,
} from "@/hooks/useAgenda";
import { useMembersData } from "@/contexts/MembersDataContext";
import AttendanceList from "./AttendanceList";
import { useAgendaGuests } from "@/hooks/useAgendaGuests";
import AgendaEventDialog from "./AgendaEventDialog";
import AgendaRegistrationDialog from "./AgendaRegistrationDialog";
import AgendaDeelnemersDialog from "./AgendaDeelnemersDialog";
import AgendaShareButton from "./AgendaShareButton";
import AgendaAnnounceDialog from "./AgendaAnnounceDialog";
import AgendaCancelDialog from "./AgendaCancelDialog";


function normOrg(v: string | null | undefined): string {
  return (v ?? "").toLowerCase().replace(/&/g, "en").replace(/\bcoffeeshop\b/g, "").replace(/[^a-z0-9]/g, "");
}

interface Props {
  event: AgendaEvent;
  registrations: AgendaRegistration[];
  isAdmin: boolean;
  memberId: number | null;
}

export default function AgendaEventCard({ event, registrations, isAdmin, memberId }: Props) {
  const { unregister, deleteEvent, uncancelEvent } = useAgendaMutations();
  const { isBoard } = useAuth();
  const { data: imageUrl } = useAgendaImageUrl(event.image_path);
  const { data: boardAttendance = [] } = useAgendaBoardAttendance();
  const { rawMembers, rawLeads } = useMembersData();
  const boardPresent = boardAttendance.filter((b) => b.event_id === event.id);
  const { data: gasten = [] } = useAgendaGuests(event.id, isAdmin || isBoard);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [registerOpen, setRegisterOpen] = useState(false);
  const [deelnemersOpen, setDeelnemersOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [linking, setLinking] = useState(false);

  const isEvent = event.event_type === "evenement";
  const cancelled = isCancelled(event);
  const upcoming = isUpcoming(event) && !cancelled;
  const own = memberId != null ? registrations.find((r) => r.member_id === memberId) : undefined;
  // Namen van aangemelde deelnemers (leden/leads); bestuur staat al in de eigen regel.
  const memberNames = new Map<number, string>();
  for (const m of [...rawMembers, ...rawLeads]) {
    memberNames.set(m.id, m.naam || m.bedrijfsnaam || `Lid #${m.id}`);
  }
  // Gasten van een shop die al als lid is aangemeld, tellen niet dubbel mee.
  const countedGasten = gasten.filter((g) => {
    const org = normOrg(g.organisatie);
    const match = org ? [...memberNames.entries()].find(([, n]) => normOrg(n) === org) : undefined;
    return !(match && registrations.some((r) => r.member_id === match[0]));
  });
  const totalGuests =
    registrations.reduce((s, r) => s + r.guests, 0) + countedGasten.reduce((s, g) => s + g.guests, 0);
  const seatsLeft = event.max_seats != null ? Math.max(event.max_seats - totalGuests, 0) : null;
  const full = seatsLeft != null && seatsLeft <= 0 && !own;

  const attendeeEntries = registrations
    .filter((r) => !r.board_member_id)
    .flatMap((r) => {
      const base = r.member_id != null ? memberNames.get(r.member_id) ?? `Lid #${r.member_id}` : "Onbekend";
      const names = (r.attendee_names ?? []).filter((n) => n.trim().length > 0);
      if (names.length === 0) return [{ name: base, detail: null as string | null }];
      return names.map((n) => ({ name: n, detail: base }));
    })
    .concat(
      countedGasten.flatMap((g) => {
        // Gastaanmelding van een shop die wél lid is: toon de lidnaam als detail.
        const org = normOrg(g.organisatie);
        const match = org ? [...memberNames.entries()].find(([, n]) => normOrg(n) === org) : undefined;
        return [{ name: g.naam, detail: match ? match[1] : `${g.organisatie ?? "Gast"} · geen lid` }];
      }),
    );

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`font-display text-base uppercase ${cancelled ? "text-muted-foreground line-through" : ""}`}
            >
              {event.title}
            </h3>
            <Badge variant={isEvent ? "default" : "secondary"}>
              {isEvent ? "Evenement" : "Bestuursvergadering"}
            </Badge>
            {!event.is_published && <Badge variant="outline">Concept</Badge>}
            {cancelled && <Badge variant="destructive">Geannuleerd</Badge>}
            {!cancelled && full && <Badge variant="destructive">Volgeboekt</Badge>}
          </div>
          {cancelled && (
            <p className="mt-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              Dit {isEvent ? "evenement" : "agenda-item"} gaat niet door
              {event.cancel_reason ? `: ${event.cancel_reason}` : "."}
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-brand-red" />
              {formatEventDate(event.event_date)}
            </span>
            {formatTimeRange(event.start_time, event.end_time) && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-brand-red" />
                {formatTimeRange(event.start_time, event.end_time)}
              </span>
            )}
            {event.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-brand-red" />
                {event.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-brand-red" />
              {totalGuests} aangemeld
              {event.max_seats != null ? ` / ${event.max_seats}` : ""}
            </span>
          </div>
          <AttendanceList
            label="Bestuur aanwezig"
            entries={boardPresent.map((b) => ({ name: b.naam, detail: b.functie }))}
          />
          <AttendanceList label="Aangemeld" entries={attendeeEntries} />

          {event.document_path && (isAdmin || isBoard) && (
            <Button variant="outline" className="mt-3" disabled={downloadingPdf}
              onClick={async () => {
                setDownloadingPdf(true);
                try { await downloadAgendaPdf(event.document_path!); }
                catch (e: any) { toast.error(e?.message || "Downloaden van de agenda mislukt"); }
                finally { setDownloadingPdf(false); }
              }}>
              {downloadingPdf ? "Downloaden…" : "Agenda downloaden (PDF)"}
            </Button>
          )}
          {event.description && (
            <LinkedText
              text={event.description}
              className="mt-3 whitespace-pre-line text-sm leading-relaxed"
            />
          )}
        </div>

        <div className="flex w-full shrink-0 flex-col items-stretch gap-3 md:w-64 md:items-end">
          {imageUrl && (
            <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="block">
              <img
                src={imageUrl}
                alt={`Afbeelding bij ${event.title}`}
                loading="lazy"
                className="h-auto max-h-[480px] w-full rounded-md border border-border bg-muted/40 object-contain"
              />

            </a>
          )}
          {upcoming &&
            (memberId != null && own ? (
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <Button variant="outline" size="sm" onClick={() => setRegisterOpen(true)}>
                  Wijzigen ({own.guests} pers.)
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    unregister.mutate(own.id, {
                      onSuccess: () => toast.success("Je bent afgemeld"),
                      onError: (e: any) => toast.error(e?.message || "Afmelden mislukt"),
                    })
                  }
                >
                  Afmelden
                </Button>
              </div>
            ) : memberId != null ? (
              <Button className="w-full md:w-auto" disabled={full} onClick={() => setRegisterOpen(true)}>
                {full ? "Volgeboekt" : "Aanmelden"}
              </Button>
            ) : isAdmin ? (
              <Button className="w-full md:w-auto" disabled={full} onClick={() => setDeelnemersOpen(true)}>
                {full ? "Volgeboekt" : "Aanmelden"}
              </Button>
            ) : (
              <div className="space-y-1 md:text-right">
                <Button
                  className="w-full md:w-auto"
                  disabled={linking}
                  onClick={async () => {
                    setLinking(true);
                    try {
                      const { data, error } = await (supabase as any).rpc("ensure_member_link");
                      if (error) {
                        if (handleRpcAuthError(error)) return;
                        throw error;
                      }
                      if ((data ?? 0) > 0) {
                        toast.success("Je account is gekoppeld — je kunt je nu aanmelden");
                        window.location.reload();
                      } else {
                        toast.error(
                          "Je account is nog niet aan een lid gekoppeld — neem contact op met het secretariaat",
                        );
                      }
                    } catch (e: any) {
                      toast.error(e?.message || "Koppeling herstellen mislukt");
                    } finally {
                      setLinking(false);
                    }
                  }}
                >
                  {linking ? "Bezig..." : "Aanmelden"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Lukt aanmelden niet? Je account is dan nog niet aan een lid gekoppeld — neem
                  contact op met het secretariaat.
                </p>
              </div>
            ))}

          {isUpcoming(event) && !cancelled && (
            <AgendaShareButton event={event} className="w-full md:w-auto" />
          )}

          {upcoming && event.meeting_url && (own || isAdmin || isBoard) && (
            <Button asChild variant="outline" className="w-full md:w-auto">
              <a href={event.meeting_url} target="_blank" rel="noopener noreferrer">
                <Video className="mr-1 h-4 w-4 text-brand-red" />
                Deelnemen aan Topical
              </a>
            </Button>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={() => setDeelnemersOpen(true)}>
            Deelnemers
          </Button>
          {isEvent && upcoming && (
            <Button variant="outline" size="sm" onClick={() => setAnnounceOpen(true)}>
              <Megaphone className="mr-1 h-4 w-4 text-brand-red" />
              Aankondiging versturen
            </Button>
          )}
          {isUpcoming(event) && !cancelled && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              <Ban className="mr-1 h-4 w-4" />
              {isEvent ? "Evenement annuleren" : "Annuleren"}
            </Button>
          )}
          {cancelled && (
            <Button
              variant="outline"
              size="sm"
              disabled={uncancelEvent.isPending}
              onClick={() =>
                uncancelEvent.mutate(event.id, {
                  onSuccess: () => toast.success("Annulering ongedaan gemaakt"),
                  onError: (e: any) => toast.error(e?.message || "Wijzigen mislukt"),
                })
              }
            >
              <Undo2 className="mr-1 h-4 w-4 text-brand-red" />
              Annulering ongedaan maken
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditOpen(true)}>
            <Pencil className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      )}


      <AgendaAnnounceDialog open={announceOpen} onOpenChange={setAnnounceOpen} event={event} />

      {isAdmin && (
        <AgendaCancelDialog
          open={cancelOpen}
          onOpenChange={setCancelOpen}
          event={event}
          attendeeCount={totalGuests}
        />
      )}

      <AgendaEventDialog open={editOpen} onOpenChange={setEditOpen} event={event} />

      {memberId != null && (
        <AgendaRegistrationDialog
          open={registerOpen}
          onOpenChange={setRegisterOpen}
          event={event}
          memberId={memberId}
          existing={own}
          seatsLeft={seatsLeft}
        />
      )}

      {isAdmin && (
        <AgendaDeelnemersDialog
          open={deelnemersOpen}
          onOpenChange={setDeelnemersOpen}
          event={event}
          registrations={registrations}
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Agenda-item verwijderen</AlertDialogTitle>
            <AlertDialogDescription>
              "{event.title}" wordt verwijderd, inclusief alle aanmeldingen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuleren</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteEvent.mutate(event.id, {
                  onSuccess: () => toast.success("Agenda-item verwijderd"),
                  onError: (e: any) => toast.error(e?.message || "Verwijderen mislukt"),
                })
              }
            >
              Verwijderen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
