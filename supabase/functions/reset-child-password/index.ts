import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { z } from "https://esm.sh/zod@3.25.76";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const BodySchema = z.object({
  password: z.string().min(6),
  childId: z.string().uuid().optional(),
  targetUserId: z.string().uuid().optional(),
}).refine((d) => d.childId || d.targetUserId, {
  message: "childId or targetUserId required",
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = BodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: parsed.error.flatten() }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { password, childId, targetUserId } = parsed.data;
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    let resolvedUserId: string | undefined;
    let displayName = "";
    let familyId: string | undefined;

    if (childId) {
      // Reset child password
      const { data: childData, error: childError } = await adminClient
        .from("children")
        .select("id, family_id, name, username, has_account")
        .eq("id", childId)
        .single();

      if (childError || !childData) {
        return new Response(JSON.stringify({ error: "Child not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (!childData.has_account || !childData.username) {
        return new Response(JSON.stringify({ error: "Child has no account" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      familyId = childData.family_id;
      displayName = childData.name;

      const { data: childRole } = await adminClient
        .from("user_roles")
        .select("user_id")
        .eq("child_id", childId)
        .eq("role", "child")
        .maybeSingle();

      resolvedUserId = childRole?.user_id;

      if (!resolvedUserId) {
        const email = `${childData.username}@laxhjalpen.child`;
        const { data: existingUsers, error: listError } = await adminClient.auth.admin.listUsers();
        if (listError) throw listError;
        const existingUser = existingUsers.users.find((u) => u.email?.toLowerCase() === email);
        if (!existingUser) {
          return new Response(JSON.stringify({ error: "Child auth user not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        resolvedUserId = existingUser.id;
      }
    } else if (targetUserId) {
      // Reset family member password — find their family via user_roles
      const { data: targetRole, error: targetErr } = await adminClient
        .from("user_roles")
        .select("user_id, family_id")
        .eq("user_id", targetUserId)
        .eq("role", "child")
        .limit(1)
        .maybeSingle();

      // Only child accounts can get a new password from a parent; an adult
      // resets their own through the "forgot password" email.
      const { data: adultRoles } = await adminClient
        .from("user_roles")
        .select("id")
        .eq("user_id", targetUserId)
        .neq("role", "child")
        .limit(1);

      if (targetErr || !targetRole || !targetRole.family_id || (adultRoles?.length ?? 0) > 0) {
        return new Response(JSON.stringify({ error: "Target user not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      familyId = targetRole.family_id;
      resolvedUserId = targetUserId;

      const { data: targetAuth } = await adminClient.auth.admin.getUserById(targetUserId);
      displayName = targetAuth.user?.email ?? "medlem";
    }

    if (!familyId || !resolvedUserId) {
      return new Response(JSON.stringify({ error: "Could not resolve target" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify caller is a parent in the same family
    const { data: callerRole } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("family_id", familyId)
      .eq("role", "parent")
      .eq("blocked", false)
      .maybeSingle();

    if (!callerRole) {
      return new Response(JSON.stringify({ error: "Only parents can reset passwords" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Prevent resetting your own password via this endpoint
    if (resolvedUserId === user.id) {
      return new Response(JSON.stringify({ error: "Use account settings to change your own password" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: updateError } = await adminClient.auth.admin.updateUserById(resolvedUserId, {
      password,
    });

    if (updateError) throw updateError;

    return new Response(JSON.stringify({ success: true, name: displayName, childName: displayName }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error resetting password:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Internal error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
