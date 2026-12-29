import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost, apiPut } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/family-setup")({
  server: {
    handlers: apiHandlers(
      // A new account starts a family and becomes its first parent.
      apiPost({
        name: "createFamily",
        input: z.object({ name: z.string().trim().min(1).max(60) }),
        output: z.object({ familyId: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("create_family_with_role", { _family_name: input.name });
          if (error) throw error;
          if (!data) throw apiError(500, "Familjen kunde inte skapas.");
          return { familyId: data };
        },
      }),
      // A new account joins an existing family with its invite code.
      apiPut({
        name: "joinFamily",
        input: z.object({ code: z.string().trim().toLowerCase().regex(/^[a-f0-9]{8,16}$/) }),
        output: z.object({ familyId: z.uuid(), familyName: z.string() }),
        handler: async ({ input, supabase }) => {
          const { data: found, error: lookupErr } = await supabase.rpc("lookup_family_by_invite_code", { code: input.code });
          if (lookupErr) throw lookupErr;
          const family = found?.[0];
          if (!family) throw apiError(404, "Hittade ingen familj med den koden.");
          const { error } = await supabase.rpc("join_family_with_invite_code", { _code: input.code });
          if (error) {
            const msg = error.message?.toLowerCase() ?? "";
            if (msg.includes("limit")) throw apiError(409, "Familjen har redan max antal medlemmar.");
            if (!msg.includes("already")) throw error;
          }
          return { familyId: family.id, familyName: family.name };
        },
      }),
    ),
  },
});
