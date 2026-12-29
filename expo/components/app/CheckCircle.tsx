import { SymbolView } from "expo-symbols";
import { useEffect, useRef } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tempo, useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** The tick mark of a task: an empty ring, or a filled circle that pops in when the task gets done. */
export function CheckCircle({ checked, size = 30 }: { checked: boolean; size?: number }) {
  const c = useThemeColors();
  const reduce = useReduceMotion();
  const scale = useSharedValue(1);
  const before = useRef(checked);
  useEffect(() => {
    if (before.current === checked) return;
    before.current = checked;
    if (reduce) return;
    // Starts small and lands a little past full size: the pop of something getting done.
    scale.value = checked ? 0.6 : 0.85;
    scale.value = withSpring(1, { dampingRatio: checked ? 0.5 : 1, duration: tempo.card });
  }, [checked, reduce, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={pop}>
      <View
        className={checked ? "items-center justify-center bg-primary" : "border-2 border-muted-foreground/50"}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      >
        {checked ? <SymbolView {...symbolProps("checkmark")} size={size * 0.6} tintColor={c.primaryForeground} /> : null}
      </View>
    </Animated.View>
  );
}
