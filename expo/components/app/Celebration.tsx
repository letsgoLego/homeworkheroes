import { useEffect, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";

import { Burst } from "@/components/ui/Burst";
import { onCelebrate, type CelebrationKind } from "@/lib/celebrate";
import { pop, success, thump } from "@/lib/haptics";

// The web app's confetti colors, so both apps celebrate alike.
const CONFETTI = ["#2eb8a6", "#f97853", "#e6c229", "#9b59b6", "#3498db"];
const PARTY = [...CONFETTI, "#ff6b9d"];
const GOLD = ["#e6c229", "#f5d547", "#ffec6e", "#ffd700", "#fff3a0"];

type Shot = {
  /** Where it goes off, as fractions of the screen. */
  x: number;
  y: number;
  delay: number;
  buzz: () => void;
  shape?: "strip" | "star";
  palette: string[];
  count: number;
  spread: number;
  power: number;
  weight: number;
  glow?: boolean;
};

const star = { shape: "star" as const, palette: GOLD, spread: 6.28, power: 0.5, weight: 0.4 };
const rocket = { palette: PARTY, spread: 6.28, power: 0.75, weight: 0.7, glow: true };

const SHOTS: Record<CelebrationKind, Shot[]> = {
  task: [{ x: 0.5, y: 0.7, delay: 0, buzz: success, palette: CONFETTI, count: 50, spread: 1.3, power: 0.95, weight: 1 }],
  stars: [
    { ...star, x: 0.2, y: 0.3, delay: 0, buzz: pop, count: 26 },
    { ...star, x: 0.8, y: 0.3, delay: 200, buzz: pop, count: 26 },
    { ...star, x: 0.5, y: 0.14, delay: 400, buzz: success, count: 22 },
  ],
  big: [
    { ...rocket, x: 0.2, y: 0.34, delay: 0, buzz: thump, count: 60 },
    { ...rocket, x: 0.8, y: 0.28, delay: 250, buzz: pop, count: 60 },
    { ...rocket, x: 0.5, y: 0.2, delay: 550, buzz: success, count: 80 },
  ],
};

const LIFETIME = 3200;

function ShotView({ shot, width, height }: { shot: Shot; width: number; height: number }) {
  // A Burst fires when its trigger changes, so it mounts quiet and is set off after its delay.
  const [trigger, setTrigger] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => {
      shot.buzz();
      setTrigger(1);
    }, shot.delay + 30);
    return () => clearTimeout(id);
  }, [shot]);
  return (
    <Burst
      trigger={trigger}
      origin={{ x: shot.x * width, y: shot.y * height }}
      palette={shot.palette}
      count={shot.count}
      shape={shot.shape ?? "strip"}
      spread={shot.spread}
      power={shot.power}
      weight={shot.weight}
      glow={shot.glow ?? false}
      haptic={false}
    />
  );
}

/** One celebration filling its parent; it never takes touches. Mount it to play it. */
export function CelebrationShots({ kind }: { kind: CelebrationKind }) {
  const { width, height } = useWindowDimensions();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} testID={`celebration-${kind}`}>
      {SHOTS[kind].map((shot, i) => (
        <ShotView key={i} shot={shot} width={width} height={height} />
      ))}
    </View>
  );
}

/** Plays what `celebrate()` asks for, above every screen. Mounted once in the root layout. */
export function CelebrationHost() {
  const [round, setRound] = useState<{ id: number; kind: CelebrationKind } | null>(null);
  const count = useRef(0);
  useEffect(() => onCelebrate((kind) => setRound(kind ? { id: ++count.current, kind } : null)), []);
  useEffect(() => {
    if (!round) return;
    const id = setTimeout(() => setRound(null), LIFETIME);
    return () => clearTimeout(id);
  }, [round]);
  if (!round) return null;
  return <CelebrationShots key={round.id} kind={round.kind} />;
}
