import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { useAppStore } from "@/lib/store";
import { signIn, signOut } from "@/lib/supabase-auth";

/** Children sign in with a username; their account is that name at the child domain, as on the web. */
function toEmail(value: string): string {
  const clean = value.trim().toLowerCase();
  return clean.includes("@") ? clean : `${clean}@laxhjalpen.child`;
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { isSignedIn, familyName } = useAppStore();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async () => {
    if (!name.trim() || !password) {
      setProblem("Fyll i både e-post eller användarnamn och lösenord.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await signIn(toEmail(name), password);
      router.back();
    } catch (e) {
      const message = e instanceof Error ? e.message.toLowerCase() : "";
      setProblem(
        message.includes("invalid login")
          ? "Fel e-post, användarnamn eller lösenord."
          : message.includes("not confirmed")
            ? "Bekräfta din e-post först – kolla inkorgen."
            : "Kunde inte logga in just nu. Försök igen.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 40,
          gap: 12,
        }}
      >
        {isSignedIn ? (
          <>
            <Text className="text-2xl font-bold text-foreground">{familyName}</Text>
            <Text className="pb-item text-base text-muted-foreground">
              Du är inloggad och ser familjens riktiga läxor, packlista och aktiviteter.
            </Text>
            <Button
              variant="tinted"
              disabled={busy}
              onPress={() => {
                setBusy(true);
                void signOut().finally(() => {
                  setBusy(false);
                  router.back();
                });
              }}
            >
              Logga ut
            </Button>
          </>
        ) : (
          <>
            <Text className="text-2xl font-bold text-foreground">Logga in på Läxhjälp</Text>
            <Text className="pb-item text-base text-muted-foreground">
              Samma konto som på laxhjalp.app. Barn loggar in med sitt användarnamn.
            </Text>
            <View className="gap-stack">
              <Text className="text-sm font-semibold text-foreground">E-post eller användarnamn</Text>
              <Input
                accessibilityLabel="E-post eller användarnamn"
                value={name}
                onChangeText={setName}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="username"
                autoComplete="username"
                placeholder="namn@exempel.se"
              />
            </View>
            <View className="gap-stack">
              <Text className="text-sm font-semibold text-foreground">Lösenord</Text>
              <Input
                accessibilityLabel="Lösenord"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType="password"
                autoComplete="current-password"
                onSubmitEditing={() => void submit()}
              />
            </View>
            {problem ? <Text className="text-sm text-destructive">{problem}</Text> : null}
            {!isBackendAvailable() ? (
              <Text className="text-sm text-muted-foreground">Inloggning går inte att nå i den här visningen.</Text>
            ) : null}
            <Button disabled={busy} className="mt-stack min-h-[52px]" onPress={() => void submit()}>
              {busy ? "Loggar in..." : "Logga in"}
            </Button>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
