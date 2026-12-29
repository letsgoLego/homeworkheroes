import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Share, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CelebrationShots } from "@/components/app/Celebration";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { getYearReview, UNKNOWN_ENUM_VALUE, type GetYearReviewOutput } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { isoDate } from "@/lib/store";

type Slide = GetYearReviewOutput["students"][number]["slides"][number];

// One full-bleed color per card, the same in light and dark: the cards are posters.
const TONE: Record<Slide["tone"], string> = {
  teal: "bg-[#159a8e] dark:bg-[#159a8e]",
  coral: "bg-[#d9623f] dark:bg-[#d9623f]",
  sun: "bg-[#c98a12] dark:bg-[#c98a12]",
  violet: "bg-[#7353c9] dark:bg-[#7353c9]",
  green: "bg-[#2f9460] dark:bg-[#2f9460]",
  [UNKNOWN_ENUM_VALUE]: "bg-[#159a8e] dark:bg-[#159a8e]",
};

/** The Årsåterblick as a tap-through story; `edition` is "parent" or a child's id. */
export default function YearReviewScreen() {
  const { edition } = useLocalSearchParams<{ edition: string }>();
  const insets = useSafeAreaInsets();
  const [slides, setSlides] = useState<Slide[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let alive = true;
    getYearReview({ today: isoDate(0) })
      .then((r) => {
        if (!alive) return;
        const found = edition === "parent" ? r.parent : r.students.find((s) => s.childId === edition)?.slides;
        if (found && found.length > 0) setSlides(found);
        else setFailed(true);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [edition]);

  if (failed) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background p-group">
        <Text className="text-center text-base font-semibold text-foreground">Kunde inte hämta årsåterblicken</Text>
        <Button variant="tinted" onPress={() => router.back()}>
          Tillbaka
        </Button>
      </View>
    );
  }
  if (!slides) {
    return (
      <View className="flex-1 justify-center gap-item bg-background p-margin">
        <View className="h-10 w-2/3 rounded-card bg-muted" />
        <View className="h-24 rounded-card bg-muted" />
        <View className="h-10 w-1/2 rounded-card bg-muted" />
      </View>
    );
  }

  const slide = slides[Math.min(index, slides.length - 1)];
  if (!slide) return null;
  const last = index >= slides.length - 1;
  const go = (step: number) => {
    const next = Math.max(0, Math.min(slides.length - 1, index + step));
    if (next === index) return;
    if (next !== slides.length - 1) tick();
    setIndex(next);
  };
  const share = () => {
    const lines = [slide.kicker, slide.title, slide.body ?? "", ...slide.chips, "", "Små steg. Ett helt läxår. laxhjalp.app"];
    void Share.share({ message: lines.filter((l, i) => l || i === lines.length - 2).join("\n") }).catch(() => {});
  };

  return (
    <View className={`flex-1 ${TONE[slide.tone]}`} style={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}>
      {last && slides.length > 2 ? <CelebrationShots kind="stars" /> : null}
      <View className="flex-row gap-inline px-margin">
        {slides.map((s, i) => (
          <View key={s.key} className={`h-1 flex-1 rounded-full ${i <= index ? "bg-white" : "bg-white/30"}`} />
        ))}
      </View>
      <View className="flex-row justify-between px-margin pt-stack">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Föregående kort"
          disabled={index === 0}
          onPress={() => go(-1)}
          className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/20 px-4 active:opacity-70 ${index === 0 ? "opacity-0" : ""}`}
        >
          <Text className="text-sm font-bold text-white">Bakåt</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Stäng"
          onPress={() => router.back()}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-white/20 px-4 active:opacity-70"
        >
          <Text className="text-sm font-bold text-white">Stäng</Text>
        </Pressable>
      </View>

      <View className="flex-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nästa kort"
          onPress={() => go(1)}
          className="flex-1 justify-center gap-item px-margin"
        >
          <Text className="text-6xl" style={{ lineHeight: 76 }}>
            {slide.emoji}
          </Text>
          <Text className="text-sm font-bold uppercase text-white/80">{slide.kicker}</Text>
          <Text className="text-4xl font-extrabold text-white" style={{ lineHeight: 44 }}>
            {slide.title}
          </Text>
          {slide.body ? <Text className="text-lg font-semibold text-white/90">{slide.body}</Text> : null}
          {slide.chips.length > 0 ? (
            <View className="flex-row flex-wrap gap-stack pt-stack">
              {slide.chips.map((chip) => (
                <View key={chip} className="rounded-full bg-white/20 px-3 py-2">
                  <Text className="text-sm font-bold text-white">{chip}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {last ? (
            <View className="self-start rounded-full bg-white/20 px-4 py-2">
              <Text className="text-lg font-extrabold text-white">laxhjalp.app</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {last ? (
        <View className="px-margin">
          <Pressable
            accessibilityRole="button"
            onPress={share}
            className="min-h-[52px] items-center justify-center rounded-full bg-white active:opacity-80"
          >
            <Text className="text-base font-bold text-black">Dela med vänner</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
