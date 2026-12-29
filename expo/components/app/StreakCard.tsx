import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { Text } from "@/components/ui/Text";
import { tempo, useReduceMotion } from "@/lib/motion";
import type { ProgressItem } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { toIso, WEEKDAYS } from "@/lib/weekdays";

/** The streak to show: today's finished day counts, and an unfinished today keeps yesterday's count in view. */
function streakOf(p: ProgressItem): { days: number; lit: boolean } {
  const lit = p.currentStreak > 0;
  return { days: lit ? p.currentStreak : (p.streakBeforeToday ?? 0), lit };
}

function Flame({ lit, size }: { lit: boolean; size: number }) {
  const c = useThemeColors();
  return (
    <View
      className={`items-center justify-center rounded-full ${lit ? "bg-accent" : "bg-muted"}`}
      style={{ width: size, height: size }}
    >
      <SymbolView
        {...symbolProps("flame")}
        size={size * 0.55}
        tintColor={lit ? c.accentForeground : c.mutedForeground}
      />
    </View>
  );
}

function LevelBar({ xp, xpToNext }: { xp: number; xpToNext: number }) {
  const reduce = useReduceMotion();
  const share = xpToNext > 0 ? Math.min(1, Math.max(0, xp / xpToNext)) : 0;
  const shown = useSharedValue(share);
  useEffect(() => {
    shown.value = reduce ? share : withSpring(share, { dampingRatio: 1, duration: tempo.screen });
  }, [reduce, share, shown]);
  // Never empty: a sliver shows where the bar starts.
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(4, shown.value * 100)}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Poäng till nästa nivå"
      accessibilityValue={{ min: 0, max: xpToNext, now: xp }}
      className="h-3 overflow-hidden rounded-full bg-muted"
    >
      <Animated.View style={fill}>
        <View className="h-3 rounded-full bg-primary" />
      </Animated.View>
    </View>
  );
}

function WeekRow({ p }: { p: ProgressItem }) {
  const c = useThemeColors();
  const today = toIso(new Date());
  const days = p.weekDays ?? [];
  if (days.length === 0) return null;
  const perfect = days.filter((d) => d.perfect).length;
  return (
    <View
      accessible
      accessibilityLabel={`Den här veckan: ${perfect} ${perfect === 1 ? "dag" : "dagar"} där allt blev klart`}
      className="flex-row justify-between"
      testID="week-row"
    >
      {days.map((d, i) => {
        const isToday = d.date === today;
        return (
          <View key={d.date} className="items-center gap-inline">
            <View
              testID={d.perfect ? "day-perfect" : isToday ? "day-today" : "day-open"}
              className={`h-8 w-8 items-center justify-center rounded-full ${
                d.perfect ? "bg-accent" : isToday ? "border-2 border-primary" : "bg-muted"
              }`}
            >
              {d.perfect ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.accentForeground} /> : null}
            </View>
            <Text className={`text-xs ${isToday ? "font-bold text-foreground" : "text-muted-foreground"}`}>
              {WEEKDAYS[i]?.label ?? ""}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/**
 * Streak, level and this week's days at the top of Idag. One child gets the full card;
 * several children get one compact line each, so a parent sees everyone at a glance.
 */
export function StreakCard({ items, onPress }: { items: ProgressItem[]; onPress: () => void }) {
  const today = toIso(new Date());
  const only = items.length === 1 ? items[0] : undefined;

  if (only) {
    const { days, lit } = streakOf(only);
    const hasToday = (only.weekDays ?? []).some((d) => d.date === today && d.planned > 0);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Min progress"
        onPress={onPress}
        className="gap-item rounded-card bg-card p-inset active:bg-secondary"
        testID="streak-card"
      >
        <View className="flex-row items-center gap-item">
          <Flame lit={lit} size={44} />
          <View className="flex-1">
            <View className="flex-row items-baseline gap-inline">
              <Text className="text-2xl font-extrabold text-foreground" style={{ fontVariant: ["tabular-nums"] }} testID="streak-days">
                {days}
              </Text>
              <Text className="text-sm font-semibold text-muted-foreground">{days === 1 ? "dag i rad" : "dagar i rad"}</Text>
            </View>
            {!lit && hasToday ? (
              <Text className="text-sm text-muted-foreground">
                {days > 0 ? "Klara dagens pass så växer sviten" : "Klara dagens pass så startar en svit"}
              </Text>
            ) : null}
          </View>
          <View className="items-end">
            <Text className="text-xs font-semibold text-muted-foreground">Nivå {only.level}</Text>
            <Text className="text-sm font-bold text-foreground">{only.title}</Text>
          </View>
        </View>
        <View className="gap-inline">
          <LevelBar xp={only.xp} xpToNext={only.xpToNext} />
          <Text className="text-xs text-muted-foreground">
            {Math.max(0, only.xpToNext - only.xp)} poäng till nivå {only.level + 1}
          </Text>
        </View>
        <WeekRow p={only} />
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Min progress"
      onPress={onPress}
      className="rounded-card bg-card px-inset py-stack active:bg-secondary"
      testID="streak-card"
    >
      {items.map((p) => {
        const { days, lit } = streakOf(p);
        return (
          <View key={p.childId} className="min-h-[44px] flex-row items-center gap-item">
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: p.color }} />
            <Text className="flex-1 text-base font-semibold text-foreground">{p.name}</Text>
            <View className="flex-row items-center gap-inline" accessible={false}>
              {(p.weekDays ?? []).map((d) => (
                <View
                  key={d.date}
                  className={`h-2.5 w-2.5 rounded-full ${d.perfect ? "bg-accent" : d.date === today ? "bg-primary" : "bg-muted"}`}
                />
              ))}
            </View>
            <View
              className="min-w-[52px] flex-row items-center justify-end gap-inline"
              accessible
              accessibilityLabel={`${days} ${days === 1 ? "dag" : "dagar"} i rad`}
            >
              <Flame lit={lit} size={24} />
              <Text className="text-base font-extrabold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {days}
              </Text>
            </View>
          </View>
        );
      })}
    </Pressable>
  );
}
