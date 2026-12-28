import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { isoDate, useAppStore } from "@/lib/store";

const SUBJECTS = ["Matematik", "Svenska", "Engelska", "NO", "SO", "Annat"];
const TYPES: { key: "homework" | "exam" | "submission"; label: string }[] = [
  { key: "homework", label: "Läxa" },
  { key: "exam", label: "Prov" },
  { key: "submission", label: "Inlämning" },
];

export default function AddHomeworkScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { childrenList, addHomework } = useAppStore();
  const [childId, setChildId] = useState(childrenList[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Matematik");
  const [homeworkType, setHomeworkType] = useState<"homework" | "exam" | "submission">("homework");
  const [dueOffset, setDueOffset] = useState(2);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError("Skriv vad läxan eller provet handlar om.");
      return;
    }
    if (!childId) {
      setFormError("Välj vilket barn läxan gäller.");
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      const dueDate = isoDate(dueOffset);
      const studyDates = homeworkType === "exam" && dueOffset >= 3 ? [isoDate(0), isoDate(1), isoDate(dueOffset - 1)] : [isoDate(0)];
      await addHomework({ childId, title: trimmed, subject, homeworkType, dueDate, studyDates });
      toast.show({ message: "Läxan sparades" });
      router.back();
    } catch {
      setFormError("Kunde inte spara läxan just nu.");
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
        {childrenList.length > 0 ? (
          <View className="gap-stack">
            <Text className="text-xs font-semibold uppercase text-muted-foreground">Barn</Text>
            <View className="flex-row flex-wrap gap-stack">
              {childrenList.map((ch) => {
                const active = ch.id === childId;
                return (
                  <Pressable
                    key={ch.id}
                    accessibilityRole="button"
                    onPress={() => setChildId(ch.id)}
                    className={`min-h-[44px] items-center justify-center rounded-full px-4 ${
                      active ? "bg-primary" : "bg-secondary"
                    }`}
                  >
                    <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                      {ch.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Typ</Text>
          <View className="flex-row gap-stack">
            {TYPES.map((t) => {
              const active = homeworkType === t.key;
              return (
                <Pressable
                  key={t.key}
                  accessibilityRole="button"
                  onPress={() => setHomeworkType(t.key)}
                  className={`min-h-[44px] flex-1 items-center justify-center rounded-control ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Vad ska tränas på?</Text>
          <Input
            placeholder="T.ex. Engelska glosor kapitel 5"
            value={title}
            onChangeText={setTitle}
            autoFocus
          />
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Ämne</Text>
          <View className="flex-row flex-wrap gap-stack">
            {SUBJECTS.map((s) => {
              const active = subject === s;
              return (
                <Pressable
                  key={s}
                  accessibilityRole="button"
                  onPress={() => setSubject(s)}
                  className={`min-h-[44px] items-center justify-center rounded-full px-4 ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {s}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Klar om</Text>
          <View className="flex-row gap-stack">
            {[
              { days: 1, label: "I morgon" },
              { days: 2, label: "Om 2 dagar" },
              { days: 4, label: "Om 4 dagar" },
              { days: 7, label: "Om 1 vecka" },
            ].map((opt) => {
              const active = dueOffset === opt.days;
              return (
                <Pressable
                  key={opt.days}
                  accessibilityRole="button"
                  onPress={() => setDueOffset(opt.days)}
                  className={`min-h-[44px] flex-1 items-center justify-center rounded-control px-2 ${
                    active ? "bg-primary" : "bg-secondary"
                  }`}
                >
                  <Text className={`text-xs font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}

        <Button disabled={saving} onPress={() => void handleSave()} className="mt-stack min-h-[52px]">
          {saving ? "Sparar..." : "Spara läxa"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}