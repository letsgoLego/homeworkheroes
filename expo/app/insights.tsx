import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getInsights, UNKNOWN_ENUM_VALUE, type GetInsightsOutput } from "@/lib/api.gen";
import { subjectLabel } from "@/lib/homework-labels";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";
import { shortDay } from "@/lib/weekdays";

const DAY_NAMES = ["Sön", "Mån", "Tis", "Ons", "Tor", "Fre", "Lör"];
const DAY_LONG = ["söndagar", "måndagar", "tisdagar", "onsdagar", "torsdagar", "fredagar", "lördagar"];
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];
// Height of the weekday bars, in points.
const BAR = 88;
const STATUS: Record<GetInsightsOutput["week"][number]["status"], string> = {
  done: "Klar",
  ontrack: "I fas",
  behind: "Ligger efter",
  open: "Inga pass planerade",
  [UNKNOWN_ENUM_VALUE]: "",
};

/** Insikter for parents: how the planned work went, and how the coming week looks. */
export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const { childrenList, selectedChildId } = useAppStore();
  const [childId, setChildId] = useState<string | null>(selectedChildId);
  const [days, setDays] = useState<30 | 60 | 90>(60);
  const [weekOffset, setWeekOffset] = useState(0);
  const [data, setData] = useState<GetInsightsOutput | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    getInsights({ today: isoDate(0), days, weekOffset, ...(childId ? { childId } : {}) })
      .then((r) => {
        if (alive) setData(r);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [childId, days, weekOffset, attempt]);

  const maxPlanned = Math.max(1, ...(data?.byWeekday.map((d) => d.planned) ?? [1]));

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
    >
      {childrenList.length > 1 ? (
        <View className="flex-row flex-wrap gap-stack">
          <Chip label="Alla barn" active={childId === null} onPress={() => setChildId(null)} wide />
          {childrenList.map((ch) => (
            <Chip key={ch.id} label={ch.name} active={childId === ch.id} onPress={() => setChildId(ch.id)} wide />
          ))}
        </View>
      ) : null}
      <View className="flex-row gap-stack">
        {([30, 60, 90] as const).map((d) => (
          <View key={d} className="flex-1">
            <Chip label={`${d} dagar`} active={days === d} onPress={() => setDays(d)} />
          </View>
        ))}
      </View>

      {failed ? (
        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-sm text-destructive">Kunde inte hämta insikterna.</Text>
          <Button variant="tinted" onPress={() => setAttempt((n) => n + 1)}>
            Försök igen
          </Button>
        </View>
      ) : null}
      {!data && !failed ? (
        <View className="gap-stack">
          <View className="h-28 rounded-card bg-muted" />
          <View className="h-40 rounded-card bg-muted" />
          <View className="h-28 rounded-card bg-muted" />
        </View>
      ) : null}

      {data && data.totalPlanned === 0 ? (
        <View className="rounded-card bg-card p-inset">
          <Text className="text-sm text-muted-foreground">
            Inget att visa för perioden än. Lägg till läxor och bocka av pass, så växer insikterna fram.
          </Text>
        </View>
      ) : null}

      {data && data.totalPlanned > 0 ? (
        <>
          <View className="gap-inline rounded-card bg-card p-inset">
            <Text className="text-4xl font-extrabold text-foreground" style={{ lineHeight: 46, fontVariant: ["tabular-nums"] }}>
              {data.overallRate} %
            </Text>
            <Text className="text-base text-muted-foreground">
              {data.totalDone} av {data.totalPlanned} planerade uppgifter blev klara
            </Text>
          </View>

          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-base font-semibold text-foreground">Veckodagar</Text>
            <View className="flex-row items-end gap-stack">
              {MONDAY_FIRST.map((wd) => {
                const d = data.byWeekday[wd] ?? { planned: 0, done: 0 };
                return (
                  <View
                    key={wd}
                    accessibilityLabel={`${DAY_NAMES[wd]}: ${d.done} av ${d.planned} klara`}
                    className="flex-1 items-center gap-inline"
                  >
                    <View className="w-full justify-end overflow-hidden rounded-control bg-muted" style={{ height: BAR }}>
                      <View className="w-full justify-end bg-secondary" style={{ height: Math.round((d.planned / maxPlanned) * BAR) }}>
                        <View className="w-full bg-primary" style={{ height: Math.round((d.done / maxPlanned) * BAR) }} />
                      </View>
                    </View>
                    <Text className="text-xs text-muted-foreground">{DAY_NAMES[wd]}</Text>
                  </View>
                );
              })}
            </View>
            {data.bestWeekday ? (
              <Text className="text-sm text-foreground">
                Bäst går det på {DAY_LONG[data.bestWeekday.wd]} ({data.bestWeekday.rate} % klart)
                {data.worstWeekday && data.worstWeekday.wd !== data.bestWeekday.wd
                  ? `, trögast på ${DAY_LONG[data.worstWeekday.wd]} (${data.worstWeekday.rate} %).`
                  : "."}
              </Text>
            ) : null}
            {data.bestHour ? (
              <Text className="text-sm text-foreground">
                Flest uppgifter bockas av runt kl. {String(data.bestHour.hour).padStart(2, "0")}.
              </Text>
            ) : null}
          </View>

          {data.subjects.length > 0 ? (
            <View className="gap-item rounded-card bg-card p-inset">
              <Text className="text-base font-semibold text-foreground">Ämnen</Text>
              {data.subjects.map((s) => (
                <View key={s.subject} className="gap-inline">
                  <View className="flex-row justify-between">
                    <Text className="text-sm font-medium text-foreground">{subjectLabel(s.subject)}</Text>
                    <Text className="text-sm text-muted-foreground">
                      {s.done} av {s.planned}
                    </Text>
                  </View>
                  <View className="h-2 overflow-hidden rounded-full bg-muted">
                    <View className="h-2 rounded-full bg-primary" style={{ width: `${(s.done / s.planned) * 100}%` }} />
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {data.topSnoozed.length > 0 || data.topOverdue.length > 0 ? (
            <View className="gap-stack rounded-card bg-card p-inset">
              <Text className="text-base font-semibold text-foreground">Där det tar emot</Text>
              {data.topSnoozed.map((s) => (
                <Text key={`s-${s.subject}`} className="text-sm text-foreground">
                  {subjectLabel(s.subject)}: {s.count} uppskjutna pass
                </Text>
              ))}
              {data.topOverdue.map((s) => (
                <Text key={`o-${s.subject}`} className="text-sm text-foreground">
                  {subjectLabel(s.subject)}: {s.count} {s.count === 1 ? "läxa" : "läxor"} inte klara i tid
                </Text>
              ))}
            </View>
          ) : null}
        </>
      ) : null}

      {data ? (
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-base font-semibold text-foreground">
            {weekOffset === 0 ? "Den här veckan" : weekOffset === 1 ? "Nästa vecka" : `${shortDay(data.weekStart)} – ${shortDay(data.weekEnd)}`}
          </Text>
          {data.week.length === 0 ? (
            <Text className="text-sm text-muted-foreground">Inga läxor eller prov ska vara klara den veckan.</Text>
          ) : null}
          {data.week.map((w) => (
            <View key={w.id} className="gap-inline">
              <Text className="text-sm font-medium text-foreground">{w.title}</Text>
              <Text className={`text-sm ${w.status === "behind" ? "text-destructive" : "text-muted-foreground"}`}>
                {shortDay(w.dueDate)} · {STATUS[w.status]}
                {w.total > 0 ? ` · ${w.done} av ${w.total} pass` : ""}
              </Text>
            </View>
          ))}
          <View className="flex-row gap-stack pt-stack">
            <Button variant="tinted" className="flex-1" onPress={() => setWeekOffset((n) => Math.max(-12, n - 1))}>
              Föregående
            </Button>
            <Button variant="tinted" className="flex-1" onPress={() => setWeekOffset((n) => Math.min(12, n + 1))}>
              Nästa
            </Button>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}
