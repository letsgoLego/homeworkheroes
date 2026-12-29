import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPatch, withoutUndefined } from "@/lib/api-route";
import { IsoDay, Weekdays } from "@/lib/api-schemas/mobile";

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const COLUMNS = "id, child_id, title, emoji, start_time, end_time, weekdays, specific_date, pack_items, end_date, excluded_dates";
const ActivityDetail = z.object({
  id: z.uuid(),
  childId: z.uuid(),
  title: z.string(),
  emoji: z.string().nullable(),
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  weekdays: z.array(z.number()),
  specificDate: z.string().nullable(),
  packItems: z.array(z.string()),
  endDate: z.string().nullable(),
  skippedDates: z.array(z.string()),
});
const toDetail = (a: {
  id: string;
  child_id: string;
  title: string;
  emoji: string | null;
  start_time: string | null;
  end_time: string | null;
  weekdays: number[] | null;
  specific_date: string | null;
  pack_items: string[] | null;
  end_date: string | null;
  excluded_dates: string[] | null;
}) => ({
  id: a.id,
  childId: a.child_id,
  title: a.title,
  emoji: a.emoji,
  startTime: a.start_time ? a.start_time.slice(0, 5) : null,
  endTime: a.end_time ? a.end_time.slice(0, 5) : null,
  weekdays: a.weekdays ?? [],
  specificDate: a.specific_date,
  packItems: a.pack_items ?? [],
  endDate: a.end_date,
  skippedDates: a.excluded_dates ?? [],
});

export const Route = createFileRoute("/api/public/activities/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getActivity",
        input: z.object({ id: z.uuid() }),
        output: ActivityDetail,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.from("activities").select(COLUMNS).eq("id", input.id).maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Aktiviteten hittades inte.");
          return toDetail(data);
        },
      }),
      apiPatch({
        name: "updateActivity",
        input: z.object({
          id: z.uuid(),
          title: z.string().trim().min(1).max(80).optional(),
          emoji: z.string().trim().max(8).optional(),
          weekdays: Weekdays.optional(),
          specificDate: IsoDay.nullable().optional(),
          startTime: Time.nullable().optional(),
          endTime: Time.nullable().optional(),
          /** Last day of a weekly series. */
          endDate: IsoDay.nullable().optional(),
          packItems: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
          /** Skip, or bring back, one day of a weekly series. */
          skipDate: IsoDay.optional(),
          unskipDate: IsoDay.optional(),
        }),
        output: ActivityDetail,
        handler: async ({ input, supabase }) => {
          const { data: current, error: curErr } = await supabase
            .from("activities")
            .select("excluded_dates")
            .eq("id", input.id)
            .maybeSingle();
          if (curErr) throw curErr;
          if (!current) throw apiError(404, "Aktiviteten hittades inte.");
          let excluded: string[] | undefined;
          if (input.skipDate || input.unskipDate) {
            const set = new Set(current.excluded_dates ?? []);
            if (input.skipDate) set.add(input.skipDate);
            if (input.unskipDate) set.delete(input.unskipDate);
            excluded = [...set].sort();
          }
          const { data, error } = await supabase
            .from("activities")
            .update(
              withoutUndefined({
                title: input.title,
                emoji: input.emoji,
                weekdays: input.weekdays ? [...new Set(input.weekdays)].sort() : undefined,
                specific_date: input.specificDate,
                start_time: input.startTime,
                end_time: input.endTime,
                end_date: input.endDate,
                pack_items: input.packItems,
                excluded_dates: excluded,
              }),
            )
            .eq("id", input.id)
            .select(COLUMNS)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Aktiviteten hittades inte.");
          return toDetail(data);
        },
      }),
      apiDelete({
        name: "deleteActivity",
        input: z.object({ id: z.uuid() }),
        output: z.object({ deleted: z.boolean() }),
        handler: async ({ input, supabase }) => {
          // Only parents may remove an activity; the access rules filter a child's delete to no rows.
          const { data, error } = await supabase.from("activities").delete().eq("id", input.id).select("id");
          if (error) throw error;
          if (!data || data.length === 0) throw apiError(403, "Bara en förälder kan ta bort aktiviteten.");
          return { deleted: true };
        },
      }),
    ),
  },
});
