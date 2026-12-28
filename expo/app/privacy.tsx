import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        ...readable,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: insets.bottom + 40,
        gap: 16,
      }}
    >
      <View className="gap-stack rounded-card bg-card p-inset">
        <Text className="text-xl font-bold text-foreground">Integritetspolicy för Läxhjälp</Text>
        <Text className="text-sm leading-6 text-muted-foreground">
          Läxhjälp sparar bara de uppgifter som behövs för att planera familjens läxor, prov, aktiviteter och packlistor.
          Vi visar inga annonser inne i mobilappen och delar inte familjens uppgifter med tredje part i marknadsföringssyfte.
        </Text>
        <Text className="text-sm leading-6 text-muted-foreground">
          Du kan när som helst ta bort ditt konto och tillhörande uppgifter direkt under fliken Familj → Ta bort mitt konto,
          eller kontakta oss på hello@laxhjalp.app.
        </Text>
        <Text className="text-sm leading-6 text-muted-foreground">
          Fullständig integritetspolicy finns alltid på https://laxhjalp.app/privacy.
        </Text>
      </View>
    </ScrollView>
  );
}