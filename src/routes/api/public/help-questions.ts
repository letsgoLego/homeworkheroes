import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/help-questions")({
  server: {
    handlers: apiHandlers(
      // A parent's question to the people behind Läxhjälp; the shared function stores it and emails it on.
      apiPost({
        name: "sendHelpQuestion",
        input: z.object({ message: z.string().trim().min(3).max(2000) }),
        output: z.object({ sent: z.boolean() }),
        handler: async ({ input, request }) => {
          const { callEdgeFunction } = await import("@/lib/edge-forward.server");
          const res = await callEdgeFunction(request, "send-help-question", { message: input.message });
          if (res.status === 429) throw apiError(429, "Du har skickat flera frågor nyss. Försök igen lite senare.");
          if (res.status === 403) throw apiError(403, "Frågor kan skickas av föräldrar.");
          if (!res.ok) throw apiError(502, "Frågan kunde inte skickas.");
          return { sent: true };
        },
      }),
    ),
  },
});
