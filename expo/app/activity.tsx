import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { getActivity, updateActivity } from "@/lib/api.gen";
import { AFTER_SHEET, celebrate } from "@/lib/celebrate";
import { success, tick } from "@/lib/haptics";
import { isoDate, useAppStore } from "@/lib/store";
import { WEEKDAYS } from "@/lib/weekdays";

// The same choices the web app offers; the emoji is stored with the activity.
const EMOJIS = ["⚽", "🏀", "🏊", "🎸", "🎹", "💃", "🤸", "🐴", "🎨", "📅"];
const ONCE_DAYS = [
  { days: 0, label: "Idag" },
  { days: 1, label: "I morgon" },
  { days: 2, label: "Om 2 dagar" },
  { days: 7, label: "Om 1 vecka" },
];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const cleanTime = (t: string) => t.trim().replace(".", ":");

/** Add an activity, or change one when opened with its id. */
export default function ActivityScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, selectedChildId, isSignedIn, activities, addActivity, refresh } = useAppStore();
  const editing = Boolean(id);
  const local = activities.find((a) => a.id === id);

  const [childId, setChildId] = useState(selectedChildId ?? childrenList[0]?.id ?? "");
  const [title, setTitle] = useState(local?.title ?? "");
  const [emoji, setEmoji] = useState(local?.emoji ?? "⚽");
  const [recurring, setRecurring] = useState(local ? !local.specificDate : true);
  const [weekdays, setWeekdays] = useState<number[]>(local?.weekdays ?? []);
  const [onceOffset, setOnceOffset] = useState(0);
  const [startTime, setStartTime] = useState(local?.startTime?.slice(0, 5) ?? "");
  const [endTime, setEndTime] = useState(local?.endTime?.slice(0, 5) ?? "");
  const [packText, setPackText] = useState((local?.packItems ?? []).join(", "));
  const [skippedToday, setSkippedToday] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // The full series (skipped days) is only on the server.
  useEffect(() => {
    if (!id || !isSignedIn) return;
    let alive = true;
    getActivity({ id })
      .then((a) => {
        if (!alive) return;
        setSkippedToday(a.skippedDates.includes(isoDate(0)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id, isSignedIn]);

  const toggleWeekday = (value: number) => {
    tick();
    setWeekdays((prev) => (prev.includes(value) ? prev.filter((d) => d !== value) : [...prev, value]));
  };

  const handleSave = async () => {
    const trimmed = title.trim();
    const start = cleanTime(startTime);
    const end = cleanTime(endTime);
    const packItems = packText
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (!trimmed) return setFormError("Skriv vad aktiviteten heter.");
    if (!editing && !childId) return setFormError("Välj vilket barn aktiviteten gäller.");
    if (recurring && weekdays.length === 0) return setFormError("Välj minst en veckodag.");
    if ((start && !TIME.test(start)) || (end && !TIME.test(end))) return setFormError("Skriv tiden som 17:00.");
    setFormError(null);
    setSaving(true);
    try {
      if (editing && id) {
        if (isSignedIn) {
          await updateActivity({
            id,
            title: trimmed,
            emoji,
            startTime: start || null,
            endTime: end || null,
            packItems,
            ...(recurring ? { weekdays } : {}),
          });
          await refresh();
        }
        toast.show({ message: "Aktiviteten ändrades" });
        success();
      } else {
        await addActivity({
          childId,
          title: trimmed,
          emoji,
          weekdays: recurring ? weekdays : [],
          ...(recurring ? {} : { specificDate: isoDate(onceOffset) }),
          ...(start ? { startTime: start } : {}),
          ...(end ? { endTime: end } : {}),
          ...(packItems.length > 0 ? { packItems } : {}),
        });
        toast.show({ message: "Aktiviteten sparades" });
        celebrate("task", AFTER_SHEET);
      }
      router.back();
    } catch {
      setFormError("Kunde inte spara aktiviteten just nu.");
    } finally {
      setSaving(false);
    }
  };

  const handleSkipToday = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const today = isoDate(0);
      if (isSignedIn) {
        await updateActivity(skippedToday ? { id, unskipDate: today } : { id, skipDate: today });
        await refresh();
      }
      toast.show({ message: skippedToday ? "Aktiviteten är tillbaka idag" : "Aktiviteten hoppas över idag" });
      router.back();
    } catch {
      setFormError("Kunde inte ändra dagens aktivitet just nu.");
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
        {!editing && childrenList.length > 0 ? (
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

        {!editing || recurring ? (
          <View className="gap-stack">
            <Text className="text-xs font-semibold uppercase text-muted-foreground">När</Text>
            {!editing ? (
              <View className="flex-row gap-stack">
                <View className="flex-1">
                  <Chip
                    label="Varje vecka"
                    active={recurring}
                    onPress={() => {
                      setRecurring(true);
                      setFormError(null);
                    }}
                  />
                </View>
                <View className="flex-1">
                  <Chip
                    label="En gång"
                    active={!recurring}
                    onPress={() => {
                      setRecurring(false);
                      setFormError(null);
                    }}
                  />
                </View>
              </View>
            ) : null}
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
        ) : null}

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Tid (valfritt)</Text>
          <View className="flex-row items-center gap-stack">
            <View className="flex-1">
              <Input
                placeholder="17:00"
                accessibilityLabel="Starttid"
                value={startTime}
                onChangeText={setStartTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
            <Text className="text-base text-muted-foreground">–</Text>
            <View className="flex-1">
              <Input
                placeholder="18:30"
                accessibilityLabel="Sluttid"
                value={endTime}
                onChangeText={setEndTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Ta med (valfritt)</Text>
          <Input placeholder="Benskydd, vattenflaska" value={packText} onChangeText={setPackText} maxLength={300} />
        </View>

        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}

        <Button disabled={saving} onPress={() => void handleSave()} className="mt-stack min-h-[52px]">
          {saving ? "Sparar..." : editing ? "Spara ändringar" : "Spara aktivitet"}
        </Button>
        {editing && recurring ? (
          <Button variant="tinted" disabled={saving} onPress={() => void handleSkipToday()} className="min-h-[48px]">
            {skippedToday ? "Ta tillbaka dagens tillfälle" : "Hoppa över idag"}
          </Button>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
