import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";

/** A choice in a row of choices: the selected one carries the app's color. */
export function Chip({ label, active, onPress, wide }: { label: string; active: boolean; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full ${wide ? "px-4" : "px-3"} ${
        active ? "bg-primary" : "bg-secondary"
      }`}
    >
      <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>{label}</Text>
    </Pressable>
  );
}
