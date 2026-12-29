import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleButton } from "@/components/app/GoogleButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { useAppStore } from "@/lib/store";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { getAppLinks } from "@/lib/api.gen";
import { requestPasswordReset, signIn, signOut, signUp } from "@/lib/supabase-auth";

/** Children sign in with a username; their account is that name at the child domain, as on the web. */
function toEmail(value: string): string {
  const clean = value.trim().toLowerCase();
  return clean.includes("@") ? clean : `${clean}@laxhjalpen.child`;
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { isSignedIn, familyName } = useAppStore();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [notice, setNotice] = useState<string | null>(null);

  const withGoogle = () => {
    setProblem(null);
    setBusy(true);
    // Called straight from the tap, so the sign-in window is allowed to open.
    void lovable.auth
      .signInWithOAuth("google")
      .then((result) => {
        if (!result.error) {
          if (!result.redirected) router.back();
          return;
        }
        if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
        setProblem("Kunde inte logga in med Google. Försök igen.");
      })
      .catch(() => setProblem("Kunde inte logga in med Google. Försök igen."))
      .finally(() => setBusy(false));
  };

  const submit = async () => {
    setNotice(null);
    if (mode === "forgot") {
      const email = name.trim().toLowerCase();
      if (!email.includes("@")) return setProblem("Skriv e-postadressen till kontot.");
      setBusy(true);
      setProblem(null);
      try {
        const links = await getAppLinks();
        await requestPasswordReset(email, links.resetPasswordUrl);
        setNotice("Om adressen har ett konto kommer ett mejl med en länk för att välja nytt lösenord.");
      } catch {
        setProblem("Kunde inte skicka mejlet just nu. Försök igen.");
      } finally {
        setBusy(false);
      }
      return;
    }
    if (mode === "signup") {
      const email = name.trim().toLowerCase();
      if (!email.includes("@")) return setProblem("Skriv en e-postadress.");
      if (password.length < 8) return setProblem("Välj ett lösenord med minst 8 tecken.");
      setBusy(true);
      setProblem(null);
      try {
        await signUp(email, password);
        try {
          await signIn(email, password);
          router.replace("/onboarding");
        } catch {
          setMode("signin");
          setNotice("Kontot är skapat. Bekräfta din e-post via mejlet vi skickade och logga sedan in.");
        }
      } catch (e) {
        const message = e instanceof Error ? e.message.toLowerCase() : "";
        setProblem(
          message.includes("already")
            ? "Det finns redan ett konto med den e-postadressen."
            : message.includes("password")
              ? "Lösenordet är för svagt eller har läckt. Välj ett annat."
              : "Kunde inte skapa kontot just nu. Försök igen.",
        );
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!name.trim() || !password) {
      setProblem("Fyll i både e-post eller användarnamn och lösenord.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await signIn(toEmail(name), password);
      router.back();
    } catch (e) {
      const message = e instanceof Error ? e.message.toLowerCase() : "";
      setProblem(
        message.includes("invalid login")
          ? "Fel e-post, användarnamn eller lösenord."
          : message.includes("not confirmed")
            ? "Bekräfta din e-post först – kolla inkorgen."
            : "Kunde inte logga in just nu. Försök igen.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: insets.bottom + 40,
          gap: 12,
        }}
      >
        {isSignedIn ? (
          <>
            <Text className="text-2xl font-bold text-foreground">{familyName}</Text>
            <Text className="pb-item text-base text-muted-foreground">
              Du är inloggad och ser familjens riktiga läxor, packlista och aktiviteter.
            </Text>
            <Button
              variant="tinted"
              disabled={busy}
              onPress={() => {
                setBusy(true);
                void signOut().finally(() => {
                  setBusy(false);
                  router.back();
                });
              }}
            >
              Logga ut
            </Button>
          </>
        ) : (
          <>
            <Text className="text-2xl font-bold text-foreground">
              {mode === "signup" ? "Skapa konto" : mode === "forgot" ? "Glömt lösenord" : "Logga in på Läxhjälp"}
            </Text>
            <Text className="pb-item text-base text-muted-foreground">
              {mode === "signup"
                ? "För dig som är förälder. Barnen får sina inloggningar av dig sedan."
                : mode === "forgot"
                  ? "Vi mejlar en länk där du väljer ett nytt lösenord."
                  : "Samma konto som på laxhjalp.app. Barn loggar in med sitt användarnamn."}
            </Text>
            <View className="gap-stack">
              <Text className="text-sm font-semibold text-foreground">{mode === "signin" ? "E-post eller användarnamn" : "E-post"}</Text>
              <Input
                accessibilityLabel="E-post eller användarnamn"
                value={name}
                onChangeText={setName}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="username"
                autoComplete="username"
                placeholder="namn@exempel.se"
              />
            </View>
            {mode === "forgot" ? null : (
            <View className="gap-stack">
              <Text className="text-sm font-semibold text-foreground">Lösenord</Text>
              <Input
                accessibilityLabel="Lösenord"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                textContentType={mode === "signup" ? "newPassword" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                onSubmitEditing={() => void submit()}
              />
            </View>
            )}
            {notice ? <Text className="text-sm text-foreground">{notice}</Text> : null}
            {problem ? <Text className="text-sm text-destructive">{problem}</Text> : null}
            {!isBackendAvailable() ? (
              <Text className="text-sm text-muted-foreground">Inloggning går inte att nå i den här visningen.</Text>
            ) : null}
            <Button disabled={busy} className="mt-stack min-h-[52px]" onPress={() => void submit()}>
              {busy ? "Vänta..." : mode === "signup" ? "Skapa konto" : mode === "forgot" ? "Skicka länk" : "Logga in"}
            </Button>
            {mode !== "forgot" ? <GoogleButton disabled={busy} onPress={withGoogle} /> : null}
            {mode === "signin" ? (
              <>
                <Button variant="tinted" onPress={() => { setMode("signup"); setProblem(null); }}>
                  Skapa konto
                </Button>
                <Button variant="tinted" onPress={() => { setMode("forgot"); setProblem(null); }}>
                  Glömt lösenord?
                </Button>
              </>
            ) : (
              <Button variant="tinted" onPress={() => { setMode("signin"); setProblem(null); }}>
                Tillbaka till inloggning
              </Button>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
