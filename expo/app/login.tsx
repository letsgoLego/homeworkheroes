import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function LoginScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { isSignedIn, familyName } = useAppStore();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        ...readable,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: insets.bottom + 40,
        gap: 20,
      }}
    >
      <View className="items-center gap-item rounded-card bg-card p-group">
        <SymbolView {...symbolProps("person.circle")} size={52} tintColor={c.primary} />
        <Text className="text-center text-2xl font-bold text-foreground">
          {isSignedIn ? familyName : "Logga in på Läxhjälp"}
        </Text>
        <Text className="text-center text-base text-muted-foreground">
          {isSignedIn
            ? "Du är inloggad och synkad med familjens läxor, packlista och aktiviteter."
            : "Använd samma familjekonto som på laxhjalp.app för att se era riktiga läxor, barn och påminnelser."}
        </Text>
      </View>

      {!isSignedIn ? (
        <View className="gap-stack rounded-card bg-secondary p-inset">
          <Text className="text-sm font-semibold text-foreground">Koppling till familjekontot förbereds</Text>
          <Text className="text-sm text-muted-foreground">
            Mobilappens säkra inloggningsklient skapas automatiskt vid nästa steg, därefter kan du logga in direkt med e-post, Google eller Apple.
          </Text>
        </View>
      ) : null}

      <Button variant="tinted" onPress={() => router.back()}>
        Tillbaka till appen
      </Button>
    </ScrollView>
  );
}