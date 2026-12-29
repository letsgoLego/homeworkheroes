import { useCallback, useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import {
  createRecurringPackItem,
  deleteRecurringPackItem,
  listRecurringPackItems,
  type ListRecurringPackItemsOutput,
} from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { WEEKDAYS, weekdayNames } from "@/lib/weekdays";

type Item = ListRecurringPackItemsOutput["items"][number];

/** Things to pack on the same weekdays every week, such as gym clothes. */
export default function PackItemsScreen() {
  const insets = useSafeAreaInsets();
  const { childrenList, selectedChildId, isSignedIn, refresh } = useAppStore();
  const [items, setItems] = useState<Item[] | null>(isSignedIn ? null : []);
  const [failed, setFailed] = useState(false);
  const [childId, setChildId] = useState(selectedChildId ?? childrenList[0]?.id ?? "");
  const [name, setName] = useState("");
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!isSignedIn) return;
    setFailed(false);
    listRecurringPackItems()
      .then((r) => setItems(r.items))
      .catch(() => setFailed(true));
  }, [isSignedIn]);
  useEffect(load, [load]);

  const handleAdd = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setFormError("Skriv vad som ska packas.");
    if (weekdays.length === 0) return setFormError("Välj minst en veckodag.");
    setFormError(null);
    setSaving(true);
    try {
      const created = isSignedIn
        ? await createRecurringPackItem({ childId, itemName: trimmed, weekdays })
        : { id: `local-${Date.now()}`, childId, itemName: trimmed, weekdays };
      setItems((prev) => [...(prev ?? []), created]);
      setName("");
      setWeekdays([]);
      success();
      if (isSignedIn) void refresh();
    } catch {
      setFormError("Kunde inte spara packsaken just nu.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string) => {
    const before = items;
    setItems((prev) => (prev ?? []).filter((i) => i.id !== id));
    try {
      if (isSignedIn) {
        await deleteRecurringPackItem({ id });
        void refresh();
      }
    } catch {
      setItems(before);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={items ?? []}
        keyExtractor={(i) => i.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-item pb-inset">
            {childrenList.length > 1 ? (
              <View className="flex-row flex-wrap gap-stack">
                {childrenList.map((ch) => (
                  <Chip key={ch.id} label={ch.name} active={ch.id === childId} onPress={() => setChildId(ch.id)} wide />
                ))}
              </View>
            ) : null}
            <Input placeholder="T.ex. Gympakläder" value={name} onChangeText={setName} maxLength={80} />
            <View className="flex-row flex-wrap gap-stack">
              {WEEKDAYS.map((d) => (
                <Chip
                  key={d.value}
                  label={d.label}
                  active={weekdays.includes(d.value)}
                  onPress={() => {
                    tick();
                    setWeekdays((prev) => (prev.includes(d.value) ? prev.filter((x) => x !== d.value) : [...prev, d.value]));
                  }}
                />
              ))}
            </View>
            {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
            <Button disabled={saving} onPress={() => void handleAdd()} className="min-h-[52px]">
              {saving ? "Sparar..." : "Lägg till packsak"}
            </Button>
            {failed ? (
              <View className="gap-stack pt-stack">
                <Text className="text-sm text-destructive">Kunde inte hämta packsakerna.</Text>
                <Button variant="tinted" onPress={load}>
                  Försök igen
                </Button>
              </View>
            ) : null}
            {items === null && !failed ? (
              <View className="gap-stack pt-stack">
                <View className="h-14 rounded-card bg-muted" />
                <View className="h-14 rounded-card bg-muted" />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          items !== null && !failed ? (
            <Text className="text-sm text-muted-foreground">
              Här visas saker som ska med samma dagar varje vecka. De dyker upp i packlistan de dagarna.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
            <View className="flex-1">
              <Text className="text-base font-semibold text-foreground">{item.itemName}</Text>
              <Text className="text-sm text-muted-foreground">
                {childrenList.find((ch) => ch.id === item.childId)?.name ?? "Barn"} · {weekdayNames(item.weekdays)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ta bort ${item.itemName}`}
              onPress={() => void handleRemove(item.id)}
              className="min-h-[44px] min-w-[44px] items-center justify-center px-2"
            >
              <Text className="text-sm text-muted-foreground">Ta bort</Text>
            </Pressable>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
