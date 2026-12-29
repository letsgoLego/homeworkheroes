import * as Haptics from "expo-haptics";
import { subjectLabel } from "@/lib/homework-labels";
import { Link, router } from "expo-router";
import { SymbolView } from "expo-symbols";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PerfectDay } from "@/components/app/PerfectDay";
import { celebrate as party, sessionCelebration } from "@/lib/celebrate";
import { ProgressRing } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore, type TaskItem } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

function formatSwedishDate(): string {
  return new Intl.DateTimeFormat("sv-SE", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
}

export default function TodayScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const {
    loading,
    error,
    isDemo,
    childrenList,
    selectedChildId,
    setSelectedChildId,
    tasks,
    overdueTasks,
    activities,
    extraTasks,
    progress: childProgress,
    inbox,
    role,
    isSignedIn,
    needsFamily,
    toggleExtraTask,
    removeExtraTask,
    refresh,
    toggleTask,
    snoozeTask,
    removeActivity,
    clearDemo,
  } = useAppStore();
  const [refreshing, setRefreshing] = useState(false);
  // The activity whose removal waits for a second tap.
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const filteredTasks = useMemo(
    () => (selectedChildId ? tasks.filter((t) => t.childId === selectedChildId) : tasks),
    [selectedChildId, tasks],
  );
  const filteredOverdue = useMemo(
    () => (selectedChildId ? overdueTasks.filter((t) => t.childId === selectedChildId) : overdueTasks),
    [overdueTasks, selectedChildId],
  );
  const filteredActivities = useMemo(
    () => (selectedChildId ? activities.filter((a) => a.childId === selectedChildId) : activities),
    [activities, selectedChildId],
  );

  const filteredExtras = useMemo(
    () => (selectedChildId ? extraTasks.filter((t) => t.childId === selectedChildId) : extraTasks),
    [extraTasks, selectedChildId],
  );

  // A perfect day: a child had something planned today and has now ticked off all of it.
  // Celebrated once per child and day, and only when it happens while the app is open.
  const doneByChild = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const t of [...tasks, ...extraTasks]) map.set(t.childId, (map.get(t.childId) ?? true) && t.completed);
    return map;
  }, [extraTasks, tasks]);
  const previousDone = useRef<Map<string, boolean> | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  useEffect(() => {
    const before = previousDone.current;
    previousDone.current = doneByChild;
    if (!before) return;
    for (const [childId, done] of doneByChild) {
      if (!done || before.get(childId) !== false) continue;
      const key = `laxhjalp_perfect_${childId}_${isoDate(0)}`;
      AsyncStorage.getItem(key)
        .then((seen) => {
          if (seen) return;
          void AsyncStorage.setItem(key, "1");
          setCelebrate(childId);
        })
        .catch(() => {});
      break;
    }
  }, [doneByChild]);
  const shownProgress = childProgress.find((p) => p.childId === (selectedChildId ?? childProgress[0]?.childId));

  const waiting = selectedChildId ? inbox.filter((i) => i.childId === selectedChildId) : inbox;
  const nudgeChildId = selectedChildId ?? (childrenList.length === 1 ? childrenList[0]?.id : undefined);

  const allToday = useMemo(() => [...filteredOverdue, ...filteredTasks], [filteredOverdue, filteredTasks]);
  const completedCount = useMemo(() => filteredTasks.filter((t) => t.completed).length, [filteredTasks]);
  const progress = filteredTasks.length > 0 ? completedCount / filteredTasks.length : 0;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleToggle = useCallback(
    async (item: TaskItem) => {
      // A firmer tap for checking off, a light one for undoing it.
      if (item.completed) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else party(sessionCelebration(item.id, item.homeworkId, [...tasks, ...overdueTasks]));
      await toggleTask(item.id);
    },
    [toggleTask, tasks, overdueTasks],
  );

  const handleSnooze = useCallback(
    async (item: TaskItem) => {
      const moved = await snoozeTask(item.id);
      if (!moved) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        toast.show({ message: "Kan inte skjuta upp förbi läxans datum" });
        return;
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      toast.show({ message: `Flyttade "${item.homeworkTitle}" till i morgon` });
    },
    [snoozeTask, toast],
  );

  const handleRemoveActivity = useCallback(
    async (id: string) => {
      setConfirmRemoveId(null);
      try {
        await removeActivity(id);
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        toast.show({ message: "Aktiviteten togs bort" });
      } catch {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        toast.show({ message: "Bara en förälder kan ta bort aktiviteten" });
      }
    },
    [removeActivity, toast],
  );

  const header = (
    <View className="gap-item pb-inset">
      {isDemo ? (
        <View className="flex-row items-center justify-between rounded-card bg-secondary px-inset py-item">
          <Text className="flex-1 text-sm text-foreground">Exempelfamilj · Logga in för dina riktiga läxor</Text>
          <View className="flex-row items-center gap-stack">
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/login")}
              className="min-h-[44px] justify-center px-3"
            >
              <Text className="text-sm font-semibold text-primary">Logga in</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={clearDemo}
              className="min-h-[44px] justify-center px-2"
            >
              <Text className="text-sm text-muted-foreground">Rensa</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View className="flex-row items-center justify-between pt-stack">
        <View className="flex-1 pr-item">
          <Text className="text-sm capitalize text-muted-foreground">{formatSwedishDate()}</Text>
          <Text className="text-2xl font-bold text-foreground">
            {filteredTasks.length === 0
              ? "Lugn dag idag"
              : completedCount === filteredTasks.length
                ? "Allt klart för idag!"
                : `${completedCount} av ${filteredTasks.length} pass klara`}
          </Text>
        </View>
        <ProgressRing progress={progress} size={60} label={`${completedCount}/${filteredTasks.length}`} />
      </View>

      {needsFamily ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/onboarding")}
          className="min-h-[52px] flex-row items-center gap-item rounded-card bg-primary px-inset py-item active:opacity-80"
        >
          <Text className="flex-1 text-base font-semibold text-primary-foreground">Skapa eller gå med i en familj</Text>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.primaryForeground} />
        </Pressable>
      ) : null}

      {waiting.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/inbox")}
          className="min-h-[52px] flex-row items-center gap-item rounded-card bg-primary px-inset py-item active:opacity-80"
        >
          <SymbolView {...symbolProps("tray")} size={22} tintColor={c.primaryForeground} />
          <Text className="flex-1 text-base font-semibold text-primary-foreground">
            {waiting.length === 1 ? "1 läxa väntar på planering" : `${waiting.length} läxor väntar på planering`}
          </Text>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.primaryForeground} />
        </Pressable>
      ) : null}

      {isSignedIn && role !== "child" && nudgeChildId && filteredTasks.some((t) => !t.completed) ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: "/nudge", params: { childId: nudgeChildId } })}
          className="min-h-[48px] flex-row items-center gap-item rounded-card bg-secondary px-inset py-item active:opacity-80"
        >
          <SymbolView {...symbolProps("paperplane")} size={20} tintColor={c.primary} />
          <Text className="flex-1 text-base font-semibold text-foreground">Skicka en puff om läxan</Text>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Min progress"
        onPress={() => router.push("/progress")}
        className="min-h-[52px] flex-row items-center gap-item rounded-card bg-card px-inset py-item active:opacity-80"
      >
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">{shownProgress ? shownProgress.title : "Min progress"}</Text>
          <Text className="text-sm text-muted-foreground">
            {shownProgress
              ? shownProgress.currentStreak > 0
                ? `${shownProgress.currentStreak} ${shownProgress.currentStreak === 1 ? "dag" : "dagar"} i rad`
                : `${shownProgress.weekCompleted} av ${shownProgress.weekTotal} klart i veckan`
              : "Poäng, sviter och Lov-läge"}
          </Text>
        </View>
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </Pressable>

      {childrenList.length > 1 ? (
        <View className="flex-row flex-wrap gap-stack">
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedChildId(null)}
            className={`min-h-[44px] items-center justify-center rounded-full px-4 ${
              selectedChildId === null ? "bg-primary" : "bg-secondary"
            }`}
          >
            <Text className={`text-sm font-semibold ${selectedChildId === null ? "text-primary-foreground" : "text-foreground"}`}>
              Alla barn
            </Text>
          </Pressable>
          {childrenList.map((child) => {
            const active = selectedChildId === child.id;
            return (
              <Pressable
                key={child.id}
                accessibilityRole="button"
                onPress={() => setSelectedChildId(active ? null : child.id)}
                className={`min-h-[44px] flex-row items-center gap-stack rounded-full px-4 ${
                  active ? "bg-primary" : "bg-secondary"
                }`}
              >
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: child.color }} />
                <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                  {child.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View className="flex-row gap-stack">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ny läxa"
          onPress={() => router.push("/add")}
          className="min-h-[48px] flex-1 flex-row items-center justify-center gap-inline rounded-card bg-primary px-2 active:opacity-80"
        >
          <SymbolView {...symbolProps("plus")} size={16} tintColor={c.primaryForeground} />
          <Text numberOfLines={1} className="text-sm font-semibold text-primary-foreground">
            Läxa
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ny aktivitet"
          onPress={() => router.push("/activity")}
          className="min-h-[48px] flex-1 flex-row items-center justify-center gap-inline rounded-card bg-secondary px-2 active:opacity-80"
        >
          <SymbolView {...symbolProps("plus")} size={16} tintColor={c.primary} />
          <Text numberOfLines={1} className="text-sm font-semibold text-foreground">
            Aktivitet
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ny uppgift"
          onPress={() => router.push("/extra")}
          className="min-h-[48px] flex-1 flex-row items-center justify-center gap-inline rounded-card bg-secondary px-2 active:opacity-80"
        >
          <SymbolView {...symbolProps("plus")} size={16} tintColor={c.primary} />
          <Text numberOfLines={1} className="text-sm font-semibold text-foreground">
            Uppgift
          </Text>
        </Pressable>
      </View>

      {error ? (
        <View className="rounded-card bg-card p-inset">
          <Text className="text-sm text-destructive">{error}</Text>
          <Button variant="tinted" className="mt-stack" onPress={() => void refresh()}>
            Försök igen
          </Button>
        </View>
      ) : null}

      <View className="gap-stack">
        <Text className="text-xs font-semibold uppercase text-muted-foreground">Aktiviteter idag</Text>
        {filteredActivities.length === 0 ? (
          <Text className="text-sm text-muted-foreground">Inga aktiviteter idag.</Text>
        ) : null}
        {filteredActivities.map((act) => (
          <View key={act.id} className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
            <Text className="text-xl">{act.emoji ?? "📅"}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ändra ${act.title}`}
              onPress={() => router.push({ pathname: "/activity", params: { id: act.id } })}
              className="min-h-[44px] flex-1 justify-center"
            >
              <Text className="text-base font-semibold text-foreground">{act.title}</Text>
              {confirmRemoveId === act.id ? (
                <Text className="text-sm text-muted-foreground">
                  {act.specificDate ? "Ta bort aktiviteten?" : "Ta bort alla veckor?"}
                </Text>
              ) : act.startTime ? (
                <Text className="text-sm text-muted-foreground">
                  {act.startTime.slice(0, 5)}
                  {act.endTime ? `–${act.endTime.slice(0, 5)}` : ""}
                </Text>
              ) : null}
            </Pressable>
            {confirmRemoveId === act.id ? (
              <View className="flex-row items-center gap-stack">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmRemoveId(null)}
                  className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-secondary px-3"
                >
                  <Text className="text-sm font-semibold text-foreground">Avbryt</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Ja, ta bort ${act.title}`}
                  onPress={() => void handleRemoveActivity(act.id)}
                  className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-destructive px-3"
                >
                  <Text className="text-sm font-semibold text-destructive-foreground">Ta bort</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ta bort ${act.title}`}
                onPress={() => setConfirmRemoveId(act.id)}
                className="min-h-[44px] min-w-[44px] items-center justify-center px-2"
              >
                <Text className="text-sm text-muted-foreground">Ta bort</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>

      <View className="gap-stack">
        <Text className="text-xs font-semibold uppercase text-muted-foreground">Extra idag</Text>
        {filteredExtras.map((ex) => (
          <View key={ex.id} className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ex.completed }}
              accessibilityLabel={`Markera ${ex.title} som klar`}
              onPress={() => {
                if (ex.completed) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                else party("stars");
                void toggleExtraTask(ex.id);
              }}
              className="min-h-[44px] flex-1 flex-row items-center gap-item"
            >
              <SymbolView
                {...symbolProps(ex.completed ? "checkmark.circle" : ("circle" as never))}
                size={28}
                tintColor={ex.completed ? c.primary : c.mutedForeground}
              />
              <View className="flex-1">
                <Text className={`text-base font-semibold ${ex.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {ex.title}
                </Text>
                <Text className="text-sm text-muted-foreground">{ex.childName}</Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Ta bort ${ex.title}`}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                void removeExtraTask(ex.id).catch(() => toast.show({ message: "Kunde inte ta bort uppgiften" }));
              }}
              className="min-h-[44px] min-w-[44px] items-center justify-center px-2"
            >
              <Text className="text-sm text-muted-foreground">Ta bort</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <Text className="pt-stack text-xs font-semibold uppercase text-muted-foreground">Dagens pluggpass</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <PerfectDay
        name={celebrate ? (childrenList.find((ch) => ch.id === celebrate)?.name ?? "") : null}
        streak={childProgress.find((p) => p.childId === celebrate)?.currentStreak ?? 0}
        onClose={() => setCelebrate(null)}
      />
      <FlatList
        data={allToday}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing || loading} onRefresh={onRefresh} tintColor={c.primary} />}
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
            <SymbolView {...symbolProps("checkmark.circle")} size={40} tintColor={c.primary} />
            <Text className="text-center text-base font-semibold text-foreground">Inga pluggpass planerade idag</Text>
            <Text className="text-center text-sm text-muted-foreground">
              Lägg till en läxa eller ett prov så delas det upp i lagom korta pass.
            </Text>
            <Button onPress={() => router.push("/add")}>Lägg till läxa</Button>
          </View>
        }
        renderItem={({ item }) => {
          const isOverdue = !item.completed && filteredOverdue.some((o) => o.id === item.id);
          return (
            <View className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.completed }}
                accessibilityLabel={`Markera ${item.title} som klar`}
                onPress={() => void handleToggle(item)}
                className="min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <SymbolView
                  {...symbolProps(item.completed ? "checkmark.circle" : "circle" as never)}
                  size={28}
                  tintColor={item.completed ? c.primary : c.mutedForeground}
                />
              </Pressable>

              <Link href={`/homework/${item.homeworkId}`} asChild>
                <Pressable className="min-h-[44px] flex-1 justify-center">
                  <Text
                    className={`text-base font-semibold ${
                      item.completed ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {item.homeworkTitle}
                  </Text>
                  <Text className="text-sm text-muted-foreground">
                    {item.childName} · {subjectLabel(item.subject)}
                    {isOverdue ? " · Försenad" : ""}
                  </Text>
                </Pressable>
              </Link>

              {!item.completed ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Skjut upp till i morgon"
                  onPress={() => void handleSnooze(item)}
                  className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-secondary px-2"
                >
                  <Text className="text-xs font-semibold text-foreground">I morgon</Text>
                </Pressable>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}