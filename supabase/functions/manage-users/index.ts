import { isLoginAliasEmail } from '../_shared/loginAlias.ts';
import { isArchivedMutation } from '../_shared/consolidationTarget.ts';
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function syncSupplierBenefits(adminClient: SupabaseClient, orgId: string) {
  const { data: org, error: orgError } = await adminClient
    .from("external_organizations")
    .select("id, name, type, contact_email, approved")
    .eq("id", orgId)
    .maybeSingle();

  if (orgError) throw orgError;
  if (!org || !org.approved || org.type !== "leverancier") {
    return { linkedCount: 0, benefitIds: [] as string[] };
  }

  const benefitIds = new Set<string>();
  const normalizedEmail = org.contact_email?.trim().toLowerCase();
  // Never grant ownership by a submitted organization name or wildcard.
  const { data: links, error: linksError } = await adminClient.from("external_org_users").select("user_id").eq("org_id",orgId);
  if (linksError) throw linksError;
  let verified = false;
  for (const link of links ?? []) {
    const { data, error } = await adminClient.auth.admin.getUserById(link.user_id);
    if (error) throw error;
    const { data: proof } = await adminClient.from("signup_email_proofs").select("email").eq("user_id",link.user_id).eq("email",normalizedEmail ?? "").maybeSingle();
    if (proof && data.user?.email?.trim().toLowerCase() === normalizedEmail && data.user.email_confirmed_at) verified = true;
  }
  if (!verified) throw new Error("Exacte mailkoppeling is nog niet onafhankelijk bevestigd");

  if (normalizedEmail) {
    const { data: emailMatches, error: emailError } = await adminClient
      .from("member_benefits")
      .select("id")
      .is("supplier_org_id", null)
      .eq("contact_email", normalizedEmail);

    if (emailError) throw emailError;
    emailMatches?.forEach(({ id }) => benefitIds.add(id));
  }

  const ids = Array.from(benefitIds);
  if (ids.length === 0) {
    return { linkedCount: 0, benefitIds: [] as string[] };
  }

  const { error: updateError } = await adminClient
    .from("member_benefits")
    .update({ supplier_org_id: orgId })
    .in("id", ids);

  if (updateError) throw updateError;

  return { linkedCount: ids.length, benefitIds: ids };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify the caller is an admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Niet ingelogd" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const token = authHeader.replace("Bearer ", "");
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // Server-side verification: getUser validates the token against the auth server
    // so revoked/expired tokens are rejected immediately (unlike getClaims which only
    // decodes the JWT locally). This is the highest-privilege endpoint in the system.
    const { data: userData, error: userError } = await callerClient.auth.getUser(token);
    if (userError || !userData?.user?.id) {
      return new Response(JSON.stringify({ error: "Niet ingelogd" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const callerId = userData.user.id;

    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", callerId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Geen admin rechten" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = new URL(req.url);
    let payload: Record<string, unknown> = {};

    if (req.method !== "GET") {
      try {
        payload = await req.json();
      } catch {
        payload = {};
      }
    }

    const action = (url.searchParams.get("action") || (payload.action as string) || "list").toLowerCase();

    // Archive protection is server-owned, including deletes/role/password changes.
    const { data: consolidations, error: consolidationError } = await adminClient
      .from("identity_consolidations").select("canonical_user_id,retired_user_id,snapshot").eq("status", "applied");
    if (consolidationError) throw new Error("Accountarchief kon niet worden gecontroleerd");
    const archived = new Map((consolidations ?? []).map(c => [c.retired_user_id, c]));
    if (isArchivedMutation(action, payload.user_id, new Set(archived.keys()))) {
      return new Response(JSON.stringify({ error: "Dit bronaccount is gearchiveerd. Gebruik het behouden persoonlijke account." }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "list") {
      // Auth returns max 50 per page by default; fetch all pages.
      const users: any[] = [];
      for (let page = 1; page <= 50; page++) {
        const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        users.push(...data.users);
        if (data.users.length < 1000) break;
      }

      const { data: roles } = await adminClient.from("user_roles").select("*");
      const roleMap = new Map<string, string>();
      roles?.forEach((r) => roleMap.set(r.user_id, r.role));

      const { data: profiles } = await adminClient.from("member_profiles").select("user_id, member_id");
      const profileMap = new Map<string, number[]>();
      profiles?.forEach((p) => {
        const arr = profileMap.get(p.user_id) || [];
        arr.push(p.member_id);
        profileMap.set(p.user_id, arr);
      });

      const result = users.map((u) => ({
        id: u.id,
        email: (archived.get(u.id)?.snapshot as Record<string, unknown> | undefined)?.source_email ?? u.email,
        archived: archived.has(u.id),
        canonical_user_id: archived.get(u.id)?.canonical_user_id ?? null,
        canonical_email: (archived.get(u.id)?.snapshot as Record<string, unknown> | undefined)?.canonical_email ?? null,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at,
        full_name: (archived.get(u.id)?.snapshot as Record<string, unknown> | undefined)?.person_name ?? (u.user_metadata as Record<string, unknown> | undefined)?.full_name ?? null,
        is_reviewer: !!((u.user_metadata as Record<string, unknown> | undefined)?.is_reviewer),
        role: archived.has(u.id) ? "archived" : roleMap.get(u.id) || "user",
        member_ids: profileMap.get(u.id) || [],
        member_id: (profileMap.get(u.id) || [])[0] || null,
      }));

      return new Response(JSON.stringify({ users: result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ALLOWED_ROLES = ["admin", "user", "extern", "inhuur"];

    if (action === "create") {
      const email = payload.email as string | undefined;
      const password = payload.password as string | undefined;
      const role = payload.role as string | undefined;
      const is_reviewer = !!payload.is_reviewer;

      if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
        return new Response(JSON.stringify({ error: "Ongeldig e-mailadres" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!password || password.length < 8) {
        return new Response(JSON.stringify({ error: "Wachtwoord moet minimaal 8 tekens zijn" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (role && !ALLOWED_ROLES.includes(role)) {
        return new Response(JSON.stringify({ error: "Ongeldige rol" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const createPayload: {
        email: string;
        password: string;
        email_confirm: boolean;
        user_metadata?: Record<string, unknown>;
      } = {
        email,
        password,
        email_confirm: true,
      };
      if (is_reviewer) {
        createPayload.user_metadata = { is_reviewer: true };
      }

      if (email && await isLoginAliasEmail(adminClient, email)) {
        return new Response(JSON.stringify({ error: "Dit adres is een extra inlogadres van een bestaand account." }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const { data: userData, error: createError } = await adminClient.auth.admin.createUser(createPayload);
      if (createError) throw createError;

      if (userData?.user && role) {
        await adminClient.from("user_roles").insert({ user_id: userData.user.id, role });
      }

      return new Response(JSON.stringify({ success: true, user_id: userData.user?.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "delete") {
      const user_id = payload.user_id as string | undefined;

      if (!user_id) {
        return new Response(JSON.stringify({ error: "user_id ontbreekt" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (user_id === callerId) {
        return new Response(JSON.stringify({ error: "Je kunt je eigen account niet verwijderen" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error } = await adminClient.auth.admin.deleteUser(user_id);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "update_role") {
      const user_id = payload.user_id as string | undefined;
      const role = payload.role as string | undefined;

      if (!user_id || !role) {
        return new Response(JSON.stringify({ error: "user_id en role zijn verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!ALLOWED_ROLES.includes(role)) {
        return new Response(JSON.stringify({ error: "Ongeldige rol" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      await adminClient.from("user_roles").upsert(
        { user_id, role },
        { onConflict: "user_id,role" }
      );

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "link_member") {
      const user_id = payload.user_id as string | undefined;
      const member_id = payload.member_id as number | undefined;

      if (!user_id || !member_id) {
        return new Response(JSON.stringify({ error: "user_id en member_id zijn verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error } = await adminClient.from("member_profiles").insert({ user_id, member_id });
      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "unlink_member") {
      const user_id = payload.user_id as string | undefined;
      const member_id = payload.member_id as number | undefined;

      if (!user_id || !member_id) {
        return new Response(JSON.stringify({ error: "user_id en member_id zijn verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error } = await adminClient.from("member_profiles").delete()
        .eq("user_id", user_id)
        .eq("member_id", member_id);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "reset_password") {
      const user_id = payload.user_id as string | undefined;
      const password = payload.password as string | undefined;

      if (!user_id || !password || password.length < 8) {
        return new Response(JSON.stringify({ error: "user_id en wachtwoord (min. 8 tekens) zijn verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: updateError } = await adminClient.auth.admin.updateUserById(user_id, { password });
      if (updateError) throw updateError;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "update_user") {
      const user_id = payload.user_id as string | undefined;
      const email = payload.email as string | undefined;
      const name = payload.name as string | null | undefined;
      const role = payload.role as string | undefined;

      if (!user_id) {
        return new Response(JSON.stringify({ error: "user_id is verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (email && await isLoginAliasEmail(adminClient, email)) {
        return new Response(JSON.stringify({ error: "Dit adres is een extra inlogadres van een bestaand account." }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      // Update auth user fields if provided
      if (email || name !== undefined) {
        const authUpdates: { email?: string; user_metadata?: Record<string, unknown> } = {};

        if (email) {
          authUpdates.email = email;
        }

        if (name !== undefined) {
          const { data: userData, error: userError } = await adminClient.auth.admin.getUserById(user_id);
          if (userError) throw userError;

          authUpdates.user_metadata = {
            ...((userData.user?.user_metadata as Record<string, unknown> | undefined) ?? {}),
            full_name: name || null,
          };
        }

        const { error: updateError } = await adminClient.auth.admin.updateUserById(user_id, authUpdates);
        if (updateError) throw updateError;
      }

      // Update role if provided
      if (role) {
        // Delete existing roles and insert new one
        await adminClient.from("user_roles").delete().eq("user_id", user_id);
        if (role !== "user") {
          await adminClient.from("user_roles").insert({ user_id, role });
        }
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "sync_supplier_benefits") {
      const org_id = payload.org_id as string | undefined;

      if (!org_id) {
        return new Response(JSON.stringify({ error: "org_id is verplicht" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { linkedCount, benefitIds } = await syncSupplierBenefits(adminClient, org_id);

      return new Response(JSON.stringify({ success: true, linked_count: linkedCount, benefit_ids: benefitIds }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Onbekende actie" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("manage-users error:", error);
    return new Response(JSON.stringify({ error: "Er is een interne fout opgetreden" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
