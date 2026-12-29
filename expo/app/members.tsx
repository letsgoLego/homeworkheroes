import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import {
  ApiError,
  listFamilyMembers,
  removeFamilyMember,
  updateFamilyMember,
  type ListFamilyMembersOutput,
} from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";

type Member = ListFamilyMembersOutput["members"][number];

/** The accounts in the family: a parent can change a role, link a child profile, block or remove. */
export default function MembersScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, role } = useAppStore();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const canManage = role !== "child";

  const load = useCallback(() => {
    setFailed(false);
    listFamilyMembers()
      .then((r) => setMembers(r.members))
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const act = async (work: () => Promise<unknown>, done: string) => {
    try {
      await work();
      toast.show({ message: done });
      load();
    } catch (e) {
      toast.show({ message: e instanceof ApiError && (e.status === 403 || e.status === 409) ? e.message : "Kunde inte spara ändringen" });
    }
  };

  return (
    <FlatList
      className="flex-1 bg-background"
      data={members ?? []}
      keyExtractor={(m) => m.userId}
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 12 }}
      ListHeaderComponent={
        failed ? (
          <View className="gap-stack">
            <Text className="text-sm text-destructive">Kunde inte hämta kontona.</Text>
            <Button variant="tinted" onPress={load}>
              Försök igen
            </Button>
          </View>
        ) : members === null ? (
          <View className="gap-stack">
            <View className="h-16 rounded-card bg-muted" />
            <View className="h-16 rounded-card bg-muted" />
          </View>
        ) : undefined
      }
      renderItem={({ item: m }) => {
        const open = openId === m.userId;
        const roleText = m.role === "child" ? (m.childName ? `Barn · ${m.childName}` : "Barn · ingen barnprofil vald") : "Förälder";
        return (
          <View className="gap-stack rounded-card bg-card p-inset">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              disabled={!canManage || m.isMe}
              onPress={() => {
                setOpenId(open ? null : m.userId);
                setConfirmRemove(null);
              }}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-base font-semibold text-foreground">
                {m.email}
                {m.isMe ? " (du)" : ""}
              </Text>
              <Text className="text-sm text-muted-foreground">
                {roleText}
                {m.blocked ? " · Blockerad" : ""}
              </Text>
            </Pressable>
            {open ? (
              <View className="gap-stack">
                {m.usernameAccount ? null : (
                  <Button
                    variant="tinted"
                    onPress={() =>
                      void act(
                        () => updateFamilyMember({ userId: m.userId, role: m.role === "child" ? "parent" : "child" }),
                        m.role === "child" ? "Rollen är nu förälder" : "Rollen är nu barn – välj barnprofil",
                      )
                    }
                  >
                    {m.role === "child" ? "Gör till förälder" : "Gör till barn"}
                  </Button>
                )}
                {m.role === "child" && !m.usernameAccount ? (
                  <View className="flex-row flex-wrap gap-stack">
                    {childrenList.map((ch) => (
                      <Pressable
                        key={ch.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: m.childId === ch.id }}
                        onPress={() => void act(() => updateFamilyMember({ userId: m.userId, childId: ch.id }), `Kopplad till ${ch.name}`)}
                        className={`min-h-[44px] items-center justify-center rounded-full px-4 ${m.childId === ch.id ? "bg-primary" : "bg-secondary"}`}
                      >
                        <Text className={`text-sm font-semibold ${m.childId === ch.id ? "text-primary-foreground" : "text-foreground"}`}>
                          {ch.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
                <Button
                  variant="tinted"
                  onPress={() =>
                    void act(
                      () => updateFamilyMember({ userId: m.userId, blocked: !m.blocked }),
                      m.blocked ? "Kontot är upplåst" : "Kontot är blockerat",
                    )
                  }
                >
                  {m.blocked ? "Lås upp kontot" : "Blockera kontot"}
                </Button>
                {confirmRemove === m.userId ? (
                  <View className="flex-row gap-stack">
                    <Button variant="tinted" className="flex-1" onPress={() => setConfirmRemove(null)}>
                      Avbryt
                    </Button>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void act(() => removeFamilyMember({ userId: m.userId }), "Kontot togs bort från familjen")}
                      className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-destructive px-4"
                    >
                      <Text className="font-semibold text-destructive-foreground">Ta bort</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setConfirmRemove(m.userId)}
                    className="min-h-[44px] justify-center self-start"
                  >
                    <Text className="text-sm font-semibold text-destructive">Ta bort från familjen</Text>
                  </Pressable>
                )}
              </View>
            ) : null}
          </View>
        );
      }}
    />
  );
}
