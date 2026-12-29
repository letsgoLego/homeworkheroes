import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { changeHoliday, getHoliday, setHolidayMode, UNKNOWN_ENUM_VALUE, type GetHolidayOutput } from "@/lib/api.gen";
import { celebrate } from "@/lib/celebrate";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";

type Goal = GetHolidayOutput["goals"][number];
type GoalType = Exclude<Goal["type"], typeof UNKNOWN_ENUM_VALUE>;

const GOAL_TYPES: { key: GoalType; label: string; unit: string; step: number }[] = [
  { key: "minutes_per_day", label: "Minuter per dag", unit: "min", step: 5 },
  { key: "count_per_day", label: "Antal per dag", unit: "st", step: 1 },
  { key: "checkbox_per_day", label: "Bocka av varje dag", unit: "", step: 1 },
  { key: "total_for_holiday", label: "Totalt under lovet", unit: "st", step: 1 },
];
const EMOJIS = ["📖", "🏃", "🎹", "🧮", "🛏️", "🥦", "✍️", "⚽"];
const typeInfo = (type: Goal["type"]) => GOAL_TYPES.find((t) => t.key === type) ?? GOAL_TYPES[1]!;

/** Lov-läge: up to three goals for the holiday, filled in every day. */
export default function HolidayScreen() {
  const params = useLocalSearchParams<{ childId?: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, selectedChildId, isSignedIn } = useAppStore();
  const [childId, setChildId] = useState(params.childId ?? selectedChildId ?? childrenList[0]?.id ?? "");
  const [data, setData] = useState<GetHolidayOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📖");
  const [type, setType] = useState<GoalType>("minutes_per_day");
  const [target, setTarget] = useState(20);
  const [formError, setFormError] = useState<string | null>(null);
  const today = isoDate(0);

  useEffect(() => {
    if (!childId && childrenList[0]) setChildId(childrenList[0].id);
  }, [childId, childrenList]);

  const load = useCallback(() => {
    if (!isSignedIn || !childId) return;
    setFailed(false);
    setData(null);
    getHoliday({ childId, today: isoDate(0) })
      .then(setData)
      .catch(() => setFailed(true));
  }, [childId, isSignedIn]);
  useEffect(load, [load]);

  const run = async (work: () => Promise<GetHolidayOutput>, fallback: string) => {
    setBusy(true);
    try {
      const wasPerfect = data?.perfectToday ?? false;
      const next = await work();
      setData(next);
      if (next.perfectToday && !wasPerfect) {
        celebrate("big");
        toast.show({ message: "Perfekt lovdag! Alla mål klara 🎉" });
      }
      return true;
    } catch {
      toast.show({ message: fallback });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const setValue = (goal: Goal, value: number) => {
    tick();
    // Show the new value at once; the server's answer brings streaks and XP.
    setData((prev) => (prev ? { ...prev, goals: prev.goals.map((g) => (g.id === goal.id ? { ...g, today: value } : g)) } : prev));
    void run(
      () => changeHoliday({ childId, today, setEntry: { goalId: goal.id, date: today, value: Math.max(0, value) } }),
      "Kunde inte spara just nu",
    );
  };

  const addGoal = async () => {
    const trimmed = name.trim();
    if (!trimmed) return setFormError("Ge målet ett namn.");
    setFormError(null);
    const ok = await run(
      () =>
        changeHoliday({
          childId,
          today,
          addGoal: {
            name: trimmed,
            emoji,
            type,
            ...(type === "minutes_per_day" || type === "count_per_day" ? { dailyTarget: target } : {}),
            ...(type === "total_for_holiday" ? { totalTarget: target } : {}),
          },
        }),
      "Kunde inte lägga till målet",
    );
    if (ok) setName("");
  };

  if (!isSignedIn) {
    return (
      <View className="flex-1 justify-center gap-item bg-background p-group">
        <Text className="text-center text-base font-semibold text-foreground">Logga in för att använda Lov-läget</Text>
        <Text className="text-center text-sm text-muted-foreground">
          Välj upp till tre saker att göra på lovet och fyll i varje dag.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        {childrenList.length > 1 ? (
          <View className="flex-row flex-wrap gap-stack">
            {childrenList.map((ch) => (
              <Chip key={ch.id} label={ch.name} active={ch.id === childId} onPress={() => setChildId(ch.id)} wide />
            ))}
          </View>
        ) : null}

        {failed ? (
          <View className="gap-stack rounded-card bg-card p-inset">
            <Text className="text-sm text-destructive">Kunde inte hämta Lov-läget.</Text>
            <Button variant="tinted" onPress={load}>
              Försök igen
            </Button>
          </View>
        ) : null}
        {!data && !failed ? (
          <View className="gap-stack">
            <View className="h-24 rounded-card bg-muted" />
            <View className="h-32 rounded-card bg-muted" />
          </View>
        ) : null}

        {data ? (
          <>
            <View className="gap-stack rounded-card bg-card p-inset">
              <Text className="text-lg font-bold text-foreground">{data.title}</Text>
              <Text className="text-sm text-muted-foreground">
                Lov-nivå {data.level} · {data.perfectDays.length} perfekta dagar
              </Text>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel="Lov-poäng till nästa nivå"
                accessibilityValue={{ min: 0, max: data.xpToNext, now: data.xpInLevel }}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <View
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${Math.min(100, (data.xpInLevel / data.xpToNext) * 100)}%` }}
                />
              </View>
              <Text className="text-xs text-muted-foreground">
                {data.xpInLevel} av {data.xpToNext} Lov-poäng till nästa nivå
              </Text>
            </View>

            {!data.active ? (
              <View className="gap-stack rounded-card bg-card p-inset">
                <Text className="text-base font-semibold text-foreground">Lov-läget är av</Text>
                <Text className="text-sm text-muted-foreground">
                  Starta det när lovet börjar. De vanliga läxorna finns kvar och visas som vanligt i appen.
                </Text>
                <Button
                  disabled={busy}
                  onPress={() =>
                    void run(() => setHolidayMode({ childId, today, active: true }), "Kunde inte starta Lov-läget").then(
                      (ok) => ok && success(),
                    )
                  }
                >
                  Starta Lov-läge
                </Button>
              </View>
            ) : null}

            {data.goals.map((g) => {
              const info = typeInfo(g.type);
              const isTick = g.type === "checkbox_per_day";
              const goalText =
                g.type === "total_for_holiday"
                  ? `${g.total} av ${g.totalTarget ?? "?"} ${info.unit} totalt`
                  : isTick
                    ? g.today > 0
                      ? "Klart idag"
                      : "Inte gjort idag"
                    : `${g.today} av ${g.dailyTarget ?? 1} ${info.unit} idag`;
              return (
                <View key={g.id} className="gap-item rounded-card bg-card p-inset">
                  <View className="flex-row items-center gap-item">
                    <Text className="text-2xl">{g.emoji}</Text>
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-foreground">{g.name}</Text>
                      <Text className="text-sm text-muted-foreground">{goalText}</Text>
                    </View>
                    {g.streak > 1 ? <Text className="text-sm font-semibold text-primary">{g.streak} dagar i rad</Text> : null}
                  </View>

                  <View className="flex-row gap-inline">
                    {g.last7.map((d) => (
                      <View
                        key={d.date}
                        accessibilityLabel={`${d.date}: ${d.hit ? "klart" : "inte klart"}`}
                        className={`h-2 flex-1 rounded-full ${d.hit ? "bg-primary" : "bg-muted"}`}
                      />
                    ))}
                  </View>

                  {isTick ? (
                    <Button variant={g.today > 0 ? "tinted" : "default"} onPress={() => setValue(g, g.today > 0 ? 0 : 1)}>
                      {g.today > 0 ? "Ångra dagens bock" : "Bocka av idag"}
                    </Button>
                  ) : (
                    <View className="flex-row items-center gap-stack">
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Minska ${g.name}`}
                        onPress={() => setValue(g, g.today - info.step)}
                        disabled={g.today <= 0}
                        className={`min-h-[48px] flex-1 items-center justify-center rounded-control bg-secondary active:opacity-70 ${g.today <= 0 ? "opacity-40" : ""}`}
                      >
                        <Text className="text-base font-bold text-foreground">− {info.step}</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Öka ${g.name}`}
                        onPress={() => setValue(g, g.today + info.step)}
                        className="min-h-[48px] flex-1 items-center justify-center rounded-control bg-primary active:opacity-80"
                      >
                        <Text className="text-base font-bold text-primary-foreground">+ {info.step}</Text>
                      </Pressable>
                    </View>
                  )}

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Ta bort målet ${g.name}`}
                    disabled={busy}
                    onPress={() => void run(() => changeHoliday({ childId, today, removeGoalId: g.id }), "Kunde inte ta bort målet")}
                    className="min-h-[44px] justify-center self-start"
                  >
                    <Text className="text-sm text-muted-foreground">Ta bort målet</Text>
                  </Pressable>
                </View>
              );
            })}

            {data.goals.length < 3 ? (
              <View className="gap-item rounded-card bg-card p-inset">
                <Text className="text-base font-semibold text-foreground">
                  {data.goals.length === 0 ? "Välj en sak att göra på lovet" : "Lägg till ett mål till"}
                </Text>
                <Input placeholder="T.ex. Läsa bok" value={name} onChangeText={setName} maxLength={60} />
                <View className="flex-row flex-wrap gap-stack">
                  {EMOJIS.map((e) => (
                    <Chip key={e} label={e} active={emoji === e} onPress={() => setEmoji(e)} />
                  ))}
                </View>
                <View className="flex-row flex-wrap gap-stack">
                  {GOAL_TYPES.map((t) => (
                    <Chip key={t.key} label={t.label} active={type === t.key} onPress={() => setType(t.key)} wide />
                  ))}
                </View>
                {type !== "checkbox_per_day" ? (
                  <View className="flex-row items-center gap-stack">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Minska målet"
                      onPress={() => setTarget((v) => Math.max(1, v - typeInfo(type).step))}
                      className="min-h-[44px] min-w-[52px] items-center justify-center rounded-control bg-secondary active:opacity-70"
                    >
                      <Text className="text-base font-bold text-foreground">−</Text>
                    </Pressable>
                    <Text className="flex-1 text-center text-base font-semibold text-foreground">
                      {target} {typeInfo(type).unit}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Öka målet"
                      onPress={() => setTarget((v) => v + typeInfo(type).step)}
                      className="min-h-[44px] min-w-[52px] items-center justify-center rounded-control bg-secondary active:opacity-70"
                    >
                      <Text className="text-base font-bold text-foreground">+</Text>
                    </Pressable>
                  </View>
                ) : null}
                {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
                <Button disabled={busy} onPress={() => void addGoal()}>
                  Lägg till mål
                </Button>
              </View>
            ) : null}

            {data.active ? (
              <Button
                variant="tinted"
                disabled={busy}
                onPress={() => void run(() => setHolidayMode({ childId, today, active: false }), "Kunde inte avsluta Lov-läget")}
              >
                Avsluta lovet
              </Button>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
