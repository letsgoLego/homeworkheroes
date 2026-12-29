import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { RecurringPackItemSchema, Weekdays } from "@/lib/api-schemas/mobile";

const toItem = (r: { id: string; child_id: string; item_name: string; weekdays: number[] | null }) => ({
  id: r.id,
  childId: r.child_id,
  itemName: r.item_name,
  weekdays: r.weekdays ?? [],
});

export const Route = createFileRoute("/api/public/pack-items")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRecurringPackItems",
        output: z.object({ items: z.array(RecurringPackItemSchema) }),
        handler: async ({ supabase }) => {
          const { data, error } = await supabase
            .from("recurring_pack_items")
            .select("id, child_id, item_name, weekdays")
            .order("created_at", { ascending: true })
            .order("id", { ascending: true });
          if (error) throw error;
          return { items: (data ?? []).map(toItem) };
        },
      }),
      apiPost({
        name: "createRecurringPackItem",
        input: z.object({ childId: z.uuid(), itemName: z.string().trim().min(1).max(80), weekdays: Weekdays.min(1) }),
        output: RecurringPackItemSchema,
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase
            .from("recurring_pack_items")
            .insert({ child_id: input.childId, item_name: input.itemName, weekdays: [...new Set(input.weekdays)].sort() })
            .select("id, child_id, item_name, weekdays")
            .single();
          if (error) throw error;
          return toItem(data);
        },
      }),
    ),
  },
});
