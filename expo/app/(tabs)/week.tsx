import { isExam, subjectLabel, typeLabel } from "@/lib/homework-labels";
import { Link, router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

const WEEKDAYS = ["Mån", "Tis", "Ons", "Tor", "Fre", "Lör", "Sön"];

function buildSevenDays() {
  return Array.from({ length: 7 }, (_, i) => {
    const date = isoDate(i);
    const d = new Date(`${date}T12:00:00Z`);
    const wd = d.getUTCDay() === 0 ? 6 : d.getUTCDay() - 1;
    return { date, label: WEEKDAYS[wd] ?? "", dayNum: d.getUTCDate() };
  });
}

export default function WeekScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { weekHomeworks: homeworks, weekTasks: tasks, childrenList, selectedChildId } = useAppStore();
  const days = useMemo(() => buildSevenDays(), []);
  const [selectedDay, setSelectedDay] = useState(days[0]?.date ?? isoDate(0));

  const filteredHomeworks = useMemo(
    () => (selectedChildId ? homeworks.filter((h) => h.childId === selectedChildId) : homeworks),
    [homeworks, selectedChildId],
  );

  const dayItems = useMemo(() => {
    const matchingTasks = tasks.filter((t) => (t.snoozedUntil ?? t.taskDate) === selectedDay);
    const matchingDue = filteredHomeworks.filter((h) => h.dueDate === selectedDay);
    return { matchingTasks, matchingDue };
  }, [filteredHomeworks, selectedDay, tasks]);

  const childNameById = useMemo(() => new Map(childrenList.map((ch) => [ch.id, ch.name])), [childrenList]);

  const header = (
    <View className="gap-item pb-inset">
      <View className="flex-row justify-between gap-inline">
        {days.map((d) => {
          const active = d.date === selectedDay;
          const count =
            tasks.filter((t) => (t.snoozedUntil ?? t.taskDate) === d.date).length +
            filteredHomeworks.filter((h) => h.dueDate === d.date).length;
          return (
            <Pressable
              key={d.date}
              accessibilityRole="button"
              onPress={() => setSelectedDay(d.date)}
              className={`min-h-[60px] flex-1 items-center justify-center rounded-card py-2 ${
                active ? "bg-primary" : "bg-card"
              }`}
            >
              <Text className={`text-xs font-medium ${active ? "text-primary-foreground" : "text-muted-foreground"}`}>
                {d.label}
              </Text>
              <Text className={`text-base font-bold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                {d.dayNum}
              </Text>
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginTop: 4,
                  backgroundColor: count > 0 ? (active ? c.primaryForeground : c.primary) : "transparent",
                }}
              />
            </Pressable>
          );
        })}
      </View>

      {dayItems.matchingDue.length > 0 ? (
        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Inlämning & prov denna dag</Text>
          {dayItems.matchingDue.map((hw) => (
            <Link key={hw.id} href={`/homework/${hw.id}`} asChild>
              <Pressable className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset py-item">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">
                    {isExam(hw.homeworkType) ? "◆ " : ""}
                    {hw.title}
                  </Text>
                  <Text className="text-sm text-muted-foreground">
                    {childNameById.get(hw.childId) ?? ""} · {subjectLabel(hw.subject)}
                  </Text>
                </View>
                <Text className="text-xs font-semibold text-primary">
                  {typeLabel(hw.homeworkType)}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>
      ) : null}

      <Text className="pt-stack text-xs font-semibold uppercase text-muted-foreground">Kommande läxor & prov</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={filteredHomeworks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 32,
          gap: 12,
        }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View className="items-center gap-item rounded-card bg-card p-group">
            <Text className="text-base font-semibold text-foreground">Inga kommande läxor</Text>
            <Button onPress={() => router.push("/add")}>Lägg till läxa</Button>
          </View>
        }
        renderItem={({ item }) => (
          <Link href={`/homework/${item.id}`} asChild>
            <Pressable className="min-h-[56px] flex-row items-center justify-between rounded-card bg-card px-inset py-item active:opacity-80">
              <View className="flex-1 pr-item">
                <Text className="text-base font-semibold text-foreground">{item.title}</Text>
                <Text className="text-sm text-muted-foreground">
                  {childNameById.get(item.childId) ?? ""} · {subjectLabel(item.subject)}
                </Text>
              </View>
              <Text className="text-sm font-semibold text-primary">{item.dueDate}</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}