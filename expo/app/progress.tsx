import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getYearReview, type GetYearReviewOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";

/** "Min progress": level, streak and this week for each child, plus Lov-läge and the year review. */
export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const { isSignedIn, progress, selectedChildId } = useAppStore();
  const [review, setReview] = useState<GetYearReviewOutput | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;
    let alive = true;
    getYearReview({ today: isoDate(0) })
      .then((r) => {
        if (alive) setReview(r);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isSignedIn]);

  const shown = selectedChildId ? progress.filter((p) => p.childId === selectedChildId) : progress;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
    >
      {!isSignedIn ? (
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-base font-semibold text-foreground">Logga in för att se poäng och sviter</Text>
          <Text className="text-sm text-muted-foreground">
            Varje avbockat pluggpass ger poäng. Dagar där allt blir klart bygger en svit.
          </Text>
          <Button onPress={() => router.push("/login")}>Logga in</Button>
        </View>
      ) : null}

      {isSignedIn && progress.length === 0 ? (
        <View className="gap-stack">
          <View className="h-40 rounded-card bg-muted" />
          <View className="h-40 rounded-card bg-muted" />
        </View>
      ) : null}

      {review?.inSeason ? (
        <View className="gap-item rounded-card bg-primary p-inset">
          <Text className="text-lg font-bold text-primary-foreground">Årsåterblick {review.year} är här</Text>
          <View className="flex-row flex-wrap gap-stack">
            {review.parent ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push({ pathname: "/year-review", params: { edition: "parent" } })}
                className="min-h-[44px] items-center justify-center rounded-full bg-background px-4 active:opacity-80"
              >
                <Text className="text-sm font-bold text-foreground">Föräldrakollen</Text>
              </Pressable>
            ) : null}
            {review.students
              .filter((s) => !selectedChildId || s.childId === selectedChildId)
              .map((s) => (
                <Pressable
                  key={s.childId}
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: "/year-review", params: { edition: s.childId } })}
                  className="min-h-[44px] items-center justify-center rounded-full bg-background px-4 active:opacity-80"
                >
                  <Text className="text-sm font-bold text-foreground">{review.parent ? `${s.name}s år` : "Visa mitt år"}</Text>
                </Pressable>
              ))}
          </View>
        </View>
      ) : null}

      {shown.map((p) => (
        <View key={p.childId} className="gap-item rounded-card bg-card p-inset">
          {progress.length > 1 ? <Text className="text-sm font-semibold text-muted-foreground">{p.name}</Text> : null}
          <Text className="text-lg font-bold text-foreground">{p.message}</Text>
          <View className="gap-stack">
            <Text className="text-base font-semibold text-foreground">{p.title}</Text>
            <Text className="text-sm text-muted-foreground">
              Nivå {p.level} · {p.totalCompleted} uppgifter totalt
            </Text>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel="Poäng till nästa nivå"
              accessibilityValue={{ min: 0, max: p.xpToNext, now: p.xp }}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <View className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, (p.xp / p.xpToNext) * 100)}%` }} />
            </View>
            <Text className="text-xs text-muted-foreground">
              {p.xp} av {p.xpToNext} till nästa nivå
            </Text>
          </View>
          <View className="flex-row gap-stack">
            <Stat value={`${p.currentStreak}`} label={p.currentStreak === 1 ? "dag i rad" : "dagar i rad"} />
            <Stat value={`${p.weekCompleted}/${p.weekTotal}`} label="klart i veckan" />
            <Stat value={`${p.longestStreak}`} label="längsta sviten" />
          </View>
          <Button variant="tinted" onPress={() => router.push({ pathname: "/holiday", params: { childId: p.childId } })}>
            Lov-läge
          </Button>
        </View>
      ))}

    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center rounded-control bg-secondary px-2 py-item">
      <Text className="text-xl font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-center text-xs text-muted-foreground">{label}</Text>
    </View>
  );
}
