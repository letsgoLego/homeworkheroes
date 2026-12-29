import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, createFamily, joinFamily } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";

/** A new account either starts a family or joins one with the code a partner shares. */
export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { refresh } = useAppStore();
  const [path, setPath] = useState<"create" | "join">("create");
  const [familyName, setFamilyName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    setFormError(null);
    if (path === "create" && !familyName.trim()) return setFormError("Skriv vad familjen heter.");
    const cleanCode = code.trim().toLowerCase();
    if (path === "join" && !/^[a-f0-9]{8,16}$/.test(cleanCode)) {
      return setFormError("Koden består av 16 tecken (a–f och 0–9).");
    }
    setBusy(true);
    try {
      if (path === "create") {
        await createFamily({ name: familyName.trim() });
        toast.show({ message: "Familjen är skapad. Lägg till era barn." });
      } else {
        const joined = await joinFamily({ code: cleanCode });
        toast.show({ message: `Du är med i ${joined.familyName}` });
      }
      success();
      await refresh();
      router.replace("/family");
    } catch (e) {
      setFormError(
        e instanceof ApiError && (e.status === 404 || e.status === 409)
          ? e.message
          : path === "create"
            ? "Kunde inte skapa familjen just nu."
            : "Kunde inte gå med i familjen just nu.",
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
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        <Text className="text-2xl font-bold text-foreground">Välkommen till Läxhjälp</Text>
        <Text className="text-base text-muted-foreground">
          Börja med att skapa er familj, eller gå med i en som din partner redan har skapat.
        </Text>
        <View className="flex-row gap-stack">
          <View className="flex-1">
            <Chip label="Skapa familj" active={path === "create"} onPress={() => setPath("create")} />
          </View>
          <View className="flex-1">
            <Chip label="Gå med i familj" active={path === "join"} onPress={() => setPath("join")} />
          </View>
        </View>
        {path === "create" ? (
          <Input placeholder="T.ex. Familjen Lind" value={familyName} onChangeText={setFamilyName} maxLength={60} />
        ) : (
          <Input
            placeholder="Inbjudningskod"
            value={code}
            onChangeText={setCode}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={16}
          />
        )}
        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
        <Button disabled={busy} onPress={() => void submit()} className="min-h-[52px]">
          {busy ? "Vänta..." : path === "create" ? "Skapa familj" : "Gå med"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
