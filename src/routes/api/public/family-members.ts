import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost, apiPut } from "@/lib/api-route";

type Db = Parameters<Parameters<typeof apiGet>[0]["handler"]>[0]["supabase"];

async function ownFamilyId(supabase: Db, userId: string): Promise<string> {
  const { data } = await supabase
    .from("user_roles")
    .select("family_id")
    .eq("user_id", userId)
    .eq("blocked", false)
    .not("family_id", "is", null)
    .order("created_at", { ascending: true })
    .limit(1);
  const familyId = data?.[0]?.family_id;
  if (!familyId) throw apiError(403, "Du tillhör ingen familj än.");
  return familyId;
}

export const Route = createFileRoute("/api/public/family-members")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listFamilyMembers",
        output: z.object({
          members: z.array(
            z.object({
              userId: z.uuid(),
              email: z.string(),
              role: z.enum(["parent", "child", "admin"]),
              blocked: z.boolean(),
              childId: z.uuid().nullable(),
              childName: z.string().nullable(),
              /** A child signing in with a username instead of an email. */
              usernameAccount: z.boolean(),
              isMe: z.boolean(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const familyId = await ownFamilyId(supabase, userId);
          const { data, error } = await supabase.rpc("get_family_members", { _family_id: familyId });
          if (error) throw error;
          return {
            members: (data ?? []).map((m) => ({
              userId: m.user_id,
              email: m.email.endsWith("@laxhjalpen.child") ? m.email.replace("@laxhjalpen.child", "") : m.email,
              role: m.role,
              blocked: m.blocked,
              childId: m.child_id ?? null,
              childName: m.child_name ?? null,
              usernameAccount: m.email.endsWith("@laxhjalpen.child"),
              isMe: m.user_id === userId,
            })),
          };
        },
      }),
      // Change another account in the family: its role, the child profile it is linked to, or block it.
      // The access rules decide who may: an update they filter out changes no rows.
      apiPut({
        name: "updateFamilyMember",
        input: z.object({
          userId: z.uuid(),
          role: z.enum(["parent", "child"]).optional(),
          blocked: z.boolean().optional(),
          childId: z.uuid().nullable().optional(),
        }),
        output: z.object({ updated: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          if (input.userId === userId) throw apiError(409, "Du kan inte ändra ditt eget konto här.");
          const familyId = await ownFamilyId(supabase, userId);
          const patch: { role?: "parent" | "child"; blocked?: boolean; child_id?: string | null } = {};
          if (input.role !== undefined) {
            patch.role = input.role;
            if (input.role === "parent") patch.child_id = null;
          }
          if (input.blocked !== undefined) patch.blocked = input.blocked;
          if (input.childId !== undefined) patch.child_id = input.childId;
          const { data, error } = await supabase
            .from("user_roles")
            .update(patch)
            .eq("user_id", input.userId)
            .eq("family_id", familyId)
            .select("id");
          if (error) throw error;
          if (!data?.length) throw apiError(403, "Bara en förälder kan ändra andra konton.");
          return { updated: true };
        },
      }),
      // Remove another account from the family.
      apiPost({
        name: "removeFamilyMember",
        input: z.object({ userId: z.uuid() }),
        output: z.object({ removed: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          if (input.userId === userId) throw apiError(409, "Du kan inte ta bort ditt eget konto här.");
          const familyId = await ownFamilyId(supabase, userId);
          const { data, error } = await supabase
            .from("user_roles")
            .delete()
            .eq("user_id", input.userId)
            .eq("family_id", familyId)
            .select("id");
          if (error) throw error;
          if (!data?.length) throw apiError(403, "Bara en förälder kan ta bort andra konton.");
          return { removed: true };
        },
      }),
    ),
  },
});
