import { useEffect } from "react";
import { Modal, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CelebrationShots } from "@/components/app/Celebration";
import { Owl } from "@/components/app/Owl";
import { Button } from "@/components/ui/Button";
import { clearCelebration } from "@/lib/celebrate";
import { Text } from "@/components/ui/Text";

/** The celebration when a child has finished everything planned for today. */
export function PerfectDay({ name, streak, onClose }: { name: string | null; streak: number; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const open = name !== null;
  // The splash has fireworks of its own; the confetti for the last tick stops underneath it.
  useEffect(() => {
    if (open) clearCelebration();
  }, [open]);
  return (
    <Modal visible={name !== null} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View
        className="flex-1 items-center justify-center gap-item bg-primary px-group"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}
      >
        {/* A light disc: the owl is teal like the ground behind it. */}
        <View className="h-[200px] w-[200px] items-center justify-center rounded-full bg-background">
          <Owl mood="happy" size={160} />
        </View>
        <Text className="text-center text-4xl font-extrabold text-primary-foreground" style={{ lineHeight: 44 }}>
          Perfekt dag!
        </Text>
        <Text className="text-center text-lg font-semibold text-primary-foreground">
          {name ? `${name} har gjort allt som var planerat idag.` : ""}
        </Text>
        {streak > 1 ? (
          <View className="rounded-full bg-background/20 px-4 py-2">
            <Text className="text-base font-bold text-primary-foreground">{streak} dagar i rad</Text>
          </View>
        ) : null}
        <Button variant="tinted" className="mt-group min-h-[52px] self-stretch bg-background" onPress={onClose}>
          Fortsätt
        </Button>
        {name !== null ? <CelebrationShots kind="big" /> : null}
      </View>
    </Modal>
  );
}
