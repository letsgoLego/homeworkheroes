import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Owl } from "@/components/app/Owl";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { FREE_HOMEWORK_LIMIT } from "@/lib/premium";
import { useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const BENEFITS = [
  "Obegränsat antal aktiva läxor per barn",
  "Gäller hela familjen – alla barn och vuxna",
  "Samma Premium i appen och på webben",
];

export default function PremiumScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { isSignedIn, isPremium, role, refresh } = useAppStore();
  const [checking, setChecking] = useState(false);

  const handleRefresh = async () => {
    setChecking(true);
    try {
      await refresh();
      toast.show({ message: "Familjens plan är uppdaterad" });
    } catch {
      toast.show({ message: "Kunde inte hämta familjens plan just nu" });
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 40, gap: 20 }}
    >
      <View className="items-center gap-item pt-2">
        <Owl mood={isPremium ? "happy" : "cheer"} size={112} />
        <Text className="text-center text-2xl font-bold text-foreground">Läxhjälp Premium</Text>
        <Text className="text-center text-base text-muted-foreground">
          Plats för alla läxor, prov och inlämningar – för hela familjen.
        </Text>
      </View>

      <View className="gap-item rounded-card bg-card p-inset">
        {BENEFITS.map((line) => (
          <View key={line} className="flex-row items-center gap-item">
            <SymbolView {...symbolProps("checkmark.circle.fill")} size={22} tintColor={c.primary} />
            <Text className="flex-1 text-base text-foreground">{line}</Text>
          </View>
        ))}
        <Text className="pt-1 text-sm text-muted-foreground">
          Gratisplanen rymmer {FREE_HOMEWORK_LIMIT} aktiva läxor per barn. Allt annat i appen ingår redan.
        </Text>
      </View>

      {isPremium ? (
        <View testID="premium-active" className="gap-1 rounded-card bg-primary/15 p-inset">
          <Text className="text-lg font-bold text-foreground">Ni har Premium</Text>
          <Text className="text-sm text-muted-foreground">Lägg till hur många läxor ni vill, för alla barn.</Text>
        </View>
      ) : !isSignedIn ? (
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-base text-foreground">Logga in på familjekontot för att se er plan.</Text>
          <Button className="min-h-[52px]" onPress={() => router.push("/login")}>
            Logga in
          </Button>
        </View>
      ) : role === "child" ? (
        <View testID="premium-ask-parent" className="gap-1 rounded-card bg-accent/15 p-inset">
          <Text className="text-lg font-bold text-foreground">Be en vuxen i familjen</Text>
          <Text className="text-sm text-muted-foreground">
            Premium skaffas av en förälder och gäller sedan dig också.
          </Text>
        </View>
      ) : (
        <View testID="premium-purchase" className="gap-item rounded-card bg-accent/15 p-inset">
          <Text className="text-lg font-bold text-foreground">Köp i appen öppnar inom kort</Text>
          <Text className="text-sm text-muted-foreground">
            Har familjen redan Premium gäller det här också. Tryck på knappen så hämtas er plan på nytt.
          </Text>
          <Button variant="tinted" className="min-h-[52px]" disabled={checking} onPress={() => void handleRefresh()}>
            {checking ? "Hämtar..." : "Vi har redan Premium"}
          </Button>
        </View>
      )}
    </ScrollView>
  );
}
