import React, { memo, startTransition, useEffect, useMemo, useState } from "react";
import { Dimensions, Easing } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme, useIsFocused } from "@react-navigation/native";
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
    const [ready, setReady] = useState(first);
    useEffect(() => {
      if (!first) startTransition(() => setReady(true));
    }, []);
    if (!ready) return <TabShell name={props.route.name} />;
    return (
      <HoldWhileAway active={focused}>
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

// Switching tabs: the new page glides in a little from the side of the tab that
// was pressed. It is solid before the old one lets go, so nothing shows through.
// Only moved and faded on the phone's own drawing thread; no page is redrawn.
export const TAB_TRANSITION = {
  animation: "timing",
  config: { duration: 210, easing: Easing.out(Easing.cubic) },
};
const SOLID = 0.4;
export const tabScene = ({ current }) => {
  const far = Math.min(Dimensions.get("window").width * 0.09, 48);
  return {
    sceneStyle: {
      opacity: current.progress.interpolate({ inputRange: [-1, -SOLID, SOLID, 1], outputRange: [0, 1, 1, 0] }),
      transform: [{ translateX: current.progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-far, 0, far] }) }],
    },
  };
};
const TAB_OPTIONS = {
  headerShown: false,
  lazy: true,
  freezeOnBlur: false,
  animation: "shift",
  transitionSpec: TAB_TRANSITION,
  sceneStyleInterpolator: tabScene,
};

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      // Tabs you are not looking at stand still (HoldWhileAway), so a tasbeeh count
      // only redraws the screen in front. freezeOnBlur is off on purpose: it hides
      // a tab by taking its page apart and builds it again on every return, which
      // is what made switching slow on older phones.
      screenOptions={TAB_OPTIONS}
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
  return (
    <NavigationContainer theme={theme}>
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
