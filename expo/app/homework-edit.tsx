import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/app/Chip";
import { DateField } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import {
  createStudyTask,
  deleteStudyTask,
  getHomework,
  updateHomework,
  updateStudyTask,
  type GetHomeworkOutput,
} from "@/lib/api.gen";
import { HOMEWORK_TYPE_OPTIONS, SUBJECT_OPTIONS, type HomeworkType, type SubjectKey } from "@/lib/homework-labels";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { isoDate, useAppStore } from "@/lib/store";
import { fromIso, toIso } from "@/lib/weekdays";

type Session = GetHomeworkOutput["tasks"][number];

/** Change a homework and its study sessions, as on the web. */
export default function HomeworkEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { refresh } = useAppStore();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<SubjectKey>("other");
  const [homeworkType, setHomeworkType] = useState<HomeworkType>("inlamning");
  const [dueDate, setDueDate] = useState(isoDate(0));
  const [description, setDescription] = useState("");
  const [sessions, setSessions] = useState<Session[]>([]);
  // Sessions changed here are sent when the person saves.
  const [dirty, setDirty] = useState<Record<string, true>>({});
  const [removed, setRemoved] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let alive = true;
    getHomework({ id })
      .then((data) => {
        if (!alive) return;
        setTitle(data.homework.title);
        setSubject((SUBJECT_OPTIONS.find((s) => s.key === data.homework.subject)?.key ?? "other") as SubjectKey);
        setHomeworkType(data.homework.homeworkType === "forhor" ? "forhor" : "inlamning");
        setDueDate(data.homework.dueDate);
        setDescription(data.homework.description ?? "");
        setSessions(data.tasks);
        setLoaded(true);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const patchSession = (sid: string, patch: Partial<Session>) => {
    setSessions((prev) => prev.map((s) => (s.id === sid ? { ...s, ...patch } : s)));
    setDirty((prev) => ({ ...prev, [sid]: true }));
  };

  const addSession = () => {
    setSessions((prev) => [
      ...prev,
      { id: `new-${Date.now()}`, title: title.trim() || "Pluggpass", taskDate: isoDate(0), snoozedUntil: null, completed: false },
    ]);
  };

  const removeSession = (sid: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sid));
    if (!sid.startsWith("new-")) setRemoved((prev) => [...prev, sid]);
  };

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!id) return;
    if (!trimmed) return setFormError("Läxan behöver ett namn.");
    if (sessions.some((s) => !s.title.trim())) return setFormError("Varje pluggpass behöver ett namn.");
    if (sessions.some((s) => s.taskDate > dueDate)) return setFormError("Ett pluggpass ligger efter läxans datum.");
    setFormError(null);
    setSaving(true);
    try {
      await updateHomework({ id, title: trimmed, subject, homeworkType, dueDate, description: description.trim() || null });
      for (const sid of removed) await deleteStudyTask({ id: sid });
      for (const s of sessions) {
        if (s.id.startsWith("new-")) await createStudyTask({ homeworkId: id, title: s.title.trim(), taskDate: s.taskDate });
        else if (dirty[s.id]) await updateStudyTask({ id: s.id, title: s.title.trim(), taskDate: s.taskDate });
      }
      await refresh();
      success();
      toast.show({ message: "Läxan ändrades" });
      // Back past the homework's page, which still shows the old values.
      router.dismiss(2);
    } catch {
      setFormError("Kunde inte spara ändringarna just nu.");
    } finally {
      setSaving(false);
    }
  };

  if (failed) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background p-group">
        <Text className="text-base font-semibold text-foreground">Kunde inte hämta läxan</Text>
        <Button variant="tinted" onPress={() => router.back()}>
          Tillbaka
        </Button>
      </View>
    );
  }
  if (!loaded) {
    return (
      <View className="flex-1 gap-item bg-background p-margin">
        <View className="h-14 rounded-card bg-muted" />
        <View className="h-24 rounded-card bg-muted" />
        <View className="h-14 rounded-card bg-muted" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: 20, paddingBottom: insets.bottom + 32, gap: 16 }}
      >
        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Läxa</Text>
          <Input accessibilityLabel="Läxans namn" value={title} onChangeText={setTitle} maxLength={160} />
          <Input
            accessibilityLabel="Beskrivning"
            placeholder="Beskrivning (valfritt)"
            value={description}
            onChangeText={setDescription}
            maxLength={1000}
            multiline
          />
        </View>

        <View className="flex-row gap-stack">
          {HOMEWORK_TYPE_OPTIONS.map((t) => (
            <View key={t.key} className="flex-1">
              <Chip label={t.label} active={homeworkType === t.key} onPress={() => setHomeworkType(t.key)} />
            </View>
          ))}
        </View>

        <View className="flex-row flex-wrap gap-stack">
          {SUBJECT_OPTIONS.map((s) => (
            <Chip key={s.key} label={s.label} active={subject === s.key} onPress={() => setSubject(s.key)} wide />
          ))}
        </View>

        <View className="rounded-card bg-card px-inset py-stack">
          <DateField label="Klar senast" value={fromIso(dueDate)} onChange={(d) => setDueDate(toIso(d))} />
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Pluggpass</Text>
          {sessions.map((s, idx) => (
            <View key={s.id} className="gap-stack rounded-card bg-card p-inset">
              <Input
                accessibilityLabel={`Pluggpass ${idx + 1}`}
                value={s.title}
                onChangeText={(text) => patchSession(s.id, { title: text })}
                maxLength={160}
              />
              <DateField label="Dag" value={fromIso(s.taskDate)} onChange={(d) => patchSession(s.id, { taskDate: toIso(d) })} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Ta bort pluggpass ${idx + 1}`}
                onPress={() => removeSession(s.id)}
                className="min-h-[44px] justify-center self-start"
              >
                <Text className="text-sm font-semibold text-destructive">Ta bort passet</Text>
              </Pressable>
            </View>
          ))}
          <Button variant="tinted" onPress={addSession} className="min-h-[48px]">
            Lägg till pluggpass
          </Button>
        </View>

        {formError ? <Text className="text-sm text-destructive">{formError}</Text> : null}

        <Button disabled={saving} onPress={() => void handleSave()} className="min-h-[52px]">
          {saving ? "Sparar..." : "Spara ändringar"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
