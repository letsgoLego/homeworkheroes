import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, sendHelpQuestion } from "@/lib/api.gen";
import { success } from "@/lib/haptics";

/** A parent's question to the people behind Läxhjälp; the answer comes by email. */
export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const send = async () => {
    if (message.trim().length < 3) return setFormError("Skriv några ord om vad du behöver hjälp med.");
    setFormError(null);
    setSending(true);
    try {
      await sendHelpQuestion({ message: message.trim() });
      success();
      toast.show({ message: "Tack! Vi svarar till din e-post så snart vi kan." });
      router.back();
    } catch (e) {
      setFormError(e instanceof ApiError && (e.status === 429 || e.status === 403) ? e.message : "Kunde inte skicka frågan just nu.");
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        <Text className="text-base text-foreground">Fråga om vad som helst i appen. Svaret kommer till din e-post.</Text>
        <Input
          autoFocus
          accessibilityLabel="Din fråga"
          placeholder="Vad undrar du över?"
          value={message}
          onChangeText={setMessage}
          multiline
          maxLength={2000}
        />
        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
        <Button disabled={sending} onPress={() => void send()} className="min-h-[52px]">
          {sending ? "Skickar..." : "Skicka frågan"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
