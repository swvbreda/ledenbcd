import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { handleRpcAuthError } from "@/lib/invokeFunction";

/** "vergadering" = geïmporteerd uit de BCD-agenda (Outlook/Teams); geen aanmeldingen of uitgaande Outlook-sync. */
export type AgendaEventType = "bestuursvergadering" | "evenement" | "vergadering";

export interface AgendaEvent {
  id: string;
  title: string;
  description: string | null;
  event_type: AgendaEventType;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  max_seats: number | null;
  image_path: string | null;
  document_path?: string | null;
  is_published: boolean;
  meeting_url: string | null;
  external_source?: string | null;
  external_event_id?: string | null;
  external_synced_at?: string | null;
  share_code?: string | null;
  cancelled_at?: string | null;
  cancel_reason?: string | null;
  cancelled_by?: string | null;
  outlook_event_id?: string | null;
  outlook_synced_at?: string | null;
  outlook_error?: string | null;


  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export type AgendaEventInput = Omit<
  AgendaEvent,
  | "id"
  | "created_at"
  | "updated_at"
  | "created_by"
  | "external_source"
  | "external_event_id"
  | "external_synced_at"
  | "share_code"
  | "cancelled_at"
  | "cancel_reason"
  | "cancelled_by"
  | "outlook_event_id"
  | "outlook_synced_at"
  | "outlook_error"
>;

export const isCancelled = (event: AgendaEvent) => !!event.cancelled_at;

export interface AgendaRegistration {
  id: string;
  event_id: string;
  member_id: number | null;
  board_member_id: string | null;
  guests: number;
  note: string | null;
  attendee_names: string[] | null;
  contact_name?: string | null;
  contact_email?: string | null;
  registered_by: string | null;
  outlook_attendee_email?: string | null;
  outlook_state?: string | null;
  outlook_error?: string | null;
  created_at: string;
  updated_at: string;
}

/** E-mailadressen van een lid: eerst de inlogadressen, anders het hoofdadres. */
async function memberEmails(memberId: number): Promise<string[]> {
  const emails = new Set<string>();
  const { data: allowed } = await supabase
    .from("member_allowed_emails")
    .select("email")
    .eq("member_id", memberId);
  for (const row of allowed ?? []) {
    const e = (row as any).email?.trim();
    if (e) emails.add(e.toLowerCase());
  }
  if (emails.size === 0) {
    const { data: md } = await supabase
      .from("members_data")
      .select("data")
      .eq("id", memberId)
      .maybeSingle();
    const e = ((md as any)?.data?.email ?? "").trim();
    if (e) emails.add(e.toLowerCase());
  }
  return [...emails];
}

/** Korte, stabiele hash voor idempotency keys. */
function simpleHash(value: string): string {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

/** Zoekt het e-mailadres en de naam van een bestuurslid op. */
async function boardMemberRecipient(
  boardMemberId: string,
): Promise<{ email: string; naam: string } | null> {
  const { data } = await supabase
    .from("board_members" as any)
    .select("naam, email, bond_email")
    .eq("id", boardMemberId)
    .maybeSingle();
  if (!data) return null;
  const b = data as any;
  const email = ((b.bond_email || b.email || "") as string).trim().toLowerCase();
  if (!email) return null;
  return { email, naam: ((b.naam ?? "") as string).trim() };
}

/** Stuurt de bevestigingsmail; geeft terug of er minstens één mail is verstuurd. */
async function sendRegistrationConfirmation(args: {
  registrationId: string;
  eventId: string;
  memberId?: number | null;
  boardMemberId?: string | null;
  guests: number;
  note: string | null;
  attendeeNames?: string[] | null;
  contactName?: string | null;
  contactEmail?: string | null;
  mode?: "new" | "updated";
  changeKey?: string;
}): Promise<boolean> {
  const { data: ev } = await supabase
    .from("agenda_events" as any)
    .select("title, description, event_date, start_time, end_time, location")
    .eq("id", args.eventId)
    .maybeSingle();
  if (!ev) return false;

  const isUpdate = args.mode === "updated";

  // Is er een contactpersoon gekozen, dan gaat de bevestiging alleen daarheen.
  const chosen = (args.contactEmail ?? "").trim().toLowerCase();
  let recipients: string[] = [];
  let recipientName = (args.contactName ?? "").trim();
  if (chosen) {
    recipients = [chosen];
  } else if (args.boardMemberId) {
    const b = await boardMemberRecipient(args.boardMemberId);
    if (b) {
      recipients = [b.email];
      if (!recipientName) recipientName = b.naam;
    }
  } else if (args.memberId != null) {
    recipients = await memberEmails(args.memberId);
  }
  if (recipients.length === 0) return false;

  const e = ev as any;
  const templateData = {
    // Nodig voor de at-most-once controle per bijeenkomst en e-mailadres.
    eventId: args.eventId,
    eventTitle: e.title,
    recipientName,

    isUpdate,
    eventDate: formatEventDate(e.event_date),
    eventTime: formatTimeRange(e.start_time, e.end_time),
    location: e.location ?? "",
    guests: args.guests,
    attendeeNames: (args.attendeeNames ?? []).filter((n) => n.trim().length > 0).join(", "),
    note: args.note ?? "",
    description: e.description ?? "",
    eventUrl: `${window.location.origin}/agenda`,
  };

  let sent = 0;
  for (const recipientEmail of recipients) {
    const { error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "agenda-registration-confirmation",
        recipientEmail,
        idempotencyKey: `agenda-reg-${args.registrationId}-${
          isUpdate ? `upd-${args.changeKey ?? ""}` : "new"
        }-${recipientEmail}`,
        templateData: {
          ...templateData,
          // Echte agenda-uitnodiging (.ics) zodat het item in de eigen agenda komt.
          icsEvent: {
            uid: args.eventId,
            method: "REQUEST",
            sequence: isUpdate ? 1 : 0,
            title: e.title,
            date: e.event_date,
            start: e.start_time,
            end: e.end_time,
            location: e.location ?? "",
            description: e.description ?? "",
            attendeeEmail: recipientEmail,
            attendeeName: recipientName,
          },
        },
      },
    });
    if (!error) sent++;
    else console.error("Bevestigingsmail agenda mislukt:", error);
  }
  return sent > 0;
}

