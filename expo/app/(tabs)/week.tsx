import { Link, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getWeek, type GetWeekOutput } from "@/lib/api.gen";
import { isExam, subjectLabel } from "@/lib/homework-labels";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { buildWeekDays, WEEK_FILTERS, type WeekFilter } from "@/lib/week-view";

const WEEKDAYS = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];

const EMPTY: Record<WeekFilter, string> = {
  all: "Inget planerat de här dagarna",
  inlamning: "Inga inlämningar de här dagarna",
  forhor: "Inga förhör eller prov de här dagarna",
};

export default function WeekScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { weekHomeworks, weekTasks, selectedChildId, isSignedIn } = useAppStore();
  const [filter, setFilter] = useState<WeekFilter>("all");
  const today = isoDate(0);

  // Which seven days are shown: 0 is today and six days on, 1 the seven days after that.
  const [offset, setOffset] = useState(0);
  const dates = useMemo(() => Array.from({ length: 7 }, (_, i) => isoDate(offset * 7 + i)), [offset]);
  const startDate = dates[0] ?? today;
  const [other, setOther] = useState<{ start: string; data: GetWeekOutput | null; failed: boolean } | null>(null);

  const loadOther = useCallback(() => {
    if (offset === 0 || !isSignedIn) return;
    let stale = false;
    setOther({ start: startDate, data: null, failed: false });
    getWeek({ startDate })
      .then((data) => {
        if (!stale) setOther({ start: startDate, data, failed: false });
      })
      .catch(() => {
        if (!stale) setOther({ start: startDate, data: null, failed: true });
      });
    return () => {
      stale = true;
    };
  }, [isSignedIn, offset, startDate]);
  useEffect(() => loadOther(), [loadOther]);

  // Today's seven days come from the store, so ticks made on Idag show here at once.
  const fetched = offset !== 0 && isSignedIn;
  const current = fetched && other?.start === startDate ? other : null;
  const loading = fetched && !current?.data && !current?.failed;
  const failed = fetched && !!current?.failed;
  const homeworks = fetched ? (current?.data?.homeworks ?? []) : weekHomeworks;
  const tasks = fetched ? (current?.data?.tasks ?? []) : weekTasks;
  const rangeLabel = `${dayMonth(startDate)} – ${dayMonth(dates[6] ?? startDate)}`;

  const days = useMemo(
    () =>
      buildWeekDays({
        dates,
        homeworks,
        tasks,
        childId: selectedChildId,
        filter,
      }),
    [dates, filter, homeworks, selectedChildId, tasks],
  );

  const childNameById = useAppChildNames();
  const showChild = !selectedChildId && childNameById.size > 1;

  const header = (
    <View className="gap-item pb-stack">
      <View className="flex-row items-center gap-stack">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Föregående sju dagar"
          onPress={() => setOffset((o) => o - 1)}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-80"
        >
          <SymbolView {...symbolProps("chevron.left")} size={18} tintColor={c.foreground} />
        </Pressable>
        <View className="flex-1 items-center">
          <Text className="text-base font-semibold text-foreground" testID="week-range">
            {rangeLabel}
          </Text>
          {offset === 0 ? (
            <Text className="text-xs text-muted-foreground">Från idag</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tillbaka till idag"
              hitSlop={12}
              onPress={() => setOffset(0)}
              className="min-h-[20px] justify-center active:opacity-80"
            >
              <Text className="text-xs font-semibold text-primary">Tillbaka till idag</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nästa sju dagar"
          onPress={() => setOffset((o) => o + 1)}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-80"
        >
          <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={c.foreground} />
        </Pressable>
      </View>
      <View className="flex-row flex-wrap gap-stack">
      {WEEK_FILTERS.map((f) => {
        const active = f.key === filter;
        return (
          <Pressable
            key={f.key}
            accessibilityRole="button"
            accessibilityLabel={`Visa ${f.label.toLowerCase()}`}
            accessibilityState={{ selected: active }}
            onPress={() => setFilter(f.key)}
            className={`min-h-[44px] min-w-[44px] flex-row items-center justify-center gap-inline rounded-full px-3 active:opacity-80 ${
              active ? "bg-primary" : "bg-secondary"
            }`}
          >
            {f.icon ? (
              <SymbolView {...symbolProps(f.icon)} size={16} tintColor={active ? c.primaryForeground : c.foreground} />
            ) : null}
            <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
              {f.label}
            </Text>
          </Pressable>
        );
      })}
      </View>
    </View>
  );

  const empty = loading ? (
    <View className="mt-item gap-stack" testID="week-loading">
      <View className="min-h-[60px] rounded-card bg-muted" />
      <View className="min-h-[60px] rounded-card bg-muted" />
      <View className="min-h-[60px] rounded-card bg-muted" />
    </View>
  ) : failed ? (
    <View className="mt-item items-center gap-item rounded-card bg-card p-group">
      <Text className="text-center text-base font-semibold text-foreground">Det gick inte att hämta de här dagarna</Text>
      <Button onPress={loadOther}>Försök igen</Button>
    </View>
  ) : (
    <View className="mt-item items-center gap-item rounded-card bg-card p-group">
      <Text className="text-center text-base font-semibold text-foreground">{EMPTY[filter]}</Text>
      <Button onPress={() => router.push("/add")}>Lägg till läxa</Button>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <SectionList
        sections={days}
        keyExtractor={(row) => row.key}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 32,
        }}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        renderSectionHeader={({ section }) => {
          const d = new Date(`${section.date}T12:00:00Z`);
          const isToday = section.date === today;
          return (
            <View className="flex-row items-center gap-item pb-stack pt-inset" testID={`week-day-${section.date}`}>
              <View
                className={`h-[40px] w-[40px] items-center justify-center rounded-full ${isToday ? "bg-primary" : "bg-muted"}`}
              >
                <Text className={`text-sm font-bold ${isToday ? "text-primary-foreground" : "text-foreground"}`}>
                  {d.getUTCDate()}
                </Text>
              </View>
              <Text className={`text-base font-semibold ${isToday ? "text-primary" : "text-foreground"}`}>
                {WEEKDAYS[d.getUTCDay()]}
              </Text>
              {isToday ? (
                <View className="rounded-full bg-primary/10 px-2 py-[2px]">
                  <Text className="text-xs font-semibold text-primary">Idag</Text>
                </View>
              ) : null}
            </View>
          );
        }}
        renderItem={({ item }) => {
          if (item.kind === "deadline") {
            const hw = item.homework;
            const exam = isExam(hw.homeworkType);
            const tone = hw.completed
              ? "border-emerald-600/40 bg-emerald-600/10"
              : exam
                ? "border-destructive/40 bg-destructive/10"
                : "border-amber-500/50 bg-amber-500/10";
            const pillText = hw.completed
              ? "text-emerald-800 dark:text-emerald-300"
              : exam
                ? "text-destructive"
                : "text-amber-800 dark:text-amber-300";
            return (
              <Link href={`/homework/${hw.id}`} asChild>
                <Pressable
                  testID={`week-deadline-${hw.homeworkType}`}
                  className={`mb-stack min-h-[60px] flex-row items-center gap-item rounded-card border-2 border-dashed px-inset py-item active:opacity-80 ${tone}`}
                >
                  <View className="flex-1">
                    <Text
                      className={`text-base font-semibold ${hw.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                    >
                      {hw.title}
                    </Text>
                    <Text className="text-sm text-muted-foreground">
                      {showChild ? `${childNameById.get(hw.childId) ?? ""} · ` : ""}
                      {subjectLabel(hw.subject)}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-inline">
                    {hw.completed ? null : (
                      <SymbolView
                        {...symbolProps(exam ? "graduationcap" : "flag")}
                        size={14}
                        tintColor={exam ? c.destructive : c.foreground}
                      />
                    )}
                    <Text className={`text-xs font-bold ${pillText}`}>
                      {hw.completed ? "Klar" : exam ? "Förhör / prov" : "Inlämning"}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            );
          }

          const t = item.task;
          return (
            <Link href={`/homework/${t.homeworkId}`} asChild>
              <Pressable
                testID="week-task"
                className={`mb-stack min-h-[60px] flex-row items-center gap-item rounded-card px-inset py-item active:opacity-80 ${
                  t.completed ? "bg-emerald-600/10" : "bg-card"
                }`}
              >
                <View style={{ width: 4, alignSelf: "stretch", borderRadius: 2, backgroundColor: t.childColor }} />
                <View className="flex-1">
                  <Text
                    className={`text-base font-semibold ${t.completed ? "text-muted-foreground line-through" : "text-foreground"}`}
                  >
                    {t.title}
                  </Text>
                  <Text className="text-sm text-muted-foreground">
                    {showChild ? `${t.childName} · ` : ""}
                    {t.homeworkTitle}
                  </Text>
                </View>
                {t.completed ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
              </Pressable>
            </Link>
          );
        }}
      />
    </View>
  );
}

/** "29 dec" */
function dayMonth(day: string): string {
  return new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${day}T12:00:00Z`))
    .replace(".", "");
}

function useAppChildNames() {
  const { childrenList } = useAppStore();
  return useMemo(() => new Map(childrenList.map((ch) => [ch.id, ch.name])), [childrenList]);
}
