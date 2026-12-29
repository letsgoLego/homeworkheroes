import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { isoDate, useAppStore } from "@/lib/store";

// The same choices the web app offers; the emoji is stored with the activity.
const EMOJIS = ["⚽", "🏀", "🏊", "🎸", "🎹", "💃", "🤸", "🐴", "🎨", "📅"];
// Shown Monday first; stored 0 = Sunday … 6 = Saturday like the web app.
const WEEKDAYS = [
  { value: 1, label: "Mån" },
  { value: 2, label: "Tis" },
  { value: 3, label: "Ons" },
  { value: 4, label: "Tor" },
  { value: 5, label: "Fre" },
  { value: 6, label: "Lör" },
  { value: 0, label: "Sön" },
];
const ONCE_DAYS = [
  { days: 0, label: "Idag" },
  { days: 1, label: "I morgon" },
  { days: 2, label: "Om 2 dagar" },
  { days: 7, label: "Om 1 vecka" },
];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

function Chip({ label, active, onPress, wide }: { label: string; active: boolean; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full ${wide ? "px-4" : "px-3"} ${
        active ? "bg-primary" : "bg-secondary"
      }`}
    >
      <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>{label}</Text>
    </Pressable>
  );
}

export default function AddActivityScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, selectedChildId, addActivity } = useAppStore();
  const [childId, setChildId] = useState(selectedChildId ?? childrenList[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("⚽");
  const [recurring, setRecurring] = useState(true);
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [onceOffset, setOnceOffset] = useState(0);
  const [startTime, setStartTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleWeekday = (value: number) => {
    tick();
    setWeekdays((prev) => (prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]));
  };

  const handleSave = async () => {
    const trimmed = title.trim();
    const time = startTime.trim().replace(".", ":");
    if (!trimmed) return setFormError("Skriv vad aktiviteten heter.");
    if (!childId) return setFormError("Välj vilket barn aktiviteten gäller.");
    if (recurring && weekdays.length === 0) return setFormError("Välj minst en veckodag.");
    if (time && !TIME.test(time)) return setFormError("Skriv tiden som 17:00.");
    setFormError(null);
    setSaving(true);
    try {
      await addActivity({
        childId,
        title: trimmed,
        emoji,
        weekdays: recurring ? weekdays : [],
        ...(recurring ? {} : { specificDate: isoDate(onceOffset) }),
        ...(time ? { startTime: time } : {}),
      });
      success();
      toast.show({ message: "Aktiviteten sparades" });
      router.back();
    } catch {
      setFormError("Kunde inte spara aktiviteten just nu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        {childrenList.length > 0 ? (
          <View className="gap-stack">
            <Text className="text-xs font-semibold uppercase text-muted-foreground">Barn</Text>
            <View className="flex-row flex-wrap gap-stack">
              {childrenList.map((ch) => (
                <Chip key={ch.id} label={ch.name} active={ch.id === childId} onPress={() => setChildId(ch.id)} wide />
              ))}
            </View>
          </View>
        ) : null}

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Aktivitet</Text>
          <Input placeholder="T.ex. Fotbollsträning" value={title} onChangeText={setTitle} maxLength={80} />
          <View className="flex-row flex-wrap gap-stack">
            {EMOJIS.map((e) => (
              <Chip key={e} label={e} active={emoji === e} onPress={() => setEmoji(e)} />
            ))}
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">När</Text>
          <View className="flex-row gap-stack">
            <View className="flex-1">
              <Chip label="Varje vecka" active={recurring} onPress={() => { setRecurring(true); setFormError(null); }} />
            </View>
            <View className="flex-1">
              <Chip label="En gång" active={!recurring} onPress={() => { setRecurring(false); setFormError(null); }} />
            </View>
          </View>
          <View className="flex-row flex-wrap gap-stack">
            {recurring
              ? WEEKDAYS.map((d) => (
                  <Chip key={d.value} label={d.label} active={weekdays.includes(d.value)} onPress={() => toggleWeekday(d.value)} />
                ))
              : ONCE_DAYS.map((d) => (
                  <Chip key={d.days} label={d.label} active={onceOffset === d.days} onPress={() => setOnceOffset(d.days)} wide />
                ))}
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Starttid (valfritt)</Text>
          <Input
            placeholder="17:00"
            value={startTime}
            onChangeText={setStartTime}
            keyboardType="numbers-and-punctuation"
            maxLength={5}
          />
        </View>

        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}

        <Button disabled={saving} onPress={() => void handleSave()} className="mt-stack min-h-[52px]">
          {saving ? "Sparar..." : "Spara aktivitet"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
