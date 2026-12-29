import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, getNudgesRemaining, sendNudge } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { useAppStore } from "@/lib/store";

// The same three ready-made nudges as on the web.
const TONES = [
  { id: "snall" as const, label: "Snäll", preset: "Hej älskling, kom ihåg läxan idag 💚" },
  { id: "peppig" as const, label: "Peppig", preset: "Du fixar det här! 5 min så är du i mål 🔥" },
  { id: "bestamd" as const, label: "Bestämd", preset: "Dags att börja med läxan nu, tack!" },
];

/** A parent sends the child a short push about today's homework (at most two a day). */
export default function NudgeScreen() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList } = useAppStore();
  const child = childrenList.find((ch) => ch.id === childId);
  const [tone, setTone] = useState<(typeof TONES)[number]["id"]>("peppig");
  const [message, setMessage] = useState(TONES[1]?.preset ?? "");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!childId) return;
    let alive = true;
    getNudgesRemaining({ childId })
      .then((r) => {
        if (alive) setRemaining(r.remaining);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [childId]);

  const handleSend = async () => {
    const text = message.trim();
    if (!childId || !text) return setFormError("Skriv ett kort meddelande.");
    setFormError(null);
    setSending(true);
    try {
      const preset = TONES.find((t) => t.preset === text);
      const result = await sendNudge({ childId, tone: preset ? tone : "custom", message: text });
      success();
      toast.show({
        message: result.delivered ? "Puffen skickades" : "Puffen sparades, men barnets enhet har inga notiser på",
      });
      router.back();
    } catch (e) {
      setFormError(e instanceof ApiError && e.status === 429 ? e.message : "Kunde inte skicka puffen just nu.");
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
        <Text className="text-base text-foreground">
          {child ? `${child.name} får en notis på sin enhet.` : "Barnet får en notis på sin enhet."}
        </Text>
        <View className="flex-row flex-wrap gap-stack">
          {TONES.map((t) => (
            <Chip
              key={t.id}
              label={t.label}
              active={tone === t.id}
              onPress={() => {
                setTone(t.id);
                setMessage(t.preset);
              }}
              wide
            />
          ))}
        </View>
        <Input accessibilityLabel="Meddelande" value={message} onChangeText={setMessage} maxLength={200} multiline />
        {remaining !== null ? (
          <Text className="text-sm text-muted-foreground">
            {remaining > 0 ? `${remaining} ${remaining === 1 ? "puff" : "puffar"} kvar idag` : "Inga puffar kvar idag"}
          </Text>
        ) : null}
        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
        <Button disabled={sending || remaining === 0} onPress={() => void handleSend()} className="min-h-[52px]">
          {sending ? "Skickar..." : "Skicka puff"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
