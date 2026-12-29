import * as Haptics from "expo-haptics";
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
  const { homeworks, tasks, childrenList, toggleTask, removeHomework } = useAppStore();

  const hw = homeworks.find((h) => h.id === id);
  const hwTasks = tasks.filter((t) => t.homeworkId === id);
  const child = childrenList.find((ch) => ch.id === hw?.childId);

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
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                void toggleTask(t.id);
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