/** Informeert aangemelde leden dat een agenda-item is geannuleerd. */
async function sendCancellationEmails(eventId: string, reason: string): Promise<number> {
  const { data: ev } = await supabase
    .from("agenda_events" as any)
    .select("title, event_date, start_time, end_time, location")
    .eq("id", eventId)
    .maybeSingle();
  if (!ev) return 0;

  const { data: regs } = await supabase
    .from("agenda_registrations" as any)
    .select("member_id")
    .eq("event_id", eventId);

  const memberIds = [
    ...new Set(
      ((regs ?? []) as any[]).map((r) => r.member_id).filter((id): id is number => id != null),
    ),
  ];

  const e = ev as any;
  const templateData = {
    eventTitle: e.title,
    eventDate: formatEventDate(e.event_date),
    eventTime: formatTimeRange(e.start_time, e.end_time),
    location: e.location ?? "",
    reason,
    eventUrl: `${window.location.origin}/agenda`,
  };

  let sent = 0;
  const seen = new Set<string>();
  for (const memberId of memberIds) {
    for (const recipientEmail of await memberEmails(memberId)) {
      if (seen.has(recipientEmail)) continue;
      seen.add(recipientEmail);
      const { error } = await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "agenda-event-cancelled",
          recipientEmail,
          idempotencyKey: `agenda-cancel-${eventId}-${recipientEmail}`,
          templateData: {
            ...templateData,
            // Annulering ook als agenda-update, zodat het item uit de agenda verdwijnt.
            icsEvent: {
              uid: eventId,
              method: "CANCEL",
              sequence: 2,
              title: e.title,
              date: e.event_date,
              start: e.start_time,
              end: e.end_time,
              location: e.location ?? "",
              description: reason,
              attendeeEmail: recipientEmail,
            },
          },
        },
      });
      if (!error) sent++;
      else console.error("Annuleringsmail agenda mislukt:", error);
    }
  }
  return sent;
}

