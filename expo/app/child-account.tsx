import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Share, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createChildAccount, createChildLoginLink, resetChildPassword } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";

/** A child's own sign-in: a QR link for their device, a username and password, or a new password. */
export default function ChildAccountScreen() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, refresh } = useAppStore();
  const child = childrenList.find((ch) => ch.id === childId);
  const [link, setLink] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!child || !childId) {
    return (
      <View className="flex-1 items-center justify-center bg-background p-group">
        <Text className="text-base font-semibold text-foreground">Barnet hittades inte</Text>
      </View>
    );
  }

  const makeLink = async () => {
    setBusy(true);
    setFormError(null);
    try {
      const res = await createChildLoginLink({ childId });
      setLink(res.url);
      success();
      void refresh();
    } catch {
      setFormError("Kunde inte skapa länken just nu.");
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async () => {
    if (password.length < 6) return setFormError("Lösenordet behöver minst 6 tecken.");
    if (!child.hasAccount && !/^[a-z0-9._-]{3,30}$/.test(username.trim().toLowerCase())) {
      return setFormError("Användarnamnet behöver 3–30 tecken: a–z, siffror, punkt eller bindestreck.");
    }
    setBusy(true);
    setFormError(null);
    try {
      if (child.hasAccount) {
        await resetChildPassword({ childId, password });
        toast.show({ message: `Nytt lösenord sparat för ${child.name}` });
      } else {
        await createChildAccount({ childId, username: username.trim().toLowerCase(), password });
        toast.show({ message: `${child.name} kan nu logga in` });
        await refresh();
      }
      success();
      setPassword("");
    } catch (e) {
      setFormError(e instanceof ApiError && e.status === 409 ? e.message : "Kunde inte spara just nu.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-lg font-bold text-foreground">Koppla {child.name}s enhet</Text>
          <Text className="text-sm text-muted-foreground">
            Skanna koden med {child.name}s kamera. Länken loggar in utan lösenord, fungerar en gång och öppnar Läxhjälp i
            webbläsaren.
          </Text>
          {link ? (
            <View className="items-center gap-item">
              {/* A QR code is read against white, in both appearances. */}
              <View className="rounded-card bg-white p-inset dark:bg-white">
                <QRCode value={link} size={200} />
              </View>
              <Button variant="tinted" onPress={() => void Share.share({ message: link }).catch(() => {})}>
                Dela länken i stället
              </Button>
            </View>
          ) : (
            <Button disabled={busy} onPress={() => void makeLink()}>
              Visa QR-kod
            </Button>
          )}
        </View>

        <View className="gap-item rounded-card bg-card p-inset">
          <Text className="text-lg font-bold text-foreground">
            {child.hasAccount ? "Nytt lösenord" : "Användarnamn och lösenord"}
          </Text>
          <Text className="text-sm text-muted-foreground">
            {child.hasAccount
              ? `Välj ett nytt lösenord som ${child.name} loggar in med.`
              : `Med ett användarnamn kan ${child.name} logga in i appen på sin egen telefon.`}
          </Text>
          {child.hasAccount ? null : (
            <Input
              accessibilityLabel="Användarnamn"
              placeholder="Användarnamn"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={30}
            />
          )}
          <Input
            accessibilityLabel="Lösenord"
            placeholder="Lösenord (minst 6 tecken)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType="newPassword"
            maxLength={72}
          />
          {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
          <Button disabled={busy} onPress={() => void savePassword()}>
            {child.hasAccount ? "Spara nytt lösenord" : "Skapa inloggning"}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
