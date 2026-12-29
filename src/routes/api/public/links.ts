import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      // Web addresses the phone needs before anyone is signed in, such as where a password reset lands.
      apiGet({
        name: "getAppLinks",
        public: true,
        output: z.object({ siteUrl: z.string(), resetPasswordUrl: z.string(), privacyUrl: z.string(), termsUrl: z.string() }),
        handler: async ({ request }) => {
          const siteUrl = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(/\/+$/, "");
          return {
            siteUrl,
            resetPasswordUrl: `${siteUrl}/reset-password`,
            privacyUrl: `${siteUrl}/privacy`,
            termsUrl: `${siteUrl}/terms`,
          };
        },
      }),
    ),
  },
});
