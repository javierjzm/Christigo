import { Gabarito_500Medium } from "@expo-google-fonts/gabarito/500Medium";
import { Gabarito_700Bold } from "@expo-google-fonts/gabarito/700Bold";
import { Gabarito_900Black } from "@expo-google-fonts/gabarito/900Black";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { IconButton } from "@/components/icon-button";
import { Failure, Loading } from "@/components/state";
import { Toast } from "@/components/toast";
import { useMe } from "@/lib/queries";
import { followAppState, persistOptions, queryClient } from "@/lib/query-client";
import { useCreateProfile, useForgetYesterday, useHasLocalQuiz, useNeedsQuiz } from "@/lib/reader";
import { setUpReminders } from "@/lib/reminders";
import { SessionProvider, useSession } from "@/lib/session";
import { TalkProvider } from "@/lib/talk";
import { useDailyNotices } from "@/lib/use-daily";
import { useStoreSync } from "@/lib/use-purchase";
import { useKeepStart, useUploadSteps } from "@/lib/use-route";
import { fonts, useTheme } from "@/theme";

void SplashScreen.preventAutoHideAsync();
setUpReminders();

export default function RootLayout() {
  useEffect(followAppState, []);
  return (
    <GestureHandlerRootView style={styles.fill}>
      <KeyboardProvider>
        <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}
          // Lo guardado se enseña al momento, pero siempre se comprueba con el servidor.
          onSuccess={() => void queryClient.invalidateQueries()}>
          <SessionProvider><TalkProvider><Screens /></TalkProvider></SessionProvider>
        </PersistQueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

function Screens() {
  const theme = useTheme();
  const { ready, signedIn } = useSession();
  const [loaded, fontError] = useFonts({ Gabarito_500Medium, Gabarito_700Bold, Gabarito_900Black });
  useStoreSync();
  const visible = ready && (loaded || fontError !== null);

  useEffect(() => { if (visible) void SplashScreen.hideAsync(); }, [visible]);
  useEffect(() => { void SystemUI.setBackgroundColorAsync(theme.page).catch(() => {}); }, [theme]);

  if (!visible) return null;
  const base = theme.scheme === "dark" ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, primary: theme.ink, background: theme.page, card: theme.page, text: theme.ink, border: theme.line } }}>
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      {signedIn ? <Member /> : <><Upkeep /><Navigator /></>}
      <Toast />
    </ThemeProvider>
  );
}

function Member() {
  const theme = useTheme();
  const me = useMe();
  const answered = useHasLocalQuiz();
  const incomplete = me.data?.profile === null && answered;
  if (me.data && !incomplete) return <><Upkeep /><Upload /><Navigator /></>;
  return (
    <View style={[styles.fill, { backgroundColor: theme.page }]}>
      {me.isError ? <Failure error={me.error} retry={() => void me.refetch()} /> : incomplete ? <NewProfile /> : <Loading />}
    </View>
  );
}

/** Cuenta recién creada: el quiz ya está hecho y solo falta llevarlo a ella. */
function NewProfile() {
  const { mutate, isError, error } = useCreateProfile();
  useEffect(() => mutate(), [mutate]);
  return isError ? <Failure error={error} retry={() => mutate()} /> : <Loading />;
}

/** Mantiene al día los avisos, los primeros pasos y lo que solo valía para un día. */
function Upkeep() {
  useForgetYesterday();
  useKeepStart();
  useDailyNotices();
  return null;
}

function Upload() {
  useUploadSteps();
  return null;
}

function Navigator() {
  const theme = useTheme();
  const { signedIn } = useSession();
  const guest = useMe().data?.guest ?? false;
  const needsQuiz = useNeedsQuiz();
  return (
    <Stack
      screenOptions={{
        headerTitleStyle: { fontFamily: fonts.black, fontSize: 19 },
        headerTintColor: theme.ink,
        headerStyle: { backgroundColor: theme.page },
        headerShadowVisible: false,
        // "Atrás", con su palabra. En iPhone la pone el sistema; en Android la flecha iría sola.
        headerBackTitle: "Atrás",
        headerBackTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
        ...(Platform.OS !== "ios" && { headerLeft: ({ canGoBack, tintColor }) => canGoBack && <IconButton icon="back" word="Atrás" color={typeof tintColor === "string" ? tintColor : undefined} onPress={() => router.back()} /> }),
        title: "",
        contentStyle: { backgroundColor: theme.page },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false, animation: "none" }} />
      <Stack.Protected guard={needsQuiz}>
        <Stack.Screen name="inicio" options={{ headerShown: false, animation: "none" }} />
      </Stack.Protected>
      <Stack.Protected guard={!needsQuiz}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="historia" options={{ headerShown: false, presentation: "fullScreenModal", animation: "fade" }} />
        <Stack.Screen name="oferta" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="premium" options={{ title: "Premium" }} />
        <Stack.Screen name="respuestas" options={{ title: "Tus respuestas" }} />
        <Stack.Screen name="cambiar" options={({ route }) => (route.params as { pregunta?: string } | undefined)?.pregunta ? {} : { headerShown: false, presentation: "fullScreenModal" }} />
        <Stack.Screen name="lectura" options={{ title: "Letra y voz" }} />
        <Stack.Screen name="sesion" options={{ headerShown: false, presentation: "fullScreenModal", animation: "fade" }} />
        <Stack.Screen name="compartir" options={{ title: "Compartir" }} />
        <Stack.Screen name="libro/[book]/index" />
        <Stack.Screen name="libro/[book]/[chapter]" />
        <Stack.Screen name="etapa/[id]" options={{ headerTransparent: true, headerStyle: { backgroundColor: "transparent" }, headerTintColor: "#ffffff" }} />
        <Stack.Screen name="cuadros" options={{ title: "Tus cuadros" }} />
        <Stack.Screen name="cuadro/[id]" options={{ title: "Tu cuadro" }} />
        <Stack.Screen name="recordatorio" options={{ title: "Versículo diario" }} />
      </Stack.Protected>
      <Stack.Protected guard={!needsQuiz && signedIn}>
        <Stack.Screen name="conversaciones" options={{ title: "Conversaciones" }} />
        <Stack.Screen name="conversacion" options={{ title: "Conversación" }} />
        <Stack.Screen name="recuerdos" options={{ title: "Lo que recuerdo de ti" }} />
        <Stack.Screen name="preparar" options={{ title: "Lecturas para ti" }} />
        <Stack.Screen name="lecturas/[id]" />
        <Stack.Screen name="fin" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="guardados" options={{ title: "Versículos guardados" }} />
        <Stack.Screen name="permisos" options={{ title: "Permisos de IA" }} />
        <Stack.Screen name="cuenta" options={{ title: "Tu cuenta" }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn || guest}>
        <Stack.Screen name="entrar" options={{ presentation: "modal" }} />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
