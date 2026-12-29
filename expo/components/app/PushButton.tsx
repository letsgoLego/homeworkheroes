import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { tempo } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// How far the face sits above its lower edge, and how far it travels when pressed.
const DEPTH = 4;

interface PushButtonProps {
  label: string;
  onPress: () => void;
  /** "primary" is the one main action on a screen; "quiet" sits beside it. */
  tone?: "primary" | "quiet";
  icon?: SFSymbol;
  accessibilityLabel?: string;
  className?: string;
}

/** A button with a lower edge that the face sinks onto when pressed, with a light tick. */
export function PushButton({ label, onPress, tone = "quiet", icon, accessibilityLabel, className }: PushButtonProps) {
  const c = useThemeColors();
  const down = useSharedValue(0);
  const face = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * DEPTH }] }));
  const primary = tone === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPressIn={() => {
        tick();
        down.value = withSpring(1, { dampingRatio: 1, duration: tempo.press / 2 });
      }}
      onPressOut={() => {
        down.value = withSpring(0, { dampingRatio: 1, duration: tempo.press });
      }}
      onPress={onPress}
      className={cn("min-h-[52px]", className)}
    >
      <View className={cn("rounded-card", primary ? "bg-primary-pressed" : "bg-edge")} style={{ paddingBottom: DEPTH }}>
        <Animated.View style={face}>
          <View
            className={cn(
              "min-h-[48px] flex-row items-center justify-center gap-inline rounded-card px-2",
              primary ? "bg-primary" : "bg-secondary",
            )}
          >
            {icon ? <SymbolView {...symbolProps(icon)} size={16} tintColor={primary ? c.primaryForeground : c.primary} /> : null}
            <Text className={cn("text-sm font-bold", primary ? "text-primary-foreground" : "text-foreground")}>{label}</Text>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  );
}
