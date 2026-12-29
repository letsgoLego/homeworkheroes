import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SymbolView } from "expo-symbols";

import { Chip } from "@/components/app/Chip";
import { PremiumNudge } from "@/components/app/PremiumNudge";
import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, sendHomeworkToChild } from "@/lib/api.gen";
import { HOMEWORK_TYPE_OPTIONS, SUBJECT_OPTIONS, type HomeworkType, type SubjectKey } from "@/lib/homework-labels";
import { AFTER_SHEET, celebrate } from "@/lib/celebrate";
import { atFreeLimit } from "@/lib/premium";
import { isoDate, useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { WEEKDAYS } from "@/lib/weekdays";

export default function AddHomeworkScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { childrenList, addHomework, isSignedIn, isPremium, homeworks, inbox, role, refresh } = useAppStore();
  // A parent can send the homework to the child's inbox, where the child picks the days.
  const canSend = isSignedIn && role !== "child";
  const [sendToChild, setSendToChild] = useState(false);
  const [partsText, setPartsText] = useState("");
  const [childId, setChildId] = useState(childrenList[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<SubjectKey>("math");
  const [homeworkType, setHomeworkType] = useState<HomeworkType>("inlamning");
  const [dueOffset, setDueOffset] = useState(2);
  // A recurring homework, such as a reading log: sessions on chosen weekdays for some weeks.
  const [recurring, setRecurring] = useState(false);
  const [recDays, setRecDays] = useState<number[]>([]);
  const [recWeeks, setRecWeeks] = useState(4);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // The server said the free plan is full; the nudge also shows as soon as the app can tell.
  const [limitHit, setLimitHit] = useState(false);
  const showNudge = limitHit || (isSignedIn && atFreeLimit({ isPremium, childId, homeworks, inbox }));

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError("Skriv vad läxan eller provet handlar om.");
      return;
    }
    if (!childId) {
      setFormError("Välj vilket barn läxan gäller.");
      return;
    }
    if (recurring && recDays.length === 0) {
      setFormError("Välj minst en veckodag för den återkommande läxan.");
      return;
    }
    setFormError(null);
    setLimitHit(false);
    setSaving(true);
    try {
      const dueDate = isoDate(recurring ? recWeeks * 7 : dueOffset);
      if (canSend && sendToChild && !recurring) {
        const items = partsText
          .split(/[\n,]/)
          .map((p) => p.trim())
          .filter(Boolean);
        await sendHomeworkToChild({ childId, title: trimmed, subject, homeworkType, dueDate, ...(items.length > 0 ? { items } : {}) });
        await refresh();
        celebrate("task", AFTER_SHEET);
        toast.show({ message: "Skickat till barnet att planera" });
        router.back();
        return;
      }
      const studyDates = homeworkType === "forhor" && dueOffset >= 3 ? [isoDate(0), isoDate(1), isoDate(dueOffset - 1)] : [isoDate(0)];
      await addHomework({
        childId,
        title: trimmed,
        subject,
        homeworkType,
        dueDate,
        studyDates,
        ...(recurring ? { recurrence: { weekdays: recDays, weeks: recWeeks, startDate: isoDate(0) } } : {}),
      });
      celebrate("task", AFTER_SHEET);
      toast.show({ message: "Läxan sparades" });
      router.back();
    } catch (e) {
      if (e instanceof ApiError && e.status === 402) setLimitHit(true);
      else setFormError("Kunde inte spara läxan just nu.");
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ta hjälp av Pluggcoachen"
          onPress={() => router.replace({ pathname: "/coach", params: { childId } })}
          className="min-h-[64px] flex-row items-center gap-item rounded-card bg-primary/15 px-inset py-item active:bg-primary/20"
        >
          <SymbolView {...symbolProps("sparkles")} size={26} tintColor={c.primary} />
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">Ta hjälp av Pluggcoachen</Text>
            <Text className="text-sm text-muted-foreground">Beskriv läxan med egna ord, så fyller coachen i och planerar passen.</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
        </Pressable>

        {childrenList.length > 0 ? (
          <View className="gap-stack">
            <Text className="text-xs font-semibold uppercase text-muted-foreground">Barn</Text>
            <View className="flex-row flex-wrap gap-stack">
              {childrenList.map((ch) => {
                const active = ch.id === childId;
                return (
                  <Pressable
                    key={ch.id}
                    accessibilityRole="button"
                    onPress={() => setChildId(ch.id)}
                    className={`min-h-[44px] items-center justify-center rounded-full px-4 ${
                      active ? "bg-primary" : "bg-secondary"
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                      {ch.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Typ</Text>
          <View className="flex-row gap-stack">
            {HOMEWORK_TYPE_OPTIONS.map((t) => {
              const active = homeworkType === t.key;
              return (
                <Pressable
                  key={t.key}
                  accessibilityRole="button"
                  onPress={() => setHomeworkType(t.key)}
                  className={`min-h-[44px] flex-1 items-center justify-center rounded-control ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Vad ska tränas på?</Text>
          <Input
            placeholder="T.ex. Engelska glosor kapitel 5"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Ämne</Text>
          <View className="flex-row flex-wrap gap-stack">
            {SUBJECT_OPTIONS.map((s) => {
              const active = subject === s.key;
              return (
                <Pressable
                  key={s.key}
                  accessibilityRole="button"
                  onPress={() => setSubject(s.key)}
                  className={`min-h-[44px] items-center justify-center rounded-full px-4 ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-stack rounded-card bg-card px-inset py-stack">
          <Toggle label="Återkommer varje vecka" detail="T.ex. läsläxa" value={recurring} onChange={setRecurring} />
          {recurring ? (
            <View className="gap-stack pb-stack">
              <View className="flex-row flex-wrap gap-stack">
                {WEEKDAYS.map((d) => (
                  <Chip
                    key={d.value}
                    label={d.label}
                    active={recDays.includes(d.value)}
                    onPress={() => setRecDays((prev) => (prev.includes(d.value) ? prev.filter((x) => x !== d.value) : [...prev, d.value]))}
                  />
                ))}
              </View>
              <View className="flex-row flex-wrap gap-stack">
                {[2, 4, 8, 12].map((w) => (
                  <Chip key={w} label={`${w} veckor`} active={recWeeks === w} onPress={() => setRecWeeks(w)} wide />
                ))}
              </View>
            </View>
          ) : null}
        </View>

        {recurring ? null : (
        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Klar om</Text>
          <View className="flex-row gap-stack">
            {[
              { days: 1, label: "I morgon" },
              { days: 2, label: "Om 2 dagar" },
              { days: 4, label: "Om 4 dagar" },
              { days: 7, label: "Om 1 vecka" },
            ].map((opt) => {
              const active = dueOffset === opt.days;
              return (
                <Pressable
                  key={opt.days}
                  accessibilityRole="button"
                  onPress={() => setDueOffset(opt.days)}
                  className={`min-h-[44px] flex-1 items-center justify-center rounded-control px-2 ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-xs font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        )}

        {canSend && !recurring ? (
          <View className="gap-stack rounded-card bg-card px-inset py-stack">
            <Toggle
              label="Låt barnet planera dagarna"
              detail="Läxan hamnar i barnets inkorg"
              value={sendToChild}
              onChange={setSendToChild}
            />
            {sendToChild ? (
              <View className="pb-stack">
                <Input
                  accessibilityLabel="Delmoment"
                  placeholder="Delmoment, ett per rad (valfritt)"
                  value={partsText}
                  onChangeText={setPartsText}
                  multiline
                  maxLength={600}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {showNudge ? <PremiumNudge childName={childrenList.find((ch) => ch.id === childId)?.name} /> : null}
        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}

        <Button disabled={saving} onPress={() => void handleSave()} className="mt-stack min-h-[52px]">
          {saving ? "Sparar..." : canSend && sendToChild && !recurring ? "Skicka till barnet" : "Spara läxa"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}