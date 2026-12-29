import { success } from "@/lib/haptics";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PushButton } from "@/components/app/PushButton";
import { Toggle } from "@/components/native";
import { NotificationPrimer } from "@/components/os/NotificationPrimer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { deleteMyAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useAppStore } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const CHILD_COLORS = ["#159a8e", "#e07a38", "#3b82f6", "#8b5cf6", "#e11d48"];

export default function FamilyScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const {
    isSignedIn,
    familyName,
    inviteCode,
    isPremium,
    childrenList,
    remindersEnabled,
    setRemindersEnabled,
    addChild,
    refresh,
    role,
    needsFamily,
  } = useAppStore();
  const canManage = isSignedIn && role !== "child" && !needsFamily;

  const [newName, setNewName] = useState("");
  const [showPrimer, setShowPrimer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleAddChild = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const color = CHILD_COLORS[childrenList.length % CHILD_COLORS.length] ?? "#159a8e";
    await addChild(trimmed, color);
    success();
    setNewName("");
    toast.show({ message: `${trimmed} tillagd i familjen` });
  };

  const handleToggleReminders = (next: boolean) => {
    if (next && Platform.OS !== "web") {
      setShowPrimer(true);
    } else {
      setRemindersEnabled(next);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteMyAccount();
      toast.show({ message: "Kontot är borttaget" });
      await refresh();
    } catch {
      toast.show({ message: "Kunde inte ta bort kontot just nu" });
    } finally {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: insets.bottom + 40,
          gap: 20,
        }}
      >
        <View className="gap-stack rounded-card bg-card p-inset">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-xl font-bold text-foreground">{familyName}</Text>
              <Text className="text-sm text-muted-foreground">
                {isSignedIn ? (isPremium ? "Läxhjälp Premium" : "Gratisplan · 3 aktiva läxor/barn") : "Utloggat exempelläge"}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/login")}
              className="min-h-[44px] items-center justify-center rounded-control bg-secondary px-4"
            >
              <Text className="text-sm font-semibold text-primary">{isSignedIn ? "Konto" : "Logga in"}</Text>
            </Pressable>
          </View>
          {isSignedIn && !isPremium && role !== "child" && !needsFamily ? (
            <PushButton tone="primary" icon="crown" label="Bli Premium" onPress={() => router.push("/premium")} />
          ) : null}
          {inviteCode ? (
            <Text className="text-xs text-muted-foreground">Inbjudningskod för partner: {inviteCode}</Text>
          ) : null}
        </View>

        {needsFamily ? (
          <View className="gap-item rounded-card bg-primary p-inset">
            <Text className="text-lg font-bold text-primary-foreground">Skapa eller gå med i en familj</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/onboarding")}
              className="min-h-[48px] items-center justify-center rounded-control bg-background active:opacity-80"
            >
              <Text className="text-base font-semibold text-foreground">Kom igång</Text>
            </Pressable>
          </View>
        ) : null}

        {canManage ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/members")}
            className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset active:opacity-80"
          >
            <Text className="text-base font-medium text-foreground">Konton i familjen</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
          </Pressable>
        ) : null}
        {canManage ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/insights")}
            className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset active:opacity-80"
          >
            <Text className="text-base font-medium text-foreground">Insikter</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
          </Pressable>
        ) : null}
        {canManage ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/help")}
            className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset active:opacity-80"
          >
            <Text className="text-base font-medium text-foreground">Har du frågor? Kontakta oss</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
          </Pressable>
        ) : null}

        <View className="gap-item">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Barn i familjen</Text>
          <View className="gap-stack">
            {childrenList.map((child) => (
              <Pressable
                key={child.id}
                accessibilityRole="button"
                accessibilityLabel={`${child.name}: inloggning`}
                disabled={!canManage}
                onPress={() => router.push({ pathname: "/child-account", params: { childId: child.id } })}
                className="flex-row items-center gap-item rounded-card bg-card px-inset py-item active:opacity-80"
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: child.color,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text className="text-base font-bold text-primary-foreground">
                    {child.name.slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">{child.name}</Text>
                  <Text className="text-xs text-muted-foreground">
                    {child.hasAccount ? "Egen inloggning aktiv" : canManage ? "Ingen egen inloggning – tryck för att koppla enhet" : "Hanteras från föräldrakontot"}
                  </Text>
                </View>
                {canManage ? <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} /> : null}
              </Pressable>
            ))}
          </View>
          <View className="flex-row items-center gap-stack pt-inline">
            <Input
              className="flex-1"
              placeholder="Lägg till barn (t.ex. Maja)"
              value={newName}
              onChangeText={setNewName}
              returnKeyType="done"
              onSubmitEditing={() => void handleAddChild()}
            />
            <Button onPress={() => void handleAddChild()}>Lägg till</Button>
          </View>
        </View>

        <View className="gap-item">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Notiser på telefonen</Text>
          <View className="rounded-card bg-card px-inset py-item">
            <Toggle
              label="Dagliga påminnelser"
              detail="14:30, 15:30 och 18:30 – bara när något är kvar"
              value={remindersEnabled}
              onChange={handleToggleReminders}
            />
          </View>
        </View>

        <View className="gap-stack">
          <Text className="text-xs font-semibold uppercase text-muted-foreground">Integritet & konto</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/privacy")}
            className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset"
          >
            <Text className="text-base font-medium text-foreground">Integritetspolicy</Text>
            <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
          </Pressable>

          {isSignedIn ? (
            confirmDelete ? (
              <View className="gap-stack rounded-card bg-card p-inset">
                <Text className="text-sm text-foreground">
                  Vill du ta bort ditt konto permanent? Detta går inte att ångra.
                </Text>
                <View className="flex-row gap-stack">
                  <Button variant="tinted" className="flex-1" onPress={() => setConfirmDelete(false)}>
                    Avbryt
                  </Button>
                  <Pressable
                    accessibilityRole="button"
                    disabled={deleting}
                    onPress={() => void handleDeleteAccount()}
                    className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-destructive px-4"
                  >
                    <Text className="font-semibold text-destructive-foreground">
                      {deleting ? "Tar bort..." : "Ta bort konto"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmDelete(true)}
                className="min-h-[52px] flex-row items-center justify-between rounded-card bg-card px-inset"
              >
                <Text className="text-base font-medium text-destructive">Ta bort mitt konto</Text>
                <SymbolView {...symbolProps("trash")} size={18} tintColor={c.destructive} />
              </Pressable>
            )
          ) : null}
        </View>
      </ScrollView>

      <NotificationPrimer
        when={showPrimer}
        symbol="bell.badge"
        title="Påminnelser i rätt tid"
        body="Läxhjälp kan skicka lugna påminnelser klockan 14:30 för packlistan, 15:30 för pluggpass och 18:30 för kvällskollen."
        onAnswer={(granted) => {
          setShowPrimer(false);
          setRemindersEnabled(granted);
        }}
      />
    </KeyboardAvoidingView>
  );
}