/** Upload een afbeelding naar de agenda-bucket en geeft het pad terug. */
export async function uploadAgendaImage(file: File) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("agenda-images").upload(path, file, {
    contentType: file.type || undefined,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** PDF blijft in een private bucket; bestaande documenten worden niet verwijderd. */
export async function uploadAgendaPdf(file: File) {
  if (!file.name.toLowerCase().endsWith(".pdf") || file.size > 10 * 1024 * 1024) {
    throw new Error("Kies een PDF van maximaal 10 MB");
  }
  const header = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (header !== "%PDF-") throw new Error("Dit bestand is geen geldige PDF");
  const path = `${crypto.randomUUID()}.pdf`;
  const { error } = await supabase.storage.from("agenda-documents").upload(path, file, {
    contentType: "application/pdf", upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function downloadAgendaPdf(path: string) {
  const { data, error } = await supabase.storage.from("agenda-documents").download(path);
  if (error) throw error;
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Agenda-bestuursvergadering.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Ondertekende URL voor een agenda-afbeelding (private bucket). */
export function useAgendaImageUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ["agenda-image", path],
    enabled: !!path,
    staleTime: 45 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("agenda-images")
        .createSignedUrl(path as string, 60 * 60);
      if (error) throw error;
      return data.signedUrl;
    },
  });
}

export function useAgendaEvents() {

  return useQuery({
    queryKey: ["agenda-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agenda_events" as any)
        .select("*")
        .order("event_date", { ascending: true })
        .order("start_time", { ascending: true, nullsFirst: true });
      if (error) throw error;
      return sortAgendaEvents((data ?? []) as unknown as AgendaEvent[]);

    },
  });
}

/** Aanmeldingen die de huidige gebruiker mag zien (eigen aanmeldingen, of alles voor admins). */
export function useAgendaRegistrations() {
  return useQuery({
    queryKey: ["agenda-registrations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agenda_registrations" as any)
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as AgendaRegistration[];
    },
  });
}

export interface BoardAttendance {
  event_id: string;
  naam: string;
  functie: string | null;
  guests: number;
}

/** Welke bestuursleden zijn aangemeld — zichtbaar voor alle ingelogde gebruikers. */
export function useAgendaBoardAttendance() {
  return useQuery({
    queryKey: ["agenda-board-attendance"],
    queryFn: async () => {
      // Alleen bevragen met een geldige sessie; anders valt de client terug op
      // de anon-rol en geeft de beveiligde functie 'permission denied'.
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session) return [] as BoardAttendance[];

      const { data, error } = await supabase.rpc("get_agenda_board_attendance" as any);
      if (error) {
        if (handleRpcAuthError(error)) return [] as BoardAttendance[];
        throw error;
      }
      return (data ?? []) as unknown as BoardAttendance[];
    },
    retry: false,
  });
}

export interface BoardMemberOption {
  id: string;
  naam: string;
  functie: string | null;
}

/** Bestuursleden om aan te melden. */
export function useBoardMemberOptions() {
  return useQuery({
    queryKey: ["agenda-board-members"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_board_members_public");
      if (error) throw error;
      return ((data ?? []) as any[]).map((b) => ({
        id: b.id as string,
        naam: b.naam as string,
        functie: (b.functie ?? null) as string | null,
      })) as BoardMemberOption[];
    },
  });
}

export interface MemberContactOption {
  naam: string;
  email: string;
  functie: string | null;
}

/**
 * Contactpersonen van één lid: de actuele lijst uit `member_edits` (indien
 * aanwezig) aangevuld met e-mailadressen/functies uit `members_data`.
 */
