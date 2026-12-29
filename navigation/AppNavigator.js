import React, { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme, useIsFocused, useNavigationState } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createReadyStack } from "../src/components/ReadyStack";
import { HoldWhileAway, useLook } from "../src/state/AppState";
import TabBar from "../src/components/TabBar";
import { createTabPages } from "../src/components/TabPages";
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
import DeedsScreen from "../src/screens/DeedsScreen";
import withSwipeBack from "../src/components/SwipeBack";
import ready, { Keeper, Quiet } from "../src/components/Ready";
import { idOf } from "../src/readyList";
import Under from "../src/components/Under";
import { navRef, watchWidgetTaps } from "../src/widgetOpen";

// Every inner page goes back with a left-to-right swipe (the reader keeps
// its own swipes for turning pages). All but the Mushaf are made before they are asked for
// (see Ready.js); one tapped sooner comes up in its own colours and its content follows.
// Android makes a page when it is asked for, in the phone's own stack: keeping them all ready
// made a middling phone lag everywhere (see ReadyStack.js).
const ANDROID = Platform.OS === "android";
const page = (Screen, tone) => (ANDROID ? withSwipeBack(Screen, tone) : ready(withSwipeBack(Screen), tone));
const Settings = page(SettingsScreen, "Home");
const Adhkar = page(AdhkarScreen, "Duas");
const Names = page(NamesScreen, "Duas");
const Prayer = page(PrayerScreen, "Duas");
const MotherTool = page(MotherToolScreen, "Mothers");
const Ramadan = page(RamadanScreen, "Duas");
const Deeds = page(DeedsScreen, "Home");
const Zakat = page(ZakatScreen, "Duas");
const Sunnah = page(SunnahScreen, "Duas");
const NamazGuide = page(NamazGuideScreen, "Duas");
const Reader = ANDROID ? ReaderScreen : ready(ReaderScreen);
const Qibla = page(QiblaScreen, "Qibla");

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

const Stack = ANDROID ? createNativeStackNavigator() : createReadyStack();
// Android's stack puts the page you came from away, so our swipe back uncovered an empty screen.
// Opened like this, that page stays where it was, under the new one.
const below = ANDROID ? { presentation: "transparentModal", contentStyle: { backgroundColor: "transparent" } } : undefined;
const rise = ANDROID ? { animation: "fade_from_bottom" } : undefined;
const byParams = ({ params }) => idOf(params); // the page made ready for exactly this tile
const Tabs = createTabPages();

function MainTabs() {
  return (
    <Under><Quiet><Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      // Tabs you are not looking at stand still (HoldWhileAway), so a tasbeeh count
      // only redraws the screen in front. They are never taken off the screen or moved:
      // see TabPages.
    >
      <Tabs.Screen name="Home" component={HomeTab} />
      <Tabs.Screen name="Quran" component={QuranTab} />
      <Tabs.Screen name="Tasbeeh" component={TasbeehTab} />
      <Tabs.Screen name="Duas" component={DuasTab} />
      <Tabs.Screen name="Mothers" component={MothersTab} />
    </Tabs.Navigator></Quiet></Under>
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
      <Stack.Navigator screenOptions={ANDROID ? { headerShown: false, freezeOnBlur: false, animation: "slide_from_right", animationDuration: 220, contentStyle: { backgroundColor: colors.bg } } : undefined}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Reader" getId={byParams} component={Reader} options={rise} />
        <Stack.Screen name="Mushaf" component={MushafScreen} options={rise} />
        <Stack.Screen name="Settings" getId={byParams} component={Settings} options={below} />
        <Stack.Screen name="Adhkar" getId={byParams} component={Adhkar} options={below} />
        <Stack.Screen name="Names" getId={byParams} component={Names} options={below} />
        <Stack.Screen name="Prayer" getId={byParams} component={Prayer} options={below} />
        <Stack.Screen name="MotherTool" getId={byParams} component={MotherTool} options={below} />
        <Stack.Screen name="Ramadan" getId={byParams} component={Ramadan} options={below} />
        <Stack.Screen name="Deeds" getId={byParams} component={Deeds} options={below} />
        <Stack.Screen name="Zakat" getId={byParams} component={Zakat} options={below} />
        <Stack.Screen name="Sunnah" getId={byParams} component={Sunnah} options={below} />
        <Stack.Screen name="NamazGuide" getId={byParams} component={NamazGuide} options={below} />
        <Stack.Screen name="Qibla" getId={byParams} component={Qibla} options={below} />
      </Stack.Navigator>
      {ANDROID ? null : <Keeper />}
    </NavigationContainer>
  );
}
