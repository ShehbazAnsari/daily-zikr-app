import React, { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Easing } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme, useIsFocused, useNavigationState } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { HoldWhileAway, useLook } from "../src/state/AppState";
import TabBar from "../src/components/TabBar";
import TabShell from "../src/components/TabShell";
import HomeScreen from "../src/screens/HomeScreen";
import QuranScreen from "../src/screens/QuranScreen";
import TasbeehScreen from "../src/screens/TasbeehScreen";
import MothersScreen from "../src/screens/MothersScreen";
import ReaderScreen from "../src/screens/ReaderScreen";
import MushafScreen from "../src/screens/MushafScreen";
import SettingsScreen from "../src/screens/SettingsScreen";
import DuasScreen from "../src/screens/DuasScreen";
import AdhkarScreen from "../src/screens/AdhkarScreen";
import NamesScreen from "../src/screens/NamesScreen";
import PrayerScreen from "../src/screens/PrayerScreen";
import MotherToolScreen from "../src/screens/MotherToolScreen";
import RamadanScreen from "../src/screens/RamadanScreen";
import ZakatScreen from "../src/screens/ZakatScreen";
import SunnahScreen from "../src/screens/SunnahScreen";
import NamazGuideScreen from "../src/screens/NamazGuideScreen";
import QiblaScreen from "../src/screens/QiblaScreen";
import withSwipeBack from "../src/components/SwipeBack";
import { navRef, watchWidgetTaps } from "../src/widgetOpen";

// Every inner page goes back with a left-to-right swipe (the reader keeps
// its own swipes for turning pages).
const Settings = withSwipeBack(SettingsScreen, "Home");
const Adhkar = withSwipeBack(AdhkarScreen);
const Names = withSwipeBack(NamesScreen);
const Prayer = withSwipeBack(PrayerScreen);
const MotherTool = withSwipeBack(MotherToolScreen, "Mothers");
const Ramadan = withSwipeBack(RamadanScreen);
const Zakat = withSwipeBack(ZakatScreen);
const Sunnah = withSwipeBack(SunnahScreen);
const NamazGuide = withSwipeBack(NamazGuideScreen);
const Qibla = withSwipeBack(QiblaScreen, "Qibla");

// The five tabs stay in memory; the ones not on screen stand still.
// A tab other than Home is drawn in small pieces that give way to a finger
// (startTransition): made ready in the quiet, it never blocks a tap, and if it
// is opened before it is ready, its own background and header come up at once
// and the page follows.
const asTab = (Screen, first = false) => {
  const Inside = memo(Screen);
  return function Tab(props) {
    const focused = useIsFocused();
    const chosen = useNavigationState((s) => s.routes[s.index].key === props.route.key);
    const [ready, setReady] = useState(first);
    useEffect(() => {
      if (!first) startTransition(() => setReady(true));
    }, []);
    if (!ready) return <TabShell name={props.route.name} />;
    return (
      <HoldWhileAway active={focused} near={chosen}>
        <Inside {...props} />
      </HoldWhileAway>
    );
  };
};
const HomeTab = asTab(HomeScreen, true);
const QuranTab = asTab(QuranScreen);
const TasbeehTab = asTab(TasbeehScreen);
const DuasTab = asTab(DuasScreen);
const MothersTab = asTab(MothersScreen);

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// Switching tabs: the new page opens from its middle like a flower, over the old
// one, which stays solid and swells a little beneath, so nothing shows through.
// Only scaled and faded on the phone's own drawing thread; no page is redrawn.
export const TAB_TRANSITION = {
  animation: "timing",
  config: { duration: 230, easing: Easing.bezier(0.22, 1, 0.36, 1) },
};
const ends = (progress, out, mid) => progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [out, mid, out] });
export const blooming = ({ current: { progress } }) => ({
  sceneStyle: { opacity: ends(progress, 0, 1), transform: [{ scale: ends(progress, 0.955, 1) }] },
});
// Solid to the last moment, then gone: the other tabs rest unseen, or one of
// them would show beneath instead of the page being left.
export const leaving = ({ current: { progress } }) => ({
  sceneStyle: { opacity: progress.interpolate({ inputRange: [-1, -0.995, 0.995, 1], outputRange: [0, 1, 1, 0] }), transform: [{ scale: ends(progress, 1.03, 1) }] },
});
const TAB_BASE = {
  headerShown: false,
  lazy: true,
  freezeOnBlur: false,
  animation: "fade",
  transitionSpec: TAB_TRANSITION,
};
const ARRIVES = { ...TAB_BASE, sceneStyleInterpolator: blooming };
const LEAVES = { ...TAB_BASE, sceneStyleInterpolator: leaving };
const tabOptions = ({ navigation }) => (navigation.isFocused() ? ARRIVES : LEAVES);

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      // Tabs you are not looking at stand still (HoldWhileAway), so a tasbeeh count
      // only redraws the screen in front. freezeOnBlur is off on purpose: it hides
      // a tab by taking its page apart and builds it again on every return, which
      // is what made switching slow on older phones.
      screenOptions={tabOptions}
    >
      <Tabs.Screen name="Home" component={HomeTab} />
      <Tabs.Screen name="Quran" component={QuranTab} />
      <Tabs.Screen name="Tasbeeh" component={TasbeehTab} />
      <Tabs.Screen name="Duas" component={DuasTab} />
      <Tabs.Screen name="Mothers" component={MothersTab} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { colors, night } = useLook();
  const base = night ? DarkTheme : DefaultTheme;
  const theme = useMemo(
    () => ({ ...base, colors: { ...base.colors, background: colors.bg, card: colors.card, primary: colors.ink } }),
    [base, colors],
  );
  // A tap on a home screen widget: listened for once the screens are up, without
  // drawing them again.
  const stop = useRef(null);
  const listen = useCallback(() => { stop.current = stop.current || watchWidgetTaps(); }, []);
  useEffect(() => () => { stop.current?.(); stop.current = null; }, []);
  return (
    <NavigationContainer ref={navRef} theme={theme} onReady={listen}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          freezeOnBlur: false,
          animation: "slide_from_right",
          animationDuration: 220,
          gestureEnabled: true,
          fullScreenGestureEnabled: true, // iPhone: swipe back from anywhere, not just the edge
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Reader" component={ReaderScreen} options={{ animation: "fade_from_bottom", fullScreenGestureEnabled: false }} />
        <Stack.Screen name="Mushaf" component={MushafScreen} options={{ animation: "fade_from_bottom", fullScreenGestureEnabled: false, gestureEnabled: false }} />
        <Stack.Screen name="Settings" component={Settings} />
        <Stack.Screen name="Adhkar" component={Adhkar} />
        <Stack.Screen name="Names" component={Names} />
        <Stack.Screen name="Prayer" component={Prayer} />
        <Stack.Screen name="MotherTool" component={MotherTool} />
        <Stack.Screen name="Ramadan" component={Ramadan} />
        <Stack.Screen name="Zakat" component={Zakat} />
        <Stack.Screen name="Sunnah" component={Sunnah} />
        <Stack.Screen name="NamazGuide" component={NamazGuide} />
        {/* the dial is turned with a finger: only the edge swipes back on iPhone */}
        <Stack.Screen name="Qibla" component={Qibla} options={{ fullScreenGestureEnabled: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