export function useMemberContactOptions(memberId: number | null | undefined) {
  return useQuery({
    queryKey: ["member-contact-options", memberId ?? null],
    enabled: memberId != null,
    queryFn: async (): Promise<MemberContactOption[]> => {
      const [mdRes, meRes] = await Promise.all([
        supabase.from("members_data").select("data").eq("id", memberId as number).maybeSingle(),
        supabase
          .from("member_edits")
          .select("data")
          .eq("member_id", memberId as number)
          .maybeSingle(),
      ]);
      const base = ((mdRes.data as any)?.data ?? {}) as any;
      const edit = ((meRes.data as any)?.data ?? {}) as any;

      const baseContacts: any[] = Array.isArray(base.contacten) ? base.contacten : [];
      const editContacts: any[] = Array.isArray(edit.contacten) ? edit.contacten : [];
      const source = editContacts.length ? editContacts : baseContacts;

      const byName = new Map<string, any>();
      for (const c of baseContacts) {
        const n = (c?.naam ?? "").trim().toLowerCase();
        if (n) byName.set(n, c);
      }

      const out: MemberContactOption[] = [];
      const seen = new Set<string>();
      for (const c of source) {
        const naam = (c?.naam ?? "").trim();
        if (!naam) continue;
        const fallback = byName.get(naam.toLowerCase()) ?? {};
        const email = ((c?.email ?? "").trim() || (fallback.email ?? "").trim()).toLowerCase();
        const key = `${naam.toLowerCase()}|${email}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          naam,
          email,
          functie: ((c?.functie ?? "").trim() || (fallback.functie ?? "").trim()) || null,
        });
      }

      // Hoofd-e-mailadres van het lid als extra keuze, als het nog niet voorkomt.
      const mainEmail = ((edit.email ?? base.email ?? "") as string).trim().toLowerCase();
      const mainName = ((edit.contactpersoon ?? base.contactpersoon ?? "") as string).trim();
      if (mainEmail && !out.some((o) => o.email === mainEmail)) {
        out.push({ naam: mainName || mainEmail, email: mainEmail, functie: null });
      }
      return out;
    },
  });
}



export function useAgendaMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["agenda-events"] });
    qc.invalidateQueries({ queryKey: ["agenda-registrations"] });
    qc.invalidateQueries({ queryKey: ["agenda-board-attendance"] });
  };

  const saveEvent = useMutation({
    mutationFn: async (event: AgendaEventInput & { id?: string }): Promise<AgendaEvent> => {
      const { id, ...fields } = event;
      if (id) {
        const { data, error } = await supabase
          .from("agenda_events" as any)
          .update(fields as any)
          .eq("id", id)
          .select("*")
          .single();
        if (error) throw error;
        return data as unknown as AgendaEvent;
      }
      const { data: userData } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("agenda_events" as any)
        .insert({ ...fields, created_by: userData.user?.id ?? null } as any)
        .select("*")
        .single();
      if (error) throw error;
      return data as unknown as AgendaEvent;
    },
    onSuccess: invalidate,
  });


  const deleteEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("agenda_events" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const register = useMutation({
    mutationFn: async (input: {
      event_id: string;
      member_id?: number | null;
      board_member_id?: string | null;
      guests: number;
      note?: string | null;
      attendee_names?: string[] | null;
      contact_name?: string | null;
      contact_email?: string | null;
      id?: string;
    }): Promise<{ emailed: boolean }> => {
      const cleanNames = (input.attendee_names ?? [])
        .map((n) => n.trim())
        .filter((n) => n.length > 0);
      const contactName = (input.contact_name ?? "").trim() || null;
      const contactEmail = (input.contact_email ?? "").trim().toLowerCase() || null;
      const { data: userData } = await supabase.auth.getUser();
      const signature = (r: {
        guests: number;
        note: string | null;
        attendee_names: string[];
        contact_name: string | null;
        contact_email: string | null;
      }) =>
        JSON.stringify([
          r.guests,
          (r.note ?? "").trim(),
          r.attendee_names,
          (r.contact_name ?? "").trim().toLowerCase(),
          (r.contact_email ?? "").trim().toLowerCase(),
        ]);

      if (input.id) {
        // Alleen mailen wanneer er inhoudelijk iets verandert.
        const { data: before } = await supabase
          .from("agenda_registrations" as any)
          .select(
            "member_id, board_member_id, guests, note, attendee_names, contact_name, contact_email",
          )
          .eq("id", input.id)
          .maybeSingle();

        const { error } = await supabase
          .from("agenda_registrations" as any)
          .update({
            guests: input.guests,
            note: input.note ?? null,
            attendee_names: cleanNames,
            contact_name: contactName,
            contact_email: contactEmail,
          } as any)
          .eq("id", input.id);
        if (error) throw error;

        const prev = before as any;
        if (!prev) return { emailed: false };
        const beforeSig = signature({
          guests: prev.guests,
          note: prev.note ?? null,
          attendee_names: (prev.attendee_names ?? []) as string[],
          contact_name: prev.contact_name ?? null,
          contact_email: prev.contact_email ?? null,
        });
        const afterSig = signature({
          guests: input.guests,
          note: input.note ?? null,
          attendee_names: cleanNames,
          contact_name: contactName,
          contact_email: contactEmail,
        });
        if (beforeSig === afterSig) return { emailed: false };

        const emailed = await sendRegistrationConfirmation({
          registrationId: input.id,
          eventId: input.event_id,
          memberId: prev.member_id ?? input.member_id ?? null,
          boardMemberId: prev.board_member_id ?? input.board_member_id ?? null,
          guests: input.guests,
          note: input.note ?? null,
          attendeeNames: cleanNames,
          contactName,
          contactEmail,
          mode: "updated",
          changeKey: simpleHash(afterSig),
        });
        return { emailed };
      }
      const { data: created, error } = await supabase
        .from("agenda_registrations" as any)
        .insert({
          event_id: input.event_id,
          member_id: input.board_member_id ? null : input.member_id ?? null,
          board_member_id: input.board_member_id ?? null,
          guests: input.guests,
          note: input.note ?? null,
          attendee_names: cleanNames,
          contact_name: contactName,
          contact_email: contactEmail,
          registered_by: userData.user?.id ?? null,
        } as any)
        .select("id")
        .single();
      if (error) throw error;

      if (!input.board_member_id && !input.member_id) return { emailed: false };

      const emailed = await sendRegistrationConfirmation({
        registrationId: (created as any)?.id as string,
        eventId: input.event_id,
        memberId: input.member_id ?? null,
        boardMemberId: input.board_member_id ?? null,
        guests: input.guests,
        note: input.note ?? null,
        attendeeNames: cleanNames,
        contactName,
        contactEmail,
        mode: "new",
      });
      return { emailed };
    },
    onSuccess: invalidate,
  });


  const unregister = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("agenda_registrations" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  /** Zet de eerste donderdag van elke maand in een jaar als bestuursvergadering. */
  const generateMeetings = useMutation({
    mutationFn: async (year: number) => {
      const { data: userData } = await supabase.auth.getUser();
      const rows = [];
      for (let month = 0; month < 12; month++) {
        const d = new Date(Date.UTC(year, month, 1));
        // 4 = donderdag
        const offset = (4 - d.getUTCDay() + 7) % 7;
        d.setUTCDate(1 + offset);
        rows.push({
          title: "Bestuursvergadering",
          event_type: "bestuursvergadering",
          event_date: d.toISOString().slice(0, 10),
          start_time: "10:30",
          end_time: "12:30",
          location: "Witbolstraat",
          is_published: true,
          created_by: userData.user?.id ?? null,
        });
      }
      const { error } = await supabase
        .from("agenda_events" as any)
        .upsert(rows as any, { onConflict: "event_type,event_date,title", ignoreDuplicates: true });
      if (error) throw error;
      return rows.length;
    },
    onSuccess: invalidate,
  });

  /** Haalt de Topical-vergaderlinks op uit de gekoppelde Outlook-agenda. */
  const syncTopical = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("trigger_topical_sync" as any);
      if (error) throw error;
    },
    onSuccess: () => {
      // De sync draait asynchroon; even later opnieuw ophalen.
      setTimeout(invalidate, 4000);
    },
  });

  /** Werkt de Outlook-afspraak en de genodigden van een evenement bij. */
  const syncOutlook = useMutation({
    mutationFn: async (eventId: string) => {
      const { error } = await supabase.rpc("trigger_agenda_outlook_sync" as any, {
        _event_id: eventId,
        _action: "sync",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTimeout(invalidate, 4000);
    },
  });

  /** Annuleert een agenda-item en informeert desgewenst de aangemelde leden. */
  const cancelEvent = useMutation({
    mutationFn: async (input: {
      id: string;
      reason: string;
      notify: boolean;
    }): Promise<{ emailed: number }> => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("agenda_events" as any)
        .update({
          cancelled_at: new Date().toISOString(),
          cancel_reason: input.reason.trim() || null,
          cancelled_by: userData.user?.id ?? null,
        } as any)
        .eq("id", input.id);
      if (error) throw error;

      const emailed = input.notify
        ? await sendCancellationEmails(input.id, input.reason.trim())
        : 0;
      return { emailed };
    },
    onSuccess: invalidate,
  });

  /** Maakt een annulering ongedaan. */
  const uncancelEvent = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("agenda_events" as any)
        .update({ cancelled_at: null, cancel_reason: null, cancelled_by: null } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return {
    saveEvent,
    deleteEvent,
    cancelEvent,
    uncancelEvent,
    register,
    unregister,
    generateMeetings,
    syncTopical,
    syncOutlook,
  };
}

export const formatEventDate = (date: string) =>
  new Date(date + "T00:00:00").toLocaleDateString("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatTimeRange = (start: string | null, end: string | null) => {
  const clean = (t: string | null) => (t ? t.slice(0, 5) : null);
  const s = clean(start);
  const e = clean(end);
  if (s && e) return `${s} – ${e}`;
  return s ?? "";
};

export const isUpcoming = (event: AgendaEvent) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(event.event_date + "T00:00:00") >= today;
};

/** Chronologisch: op datum, daarna op begintijd (lege tijd achteraan). */
export const compareAgendaEvents = (a: AgendaEvent, b: AgendaEvent) => {
  if (a.event_date !== b.event_date) return a.event_date < b.event_date ? -1 : 1;
  const t = (v: string | null | undefined) => (v ? v.slice(0, 8) : "99:99:99");
  return t(a.start_time).localeCompare(t(b.start_time));
};

export const sortAgendaEvents = (events: AgendaEvent[]) =>
  [...events].sort(compareAgendaEvents);

