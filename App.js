import "./src/webTouch";
import React, { useCallback, useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
// Each weight on its own: importing a whole family would put all its weights in the app.
import { ScheherazadeNew_400Regular } from "@expo-google-fonts/scheherazade-new/400Regular";
import { AlexBrush_400Regular } from "@expo-google-fonts/alex-brush/400Regular";
import { CormorantGaramond_600SemiBold } from "@expo-google-fonts/cormorant-garamond/600SemiBold";
import { CormorantGaramond_700Bold } from "@expo-google-fonts/cormorant-garamond/700Bold";
import { Manrope_400Regular } from "@expo-google-fonts/manrope/400Regular";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_600SemiBold } from "@expo-google-fonts/manrope/600SemiBold";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import AppNavigator from "./navigation/AppNavigator";
import Welcome from "./src/components/Welcome";
import { WELCOME, welcomeColors, welcomeDone } from "./src/welcome";
import PreviewBar from "./src/components/PreviewBar";
import { AppStateProvider, useApp, useLook } from "./src/state/AppState";
import { askPermission, syncReminders, watchTaps } from "./src/notifications";
import { onOpenWeek, openWeek } from "./src/weekOpen";
import { openPlace } from "./src/widgetOpen";
import WeekReport from "./src/components/WeekReport";
import { AFTER_OPENING_MS, syncWidget } from "./src/widgetSync";
import { HOME_WAIT_MS, inBrowser, warmHome, warmPictures } from "./src/warm";
import { FLOWERS, GLOW, hold } from "./src/held";
import { DIAL_PICS } from "./src/components/QiblaArt";
import { BEAD_STYLES, beadById, sceneById } from "./src/data/beads";
import { heldHeaders, heldTiles } from "./src/data/photos";
import { homePictures } from "./src/homePictures";

SplashScreen.preventAutoHideAsync().catch(() => {});
// The native splash fades onto the welcome screen, which looks the same.
try {
  SplashScreen.setOptions({ duration: WELCOME.nativeFadeMs, fade: true });
} catch {}

const ASK_AFTER_MS = 900; // the card has gone down by then
// Reminders and widgets are for later: opening the app comes first. Working them out and
// handing them to the phone took its time from the very first taps.

// Keeps phone reminders in step with the settings and with today's reading.
function ReminderSync() {
  const { state, getState, loaded, moon } = useApp();
  const { reminders, today, streak, prayer } = state;
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!loaded) return undefined;
    const id = setTimeout(() => setOpened(true), AFTER_OPENING_MS);
    return () => clearTimeout(id);
  }, [loaded]);
  useEffect(() => {
    if (!opened) return;
    syncReminders(getState()).catch(() => {});
    // Only re-run when something that changes the schedule changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, reminders, today.read, today.date, streak.lastDate, prayer, state.hijriOffset, state.lang, moon, state.rest.since, state.rest.quiet]);

  // Home screen widget: next prayer, today's rounds and the streak.
  useEffect(() => {
    if (opened) syncWidget(getState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, prayer, today.rounds, today.date, streak.lastDate, streak.count, moon]);

  // First launch: ask once whether reminders may be shown, after the card about the city
  // has been answered, so that two questions never come together.
  const settled = loaded && (state.placeAsked || prayer.lat !== null);
  useEffect(() => {
    if (!settled) return undefined;
    const id = setTimeout(() => askPermission().then((ok) => ok && syncReminders(getState())).catch(() => {}), ASK_AFTER_MS);
    return () => clearTimeout(id);
  }, [settled, getState]);
  return null;
}

// The weekly report sits above every screen, so a notification can open it
// wherever the person is.
function WeekHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => onOpenWeek(() => setOpen(true)), []);
  useEffect(() => watchTaps({ week: openWeek, home: () => openPlace("home") }), []);
  return <WeekReport visible={open} onClose={() => setOpen(false)} />;
}

function Root() {
  const { getState, loaded, colors, night, now } = useLook();
  const [fontsLoaded, fontError] = useFonts({
    ScheherazadeNew_400Regular,
    AlexBrush_400Regular,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  const startBg = welcomeColors(night).bg;
  const ready = !!(loaded && (fontsLoaded || fontError));
  // The welcome stays at least WELCOME.minMs so it can be seen, and until
  // everything has loaded, whichever is later; then it fades into the app.
  const [elapsed, setElapsed] = useState(0);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setElapsed(WELCOME.minMs), WELCOME.minMs);
    return () => clearTimeout(id);
  }, []);
  // In the browser Home's pictures are fetched first, beside the fonts, and the
  // welcome waits for them (not for ever), so Home never opens with gaps.
  const [pictures, setPictures] = useState(!inBrowser);
  useEffect(() => {
    if (loaded && inBrowser) warmHome(homePictures(getState(), night, now)).finally(() => setPictures(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  useEffect(() => {
    if (!ready || pictures) return undefined;
    const id = setTimeout(() => setPictures(true), HOME_WAIT_MS);
    return () => clearTimeout(id);
  }, [ready, pictures]);
  // On a phone: what every page wears, and the chosen beads with their scene, while the welcome
  // is up; then the headers, and on an iPhone the tiles too (an older Android has less memory).
  useEffect(() => {
    if (!loaded || inBrowser) return undefined;
    const { bead, scene } = getState().tasbeeh;
    const b = beadById(bead, night);
    hold([FLOWERS, GLOW, ...DIAL_PICS, b.bead, b.tassel, sceneById(scene, undefined, { bead: b.id, night }).photo, ...heldHeaders(night), ...(Platform.OS === "ios" ? heldTiles(night) : [])]);
    // The other stones, for when one is chosen: once the app has long been open.
    const id = setTimeout(() => hold(BEAD_STYLES.flatMap((x) => [x.bead, x.tassel])), AFTER_OPENING_MS + 2000);
    return () => clearTimeout(id);
  }, [loaded, night, getState]);
  const leaving = welcomeDone({ ready: ready && pictures, elapsed });

  // Home is up: get the other screens' pictures ready before they are opened.
  useEffect(() => {
    if (leaving) warmPictures(night);
  }, [leaving, night]);

  // Hide the native splash only once our identical medallion is on screen
  // (with a safety net), so there is never a blank frame between them, and once
  // the saved look is known, so it never starts in the wrong colours.
  const hide = useCallback(() => SplashScreen.hideAsync().catch(() => {}), []);
  useEffect(() => {
    const id = setTimeout(hide, 800);
    return () => clearTimeout(id);
  }, [hide]);

  return (
    <View style={{ flex: 1, backgroundColor: ready ? colors.bg : startBg }}>
      <StatusBar style="light" />
      {ready ? (
        <>
          <ReminderSync />
          <AppNavigator />
          <WeekHost />
          <PreviewBar />
        </>
      ) : null}
      {gone ? null : <Welcome night={night} leaving={leaving} onMarkShown={loaded ? hide : undefined} onGone={() => setGone(true)} />}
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
