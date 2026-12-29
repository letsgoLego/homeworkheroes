import { Image } from "expo-image";

const pictures = {
  /** Waving: something is left to do. */
  cheer: require("../../assets/owl/owl-cheer.png"),
  /** Wings up: everything is done. */
  happy: require("../../assets/owl/owl-happy.png"),
  /** Eyes closed: nothing planned. */
  calm: require("../../assets/owl/owl-calm.png"),
  /** Thinking: the Pluggcoach. */
  curious: require("../../assets/owl/owl-curious.png"),
} as const;

export type OwlMood = keyof typeof pictures;

/** The Läxhjälp owl. Decorative: the text beside it says what it shows. */
export function Owl({ mood, size = 72 }: { mood: OwlMood; size?: number }) {
  return (
    <Image
      source={pictures[mood]}
      style={{ width: size, height: size }}
      contentFit="contain"
      transition={150}
      accessible={false}
      testID={`owl-${mood}`}
    />
  );
}
