import { router } from "expo-router";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { subjectLabel, typeLabel } from "@/lib/homework-labels";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { shortDay } from "@/lib/weekdays";

/** Homework a parent has sent: the child opens one and picks the days; a parent sees what is waiting. */
export default function InboxScreen() {
  const insets = useSafeAreaInsets();
  const { inbox, role, selectedChildId } = useAppStore();
  const items = selectedChildId ? inbox.filter((i) => i.childId === selectedChildId) : inbox;

  return (
    <FlatList
      className="flex-1 bg-background"
      data={items}
      keyExtractor={(i) => i.id}
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 12 }}
      ListEmptyComponent={
        <Text className="text-sm text-muted-foreground">
          Inget väntar. När en förälder skickar en läxa hamnar den här tills dagarna är valda.
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Planera ${item.title}`}
          onPress={() => router.push({ pathname: "/inbox-plan", params: { id: item.id } })}
          className="gap-inline rounded-card bg-card px-inset py-item active:opacity-80"
        >
          <Text className="text-xs font-semibold uppercase text-primary">
            {subjectLabel(item.subject)} · {typeLabel(item.homeworkType)}
          </Text>
          <Text className="text-base font-semibold text-foreground">{item.title}</Text>
          <Text className="text-sm text-muted-foreground">
            {item.childName} · klar senast {shortDay(item.dueDate)}
          </Text>
          <Text className="pt-inline text-sm font-semibold text-primary">
            {role === "child" ? "Välj dagar" : "Väntar på att barnet väljer dagar – eller planera själv"}
          </Text>
        </Pressable>
      )}
    />
  );
}
