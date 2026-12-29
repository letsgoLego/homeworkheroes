import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/child-login-links")({
  server: {
    handlers: apiHandlers(
      // A single-use link that signs the child in on their own device without a password.
      apiPost({
        name: "createChildLoginLink",
        input: z.object({ childId: z.uuid() }),
        output: z.object({ url: z.string(), childName: z.string() }),
        handler: async ({ input, request }) => {
          const { callEdgeFunction } = await import("@/lib/edge-forward.server");
          const res = await callEdgeFunction(request, "child-login-link", { action: "create", childId: input.childId });
          const token = res.data?.["token"];
          if (!res.ok || typeof token !== "string") {
            throw apiError(res.status === 403 ? 403 : 502, "Kunde inte skapa länken.");
          }
          const site = process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin;
          return {
            url: `${site.replace(/\/$/, "")}/koppla?t=${encodeURIComponent(token)}`,
            childName: typeof res.data?.["childName"] === "string" ? (res.data["childName"] as string) : "",
          };
        },
      }),
    ),
  },
});
