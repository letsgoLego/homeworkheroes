import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { IsoDay } from "@/lib/api-schemas/mobile";
import { weatherIcon, weatherTip } from "@/lib/weather";

export const Route = createFileRoute("/api/public/weather")({
  server: {
    handlers: apiHandlers(
      // The forecast for a school day, with what to bring. Without a position it is Stockholm's, the web's fallback.
      apiGet({
        name: "getWeather",
        input: z.object({
          date: IsoDay,
          latitude: z.number().min(-90).max(90).optional(),
          longitude: z.number().min(-180).max(180).optional(),
        }),
        output: z.object({ temperature: z.number(), icon: z.string(), tip: z.string() }),
        handler: async ({ input }) => {
          const lat = input.latitude ?? 59.33;
          const lon = input.longitude ?? 18.07;
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_probability_max&timezone=auto&start_date=${input.date}&end_date=${input.date}`,
          );
          const body = (await res.json().catch(() => null)) as {
            daily?: {
              temperature_2m_max?: number[];
              temperature_2m_min?: number[];
              weathercode?: number[];
              precipitation_probability_max?: (number | null)[];
            };
          } | null;
          const max = body?.daily?.temperature_2m_max?.[0];
          const min = body?.daily?.temperature_2m_min?.[0];
          const code = body?.daily?.weathercode?.[0];
          if (!res.ok || typeof max !== "number" || typeof min !== "number" || typeof code !== "number") {
            throw apiError(502, "Vädret kunde inte hämtas.");
          }
          const temperature = Math.round((max + min) / 2);
          return {
            temperature,
            icon: weatherIcon(code),
            tip: weatherTip(temperature, code, body?.daily?.precipitation_probability_max?.[0] ?? 0),
          };
        },
      }),
    ),
  },
});
