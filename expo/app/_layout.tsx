// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import "../lib/api-guard";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { LovableApiGate } from "../components/lovable-api-gate";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { AppProvider } from "../lib/store";
import { navigationThemes, useAppColorScheme } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";
import { CelebrationHost } from "../components/app/Celebration";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <LovableApiGate>
                  <AppProvider>
                    <ExpandHost>
                      <Stack
                        screenOptions={{
                          headerShown: false,
                          ...platformStackOptions,
                        }}
                      >
                        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                        <Stack.Screen
                          name="add"
                          options={{
                            headerShown: true,
                            title: "Ny läxa",
                            presentation: "formSheet",
                            sheetAllowedDetents: "fitToContents",
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen
                          name="activity"
                          options={{
                            headerShown: true,
                            title: "Aktivitet",
                            presentation: "formSheet",
                            sheetAllowedDetents: "fitToContents",
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen
                          name="extra"
                          options={{
                            headerShown: true,
                            title: "Extra uppgift",
                            presentation: "formSheet",
                            sheetAllowedDetents: "fitToContents",
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen name="pack-items" options={{ headerShown: true, title: "Återkommande packsaker" }} />
                        <Stack.Screen name="homework-edit" options={{ headerShown: true, title: "Ändra läxa" }} />
                        <Stack.Screen name="inbox" options={{ headerShown: true, title: "Väntar på planering" }} />
                        <Stack.Screen name="inbox-plan" options={{ headerShown: true, title: "Planera läxan" }} />
                        <Stack.Screen
                          name="nudge"
                          options={{
                            headerShown: true,
                            title: "Skicka en puff",
                            presentation: "formSheet",
                            sheetAllowedDetents: "fitToContents",
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen name="onboarding" options={{ headerShown: true, title: "Kom igång" }} />
                        <Stack.Screen name="members" options={{ headerShown: true, title: "Konton i familjen" }} />
                        <Stack.Screen name="child-account" options={{ headerShown: true, title: "Barnets inloggning" }} />
                        <Stack.Screen name="insights" options={{ headerShown: true, title: "Insikter" }} />
                        <Stack.Screen
                          name="help"
                          options={{
                            headerShown: true,
                            title: "Har du frågor?",
                            presentation: "formSheet",
                            sheetAllowedDetents: "fitToContents",
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen name="premium" options={{ headerShown: true, title: "Premium" }} />
                        <Stack.Screen name="progress" options={{ headerShown: true, title: "Min progress" }} />
                        <Stack.Screen name="holiday" options={{ headerShown: true, title: "Lov-läge" }} />
                        <Stack.Screen name="year-review" options={{ headerShown: false, presentation: "fullScreenModal" }} />
                        <Stack.Screen
                          name="homework/[id]"
                          options={{ headerShown: true, title: "Läxa" }}
                        />
                        <Stack.Screen name="coach" options={{ headerShown: true, title: "Pluggcoachen" }} />
                        <Stack.Screen
                          name="login"
                          options={{ headerShown: true, title: "Logga in" }}
                        />
                        <Stack.Screen
                          name="privacy"
                          options={{ headerShown: true, title: "Integritetspolicy" }}
                        />
                      </Stack>
                    </ExpandHost>
                  </AppProvider>
                </LovableApiGate>
                <CelebrationHost />
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
