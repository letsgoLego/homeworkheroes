import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { MeOutputSchema } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: MeOutputSchema,
        handler: async ({ supabase, userId, request }) => {
          const rawSite = process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin;
          const siteUrl = rawSite.replace(/\/+$/, "");

          // A person can hold several roles (the owner is both admin and parent):
          // the one tied to a family decides what they see here.
          const { data: roleRows } = await supabase
            .from("user_roles")
            .select("role, family_id, child_id")
            .eq("user_id", userId)
            .eq("blocked", false)
            .not("family_id", "is", null)
            .order("created_at", { ascending: true })
            .limit(1);
          const roleRow = roleRows?.[0];

          const role: "admin" | "child" | "parent" =
            roleRow?.role === "admin" ? "admin" : roleRow?.role === "child" ? "child" : "parent";
          const familyId = roleRow?.family_id ?? null;

          let familyName: string | null = null;
          let inviteCode: string | null = null;
          let isPremium = false;

          if (familyId) {
            const { data: fam } = await supabase
              .from("families")
              .select("name, invite_code, subscription_status, subscription_override, subscription_end, trial_ends_at")
              .eq("id", familyId)
              .maybeSingle();
            if (fam) {
              familyName = fam.name;
              inviteCode = role === "child" ? null : fam.invite_code;
              isPremium =
                fam.subscription_status === "active" ||
                fam.subscription_status === "trialing" ||
                // Cancelled, but paid until the period ends.
                (fam.subscription_status === "canceled" &&
                  !!fam.subscription_end &&
                  new Date(fam.subscription_end) > new Date()) ||
                fam.subscription_override === "gifted" ||
                fam.subscription_override === "premium" ||
                // The free Premium months from the offer, same rule as the web app.
                (fam.subscription_override === "trial" &&
                  !!fam.trial_ends_at &&
                  new Date(fam.trial_ends_at) > new Date());
            }
          }

          const childrenQuery = supabase
            .from("children")
            .select("id, name, color, has_account")
            .order("created_at", { ascending: true });

          const { data: childRows } = familyId ? await childrenQuery.eq("family_id", familyId) : { data: [] };
          const filtered =
            role === "child" && roleRow?.child_id
              ? (childRows ?? []).filter((c) => c.id === roleRow.child_id)
              : (childRows ?? []);

          return {
            userId,
            role,
            familyId,
            familyName,
            inviteCode,
            isPremium,
            children: filtered.map((c) => ({
              id: c.id,
              name: c.name,
              color: c.color,
              hasAccount: Boolean(c.has_account),
            })),
            links: {
              siteUrl,
              privacyUrl: `${siteUrl}/privacy`,
              termsUrl: `${siteUrl}/terms`,
            },
          };
        },
      }),
    ),
  },
});