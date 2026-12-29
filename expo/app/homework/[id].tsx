import * as Haptics from "expo-haptics";

import { celebrate, sessionCelebration } from "@/lib/celebrate";
import { useEffect, useState } from "react";
import { getHomework, type GetHomeworkOutput } from "@/lib/api.gen";
import { subjectLabel, typeLabel } from "@/lib/homework-labels";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function HomeworkDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { homeworks, tasks, childrenList, isSignedIn, toggleTask, removeHomework } = useAppStore();

  // The homework's own page reads the whole homework with every session, also
  // sessions on later days and homework that is overdue or finished.
  const [remote, setRemote] = useState<GetHomeworkOutput | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (!isSignedIn || !id) return;
    let alive = true;
    getHomework({ id })
      .then((data) => {
        if (alive) setRemote(data);
      })
      .catch(() => {
        if (alive) setMissing(true);
      });
    return () => {
      alive = false;
    };
  }, [id, isSignedIn]);

  const hw = remote?.homework ?? homeworks.find((h) => h.id === id);
  const hwTasks = remote?.tasks ?? tasks.filter((t) => t.homeworkId === id);
  const waiting = isSignedIn && !remote && !missing && !hw;
  const child = childrenList.find((ch) => ch.id === hw?.childId);

  if (waiting) {
    return (
      <View className="flex-1 gap-item bg-background p-margin">
        <View className="h-24 rounded-card bg-muted" />
        <View className="h-14 rounded-card bg-muted" />
        <View className="h-14 rounded-card bg-muted" />
      </View>
    );
  }

  if (!hw) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-group">
        <Text className="text-base font-semibold text-foreground">Läxan hittades inte</Text>
        <Button variant="tinted" className="mt-item" onPress={() => router.back()}>
          Tillbaka
        </Button>
      </View>
    );
  }

  const handleDelete = async () => {
    await removeHomework(hw.id);
    toast.show({ message: `Tog bort "${hw.title}"` });
    router.back();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        ...readable,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: insets.bottom + 40,
        gap: 20,
      }}
    >
      <View className="gap-stack rounded-card bg-card p-inset">
        <Text className="text-xs font-semibold uppercase text-primary">
          {subjectLabel(hw.subject)} · {typeLabel(hw.homeworkType)}
        </Text>
        <Text className="text-2xl font-bold text-foreground">{hw.title}</Text>
        <Text className="text-sm text-muted-foreground">
          {child?.name ?? "Barn"} · Klar senast {hw.dueDate}
        </Text>
        {hw.description ? <Text className="pt-stack text-base text-foreground">{hw.description}</Text> : null}
      </View>

      {hwTasks.length > 0 ? (
        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Pluggpass</Text>
          {hwTasks.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: t.completed }}
              onPress={() => {
                if (t.completed) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                else celebrate(sessionCelebration(t.id, id, hwTasks.map((x) => ({ ...x, homeworkId: id }))));
                setRemote((prev) =>
                  prev
                    ? { ...prev, tasks: prev.tasks.map((x) => (x.id === t.id ? { ...x, completed: !t.completed } : x)) }
                    : prev,
                );
                void toggleTask(t.id, !t.completed);
              }}
              className="min-h-[52px] flex-row items-center gap-item rounded-card bg-card px-inset py-item"
            >
              <SymbolView
                {...symbolProps(t.completed ? "checkmark.circle" : ("circle" as never))}
                size={24}
                tintColor={t.completed ? c.primary : c.mutedForeground}
              />
              <View className="flex-1">
                <Text className={`text-base font-medium ${t.completed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {t.title}
                </Text>
                <Text className="text-xs text-muted-foreground">{t.taskDate}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {isSignedIn ? (
        <Button variant="tinted" className="min-h-[48px]" onPress={() => router.push({ pathname: "/homework-edit", params: { id: hw.id } })}>
          Ändra läxa och pluggpass
        </Button>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => void handleDelete()}
        className="min-h-[48px] items-center justify-center rounded-control bg-card px-4"
      >
        <Text className="text-base font-semibold text-destructive">Ta bort läxa</Text>
      </Pressable>
    </ScrollView>
  );
}