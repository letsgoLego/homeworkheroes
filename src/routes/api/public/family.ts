import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { ChildSchema } from "@/lib/api-schemas/mobile";

export const Route = createFileRoute("/api/public/family")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createChild",
        input: z.object({
          name: z.string().trim().min(1).max(60),
          color: z.string().trim().min(4).max(20).default("#20c4b6"),
        }),
        output: ChildSchema,
        handler: async ({ input, supabase, userId }) => {
          const { data: roleRows } = await supabase
            .from("user_roles")
            .select("family_id, role")
            .eq("user_id", userId)
            .eq("blocked", false)
            .not("family_id", "is", null)
            .order("created_at", { ascending: true })
            .limit(1);
          const roleRow = roleRows?.[0];
          if (!roleRow?.family_id || roleRow.role === "child") {
            throw apiError(403, "Bara en förälder kan lägga till barn.");
          }
          const { data, error } = await supabase
            .from("children")
            .insert({ family_id: roleRow.family_id, name: input.name, color: input.color })
            .select("id, name, color, has_account")
            .single();
          if (error || !data) throw error ?? apiError(500, "Kunde inte lägga till barnet.");
          return { id: data.id, name: data.name, color: data.color, hasAccount: Boolean(data.has_account) };
        },
      }),
    ),
  },
});