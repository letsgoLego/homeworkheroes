import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteMyAccount",
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // Remove role memberships and delete auth user (Apple guideline 5.1.1(v)).
          await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
          await supabaseAdmin.from("push_subscriptions").delete().eq("user_id", userId);
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw apiError(500, "Kunde inte ta bort kontot just nu.");
          return { deleted: true };
        },
      }),
    ),
  },
});