import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost, apiPut } from "@/lib/api-route";

const Password = z.string().min(6).max(72);

export const Route = createFileRoute("/api/public/child-accounts")({
  server: {
    handlers: apiHandlers(
      // A parent gives a child a username and password to sign in with.
      apiPost({
        name: "createChildAccount",
        input: z.object({
          childId: z.uuid(),
          username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/),
          password: Password,
        }),
        output: z.object({ created: z.boolean() }),
        handler: async ({ input, request }) => {
          const { callEdgeFunction } = await import("@/lib/edge-forward.server");
          const res = await callEdgeFunction(request, "create-child-account", input);
          if (res.data?.["error"] === "Username taken") throw apiError(409, "Det användarnamnet är upptaget. Välj ett annat.");
          if (!res.ok) throw apiError(res.status === 403 ? 403 : 502, "Kunde inte skapa kontot.");
          return { created: true };
        },
      }),
      // A parent sets a new password for a child's account: by child for a username account, by account otherwise.
      apiPut({
        name: "resetChildPassword",
        input: z
          .object({ childId: z.uuid().optional(), targetUserId: z.uuid().optional(), password: Password })
          .refine((v) => Boolean(v.childId) !== Boolean(v.targetUserId), { message: "Ange ett barn eller ett konto." }),
        output: z.object({ reset: z.boolean() }),
        handler: async ({ input, request }) => {
          const { callEdgeFunction } = await import("@/lib/edge-forward.server");
          const res = await callEdgeFunction(request, "reset-child-password", input);
          if (!res.ok) throw apiError(res.status === 403 ? 403 : 502, "Kunde inte byta lösenordet.");
          return { reset: true };
        },
      }),
    ),
  },
});
