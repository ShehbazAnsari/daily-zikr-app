import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { AmiriQuran_400Regular } from "@expo-google-fonts/amiri-quran";
import { CormorantGaramond_600SemiBold, CormorantGaramond_700Bold } from "@expo-google-fonts/cormorant-garamond";
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from "@expo-google-fonts/manrope";
import AppNavigator from "./navigation/AppNavigator";
import { Spinner } from "./src/components/Loader";
import PreviewBar from "./src/components/PreviewBar";
import { AppStateProvider, useApp } from "./src/state/AppState";
import { askPermission, syncReminders } from "./src/notifications";
import { syncWidget } from "./src/widgetSync";

SplashScreen.preventAutoHideAsync().catch(() => {});

// Keeps phone reminders in step with the settings and with today's reading.
function ReminderSync() {
  const { state, loaded } = useApp();
  const { reminders, today, streak, prayer } = state;
  useEffect(() => {
    if (!loaded) return;
    syncReminders(state).catch(() => {});
    // Only re-run when something that changes the schedule changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, reminders, today.read, today.date, streak.lastDate, prayer, state.hijriOffset, state.lang]);

  // Home screen widget: next prayer, today's rounds and the streak.
  useEffect(() => {
    if (loaded) syncWidget(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, prayer, today.rounds, today.date, streak.lastDate, streak.count]);

  // First launch: ask once whether reminders may be shown.
  useEffect(() => {
    if (loaded) askPermission().then((ok) => ok && syncReminders(state)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  return null;
}

function Root() {
  const { loaded, colors } = useApp();
  const [fontsLoaded, fontError] = useFonts({
    AmiriQuran_400Regular,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  const ready = loaded && (fontsLoaded || fontError);
  // The welcome loader stays at least 1.5 seconds so it can be seen and read,
  // and until everything has loaded, whichever is later.
  const [minShown, setMinShown] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMinShown(true), 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  if (!ready || !minShown) {
    // Shown for a moment while fonts and saved progress load (system font on purpose).
    return (
      <View style={{ flex: 1, backgroundColor: "#FFF2D5", alignItems: "center", justifyContent: "center", gap: 12 }}>
        <Spinner size={84} color="#B8892F" />
        <Text style={{ fontSize: 22, fontWeight: "600", color: "#0F3D33" }}>Barakah</Text>
        <Text style={{ fontSize: 14, color: "#5C5A4F" }}>Preparing your Quran and zikr…</Text>
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <ReminderSync />
      <AppNavigator />
      <PreviewBar />
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppStateProvider>
          <Root />
        </AppStateProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
