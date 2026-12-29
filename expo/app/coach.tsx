import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View, type FlatListInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, askPluggcoach, type AskPluggcoachOutput } from "@/lib/api.gen";
import { isSubjectKey, subjectLabel, typeLabel } from "@/lib/homework-labels";
import { success } from "@/lib/haptics";
import { isoDate, useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Card = AskPluggcoachOutput["card"];
type Msg = { id: string; role: "user" | "assistant"; text: string };

const MONTHS = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const DAYS = ["sön", "mån", "tis", "ons", "tors", "fre", "lör"];

function shortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${DAYS[d.getUTCDay()] ?? ""} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()] ?? ""}`;
}

export default function CoachScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ childId?: string }>();
  const { isSignedIn, childrenList, addHomework } = useAppStore();
  const [pickedChildId, setChildId] = useState(params.childId ?? "");
  // The family can finish loading after this screen opens, so resolve the child on every render.
  const childId = childrenList.find((ch) => ch.id === pickedChildId)?.id ?? childrenList[0]?.id ?? "";
  const [messages, setMessages] = useState<Msg[]>([]);
  const [card, setCard] = useState<Card | null>(null);
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const listRef = useRef<FlatListInstance>(null);

  const scrollToEnd = () => requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));

  const send = async (raw: string) => {
    const value = raw.trim();
    if (!value || thinking || !childId) return;
    const next: Msg[] = [...messages, { id: `m${messages.length}`, role: "user", text: value }];
    setMessages(next);
    setText("");
    setProblem(null);
    setThinking(true);
    scrollToEnd();
    try {
      const { card: answer } = await askPluggcoach({
        childId,
        today: isoDate(0),
        messages: next.slice(-12).map((m) => ({ role: m.role, text: m.text })),
        current: card,
      });
      setCard(answer);
      setMessages([
        ...next,
        {
          id: `m${next.length}`,
          role: "assistant",
          text: answer.question ?? (answer.ready ? "Klart! Allt är ifyllt." : "Berätta gärna mer."),
        },
      ]);
    } catch (e) {
      // Keep what they wrote so it can be sent again.
      setMessages(messages);
      setText(value);
      setProblem(
        e instanceof ApiError && (e.status === 429 || e.status === 402)
          ? e.message
          : "Pluggcoachen kunde inte svara just nu.",
      );
    } finally {
      setThinking(false);
      scrollToEnd();
    }
  };

  const canSave = !!card?.ready && !!card.title && !!card.dueDate && !thinking;

  const save = async () => {
    if (!card?.title || !card.dueDate) return;
    setSaving(true);
    setProblem(null);
    try {
      const plan = card.studyPlan.filter((p) => p.date <= (card.dueDate ?? ""));
      await addHomework({
        childId,
        title: card.title,
        subject: isSubjectKey(card.subject) ? card.subject : "other",
        homeworkType: card.homeworkType === "forhor" ? "forhor" : "inlamning",
        dueDate: card.dueDate,
        studyDates: plan.length > 0 ? plan.map((p) => p.date) : [isoDate(0)],
        ...(plan.length > 0 ? { studyPlan: plan } : {}),
        ...(card.description ? { description: card.description } : {}),
        ...(card.bringItems.length > 0 ? { bringToSchool: card.bringItems } : {}),
      });
      success();
      toast.show({ message: "Läxan sparades" });
      router.back();
    } catch (e) {
      setProblem(
        e instanceof ApiError && e.status === 402
          ? "Gratisgränsen på 3 aktiva läxor per barn är nådd."
          : "Kunde inte spara läxan just nu.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isSignedIn) {
    return (
      <View className="flex-1 justify-center gap-item bg-background px-margin" style={{ paddingBottom: insets.bottom + 32 }}>
        <SymbolView {...symbolProps("sparkles")} size={40} tintColor={c.primary} />
        <Text className="text-2xl font-bold text-foreground">Pluggcoachen</Text>
        <Text className="text-base text-muted-foreground">
          Beskriv läxan med egna ord, så fyller coachen i den, frågar efter det som saknas och lägger pluggpassen på
          lediga dagar. Coachen planerar för ert eget barn, så logga in på familjekontot först.
        </Text>
        <Button className="mt-stack min-h-[52px]" onPress={() => router.replace("/login")}>
          Logga in
        </Button>
      </View>
    );
  }

  const header = (
    <View className="gap-item pb-inset">
      {childrenList.length > 1 ? (
        <View className="flex-row flex-wrap gap-stack">
          {childrenList.map((ch) => {
            const active = ch.id === childId;
            return (
              <Pressable
                key={ch.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setChildId(ch.id)}
                className={`min-h-[44px] items-center justify-center rounded-full px-4 ${active ? "bg-primary" : "bg-secondary"}`}
              >
                <Text className={`text-sm font-semibold ${active ? "text-primary-foreground" : "text-foreground"}`}>
                  {ch.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {messages.length === 0 ? (
        <Text className="text-base text-muted-foreground">
          Berätta om läxan eller provet som du skulle säga det: vad det gäller, när det är och vad som ska kunna. Du kan
          också diktera med mikrofonen på tangentbordet.
        </Text>
      ) : null}
    </View>
  );

  const footer = (
    <View className="gap-item pt-item">
      {thinking ? (
        <View className="max-w-[70%] gap-stack self-start rounded-card bg-card p-inset" accessibilityLabel="Pluggcoachen tänker">
          <View className="h-3 w-40 rounded-full bg-muted" />
          <View className="h-3 w-24 rounded-full bg-muted" />
        </View>
      ) : null}

      {!thinking && card && card.quickReplies.length > 0 ? (
        <View className="flex-row flex-wrap gap-stack">
          {card.quickReplies.map((reply) => (
            <Pressable
              key={reply}
              accessibilityRole="button"
              onPress={() => void send(reply)}
              className="min-h-[44px] items-center justify-center rounded-full bg-primary/15 px-4 active:bg-primary/20"
            >
              <Text className="text-sm font-semibold text-primary">{reply}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {card?.title ? (
        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-lg font-bold text-foreground">{card.title}</Text>
          <Text className="text-sm text-muted-foreground">
            {[
              card.subject ? subjectLabel(card.subject) : null,
              card.homeworkType ? typeLabel(card.homeworkType) : null,
              card.dueDate ? shortDate(card.dueDate) : "datum saknas",
            ]
              .filter(Boolean)
              .join(", ")}
          </Text>
          {card.description ? <Text className="text-sm text-foreground">{card.description}</Text> : null}
          {card.studyPlan.map((p) => (
            <View key={`${p.date}-${p.title}`} className="flex-row gap-item">
              <Text className="w-[84px] text-sm font-semibold text-primary">{shortDate(p.date)}</Text>
              <Text className="flex-1 text-sm text-foreground">{p.title}</Text>
            </View>
          ))}
          {card.bringItems.length > 0 ? (
            <Text className="text-sm text-muted-foreground">Ta med: {card.bringItems.join(", ")}</Text>
          ) : null}
          {canSave ? (
            <Button disabled={saving} className="mt-stack min-h-[52px]" onPress={() => void save()}>
              {saving ? "Sparar..." : "Spara läxa"}
            </Button>
          ) : null}
        </View>
      ) : null}

      {problem ? <Text className="text-sm text-destructive">{problem}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 96 : 0}
    >
      <FlatList
        ref={listRef}
        className="flex-1 bg-background"
        data={messages}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 20, gap: 8 }}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        renderItem={({ item }) => (
          <View
            className={`max-w-[85%] rounded-card px-inset py-item ${
              item.role === "user" ? "self-end bg-primary" : "self-start bg-card"
            }`}
          >
            <Text className={`text-base ${item.role === "user" ? "text-primary-foreground" : "text-foreground"}`}>
              {item.text}
            </Text>
          </View>
        )}
      />
      <View
        className="flex-row items-end gap-stack bg-background px-margin pt-stack"
        style={{ paddingBottom: insets.bottom + 8 }}
      >
        <Input
          className="max-h-[140px] flex-1"
          placeholder={messages.length === 0 ? "T.ex. Glosförhör i engelska på fredag" : "Svara eller ändra något..."}
          value={text}
          onChangeText={setText}
          multiline
          editable={!thinking}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Skicka"
          disabled={thinking || !text.trim()}
          onPress={() => void send(text)}
          className={`h-[44px] w-[44px] items-center justify-center rounded-full ${
            thinking || !text.trim() ? "bg-secondary" : "bg-primary active:bg-primary/90"
          }`}
        >
          <SymbolView
            {...symbolProps("paperplane")}
            size={20}
            tintColor={thinking || !text.trim() ? c.mutedForeground : c.primaryForeground}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
