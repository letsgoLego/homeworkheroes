import * as Haptics from "expo-haptics";

import { celebrate } from "@/lib/celebrate";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { getWeather, UNKNOWN_ENUM_VALUE, type GetWeatherOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const SOURCE_LABEL: Record<string, string> = {
  homework: "Till läxa",
  activity: "Aktivitet",
  recurring: "Skolschema",
  [UNKNOWN_ENUM_VALUE]: "Övrigt",
};

export default function PackScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { packItems, packLabel, packDate, packedIds, togglePacked, selectedChildId, isSignedIn } = useAppStore();

  // The forecast for the school day, with what to bring; left out quietly when it cannot be fetched.
  const [weather, setWeather] = useState<GetWeatherOutput | null>(null);
  useEffect(() => {
    if (!isSignedIn) return;
    let alive = true;
    getWeather({ date: packDate })
      .then((w) => {
        if (alive) setWeather(w);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isSignedIn, packDate]);

  const items = useMemo(
    () => (selectedChildId ? packItems.filter((p) => p.childId === selectedChildId) : packItems),
    [packItems, selectedChildId],
  );
  const doneCount = items.filter((i) => packedIds.includes(i.id)).length;

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 32,
          gap: 12,
        }}
        ListHeaderComponent={
          <View className="gap-stack pb-item">
            <Text className="text-2xl font-bold text-foreground">
              {items.length === 0
                ? "Väskan är redo"
                : doneCount === items.length
                  ? "Allt är packat!"
                  : `${doneCount} av ${items.length} packade`}
            </Text>
            <Text className="text-sm text-muted-foreground">
              Till skolan {packLabel}: saker från aktiviteter, läxor och återkommande skolschema.
            </Text>
            {weather ? (
              <View className="flex-row items-center gap-item rounded-card bg-card px-inset py-item">
                <Text className="text-2xl">{weather.icon}</Text>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">{weather.temperature}° {packLabel}</Text>
                  <Text className="text-sm text-muted-foreground">{weather.tip}</Text>
                </View>
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/pack-items")}
              className="min-h-[44px] flex-row items-center gap-inline self-start"
            >
              <SymbolView {...symbolProps("plus.circle")} size={18} tintColor={c.primary} />
              <Text className="text-sm font-semibold text-primary">Återkommande packsaker</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center gap-item rounded-card bg-card p-group">
            <SymbolView {...symbolProps("checklist")} size={40} tintColor={c.primary} />
            <Text className="text-center text-base font-semibold text-foreground">Inget extra att packa {packLabel}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const packed = packedIds.includes(item.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: packed }}
              onPress={() => {
                if (packed) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // The last thing into the bag gets confetti; the others a firm tap.
                else if (packItems.every((p) => p.id === item.id || packedIds.includes(p.id))) celebrate("task");
                else void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                togglePacked(item.id);
              }}
              className="min-h-[56px] flex-row items-center gap-item rounded-card bg-card px-inset py-item active:opacity-80"
            >
              <SymbolView
                {...symbolProps(packed ? "checkmark.circle" : ("circle" as never))}
                size={26}
                tintColor={packed ? c.primary : c.mutedForeground}
              />
              <View className="flex-1">
                <Text className={`text-base font-semibold ${packed ? "text-muted-foreground line-through" : "text-foreground"}`}>
                  {item.label}
                </Text>
                <Text className="text-sm text-muted-foreground">
                  {item.childName} · {SOURCE_LABEL[item.source] ?? "Övrigt"}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}