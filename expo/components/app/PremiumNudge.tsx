import { router } from "expo-router";
import { View } from "react-native";

import { Owl } from "@/components/app/Owl";
import { PushButton } from "@/components/app/PushButton";
import { Text } from "@/components/ui/Text";
import { FREE_HOMEWORK_LIMIT } from "@/lib/premium";

/** Shown where the free plan's homework limit stops an add: says why, and leads to Premium. */
export function PremiumNudge({ childName }: { childName?: string | undefined }) {
  return (
    <View testID="premium-nudge" className="gap-item rounded-card bg-accent/15 p-inset">
      <View className="flex-row items-center gap-item">
        <Owl mood="curious" size={56} />
        <View className="flex-1 gap-1">
          <Text className="text-base font-bold text-foreground">
            {childName ? `${childName} har ${FREE_HOMEWORK_LIMIT} aktiva läxor` : `${FREE_HOMEWORK_LIMIT} aktiva läxor per barn`}
          </Text>
          <Text className="text-sm text-muted-foreground">
            Det är gränsen på gratisplanen. Bocka av en läxa först, eller skaffa Premium och lägg till hur många ni vill.
          </Text>
        </View>
      </View>
      <PushButton tone="primary" icon="crown" label="Se Premium" onPress={() => router.push("/premium")} />
    </View>
  );
}
