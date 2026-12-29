import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/nudges")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getNudgesRemaining",
        input: z.object({ childId: z.uuid() }),
        /** How many more nudges this parent may send the child today. */
        output: z.object({ remaining: z.number() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("nudges_remaining_today", { _child_id: input.childId });
          if (error) throw error;
          return { remaining: typeof data === "number" ? data : 0 };
        },
      }),
      // The nudge itself (daily limit, quiet hours, the push) is the shared edge function's job:
      // the caller's own bearer is forwarded, so its own checks decide.
      apiPost({
        name: "sendNudge",
        input: z.object({
          childId: z.uuid(),
          tone: z.enum(["snall", "peppig", "bestamd", "custom"]),
          message: z.string().trim().min(1).max(200),
        }),
        output: z.object({ delivered: z.boolean() }),
        handler: async ({ input, request }) => {
          const url = process.env["SUPABASE_URL"];
          const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
          const authorization = request.headers.get("Authorization");
          if (!url || !key || !authorization) throw apiError(500, "Puffen kunde inte skickas.");
          const res = await fetch(`${url}/functions/v1/nudge-child`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: authorization, apikey: key },
            body: JSON.stringify({ child_id: input.childId, tone: input.tone, message: input.message }),
          });
          const body = (await res.json().catch(() => null)) as { delivered?: boolean; message?: string } | null;
          if (res.status === 429) throw apiError(429, body?.message ?? "Du har nått gränsen för puffar idag.");
          if (!res.ok) throw apiError(res.status === 403 ? 403 : 502, "Puffen kunde inte skickas.");
          return { delivered: Boolean(body?.delivered) };
        },
      }),
    ),
  },
});
