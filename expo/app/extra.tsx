import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { AFTER_SHEET, celebrate } from "@/lib/celebrate";
import { useAppStore } from "@/lib/store";

/** A small one-off task for today, like "Extra" on the web. */
export default function AddExtraScreen() {
  const insets = useSafeAreaInsets();
  const { childrenList, selectedChildId, addExtraTask } = useAppStore();
  const [childId, setChildId] = useState(selectedChildId ?? childrenList[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) return setFormError("Skriv vad som ska göras.");
    if (!childId) return setFormError("Välj vilket barn uppgiften gäller.");
    setFormError(null);
    setSaving(true);
    try {
      await addExtraTask(childId, trimmed);
      celebrate("task", AFTER_SHEET);
      router.back();
    } catch {
      setFormError("Kunde inte spara uppgiften just nu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        {childrenList.length > 1 ? (
          <View className="flex-row flex-wrap gap-stack">
            {childrenList.map((ch) => (
              <Chip key={ch.id} label={ch.name} active={ch.id === childId} onPress={() => setChildId(ch.id)} wide />
            ))}
          </View>
        ) : null}
        <Input
          autoFocus
          placeholder="T.ex. Lämna in lappen"
          value={title}
          onChangeText={setTitle}
          maxLength={160}
          returnKeyType="done"
          onSubmitEditing={() => void handleSave()}
        />
        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}
        <Button disabled={saving} onPress={() => void handleSave()} className="min-h-[52px]">
          {saving ? "Sparar..." : "Lägg till för idag"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
