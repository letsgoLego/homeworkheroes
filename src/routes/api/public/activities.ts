import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { ActivitySchema } from "@/lib/api-schemas/mobile";

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const Route = createFileRoute("/api/public/activities")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createActivity",
        input: z
          .object({
            childId: z.uuid(),
            title: z.string().trim().min(1).max(80),
            emoji: z.string().trim().max(8).optional(),
            /** 0 = Sunday … 6 = Saturday, as the web app stores them. */
            weekdays: z.array(z.int().min(0).max(6)).max(7).default([]),
            specificDate: Day.optional(),
            startTime: Time.optional(),
            endTime: Time.optional(),
            packItems: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
          })
          .refine((v) => v.weekdays.length > 0 || Boolean(v.specificDate), {
            message: "Välj minst en veckodag eller ett datum.",
          }),
        output: ActivitySchema,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("activities")
            .insert({
              child_id: input.childId,
              title: input.title,
              emoji: input.emoji || "📅",
              weekdays: input.specificDate ? [] : [...new Set(input.weekdays)].sort(),
              specific_date: input.specificDate ?? null,
              start_time: input.startTime ?? null,
              end_time: input.endTime ?? null,
              pack_items: input.packItems ?? [],
            })
            .select("id, child_id, title, emoji, start_time, end_time, weekdays, specific_date, pack_items")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            childId: data.child_id,
            title: data.title,
            emoji: data.emoji,
            startTime: data.start_time ? data.start_time.slice(0, 5) : null,
            endTime: data.end_time ? data.end_time.slice(0, 5) : null,
            weekdays: data.weekdays ?? [],
            specificDate: data.specific_date,
            packItems: data.pack_items ?? [],
          };
        },
      }),
    ),
  },
});
