import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Idea: En lugn läxkalender i turkos som visar familjens dag på två sekunder.
export const palette = {
  light: {
    background: "#f5f9f9",
    foreground: "#111c1c",
    card: "#ffffff",
    cardForeground: "#111c1c",
    primary: "#159a8e",
    primaryForeground: "#ffffff",
    primaryPressed: "#0e746b",
    accent: "#f5a524",
    accentForeground: "#3d2600",
    edge: "#c6dddb",
    secondary: "#e6f2f1",
    secondaryForeground: "#111c1c",
    muted: "#e6f2f1",
    mutedForeground: "#506464",
    destructive: "#d72638",
    destructiveForeground: "#ffffff",
    border: "#dae8e7",
    input: "#eaf3f2",
  },
  dark: {
    background: "#0b1414",
    foreground: "#f2f7f7",
    card: "#142121",
    cardForeground: "#f2f7f7",
    primary: "#2dd4c4",
    primaryForeground: "#06201e",
    primaryPressed: "#1ea094",
    accent: "#ffb84d",
    accentForeground: "#2b1b00",
    edge: "#0f1b1b",
    secondary: "#1d2e2e",
    secondaryForeground: "#f2f7f7",
    muted: "#1d2e2e",
    mutedForeground: "#96abab",
    destructive: "#ff5c6c",
    destructiveForeground: "#0b1414",
    border: "#263939",
    input: "#1d2e2e",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
