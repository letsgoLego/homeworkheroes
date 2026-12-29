import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DateField } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { planInboxHomework } from "@/lib/api.gen";
import { AFTER_SHEET, celebrate } from "@/lib/celebrate";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";
import { fromIso, shortDay, toIso } from "@/lib/weekdays";

/** Spread the parts of an inbox homework over the days up to its date. */
export default function InboxPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { inbox, refresh } = useAppStore();
  const item = inbox.find((i) => i.id === id);
  const parts = useMemo(() => (item ? (item.items.length > 0 ? item.items : [item.title]) : []), [item]);

  // A first suggestion: the parts evenly from today up to the day before the homework's date.
  const suggested = useMemo(() => {
    if (!item) return [];
    const today = isoDate(0);
    const last = item.dueDate > today ? toIso(new Date(fromIso(item.dueDate).getTime() - 86400000)) : today;
    const span = Math.max(0, Math.round((fromIso(last).getTime() - fromIso(today).getTime()) / 86400000));
    return parts.map((_, i) => isoDate(parts.length === 1 ? 0 : Math.round((span * i) / (parts.length - 1))));
  }, [item, parts]);
  const [dates, setDates] = useState<string[] | null>(null);
  const chosen = dates ?? suggested;
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background p-group">
        <Text className="text-base font-semibold text-foreground">Läxan är redan planerad</Text>
        <Button variant="tinted" onPress={() => router.back()}>
          Tillbaka
        </Button>
      </View>
    );
  }

  const handleSave = async () => {
    if (chosen.some((d) => d > item.dueDate)) return setFormError(`Välj dagar senast ${shortDay(item.dueDate)}.`);
    setFormError(null);
    setSaving(true);
    try {
      await planInboxHomework({ id: item.id, assignments: parts.map((title, i) => ({ title, date: chosen[i] ?? isoDate(0) })) });
      celebrate("big", AFTER_SHEET);
      toast.show({ message: "Planerat!" });
      await refresh();
      router.dismissTo("/");
    } catch {
      setFormError("Kunde inte spara planeringen just nu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
    >
      <View className="gap-inline">
        <Text className="text-2xl font-bold text-foreground">{item.title}</Text>
        <Text className="text-sm text-muted-foreground">Klar senast {shortDay(item.dueDate)}</Text>
        {item.description ? <Text className="pt-stack text-base text-foreground">{item.description}</Text> : null}
      </View>

      <View className="gap-stack">
        <Text className="text-xs font-semibold uppercase text-muted-foreground">När vill du göra vad?</Text>
        {parts.map((title, i) => (
          <View key={`${title}-${i}`} className="rounded-card bg-card px-inset py-stack">
            <DateField
              label={title}
              value={fromIso(chosen[i] ?? isoDate(0))}
              onChange={(d) => setDates(chosen.map((old, idx) => (idx === i ? toIso(d) : old)))}
            />
          </View>
        ))}
      </View>

      {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
      <Button disabled={saving} onPress={() => void handleSave()} className="min-h-[52px]">
        {saving ? "Sparar..." : "Spara planeringen"}
      </Button>
    </ScrollView>
  );
}
