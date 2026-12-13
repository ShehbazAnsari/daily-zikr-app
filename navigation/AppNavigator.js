import React, { useMemo } from "react";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useApp } from "../src/state/AppState";
import TabBar from "../src/components/TabBar";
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
import withSwipeBack from "../src/components/SwipeBack";

// Every inner page goes back with a left-to-right swipe (the reader keeps
// its own swipes for turning pages).
const Settings = withSwipeBack(SettingsScreen);
const Adhkar = withSwipeBack(AdhkarScreen);
const Names = withSwipeBack(NamesScreen);
const Prayer = withSwipeBack(PrayerScreen);
const MotherTool = withSwipeBack(MotherToolScreen);
const Ramadan = withSwipeBack(RamadanScreen);
const Zakat = withSwipeBack(ZakatScreen);
const Sunnah = withSwipeBack(SunnahScreen);

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      // freezeOnBlur: tabs you are not looking at wait to redraw until you come back,
      // so a tap in Settings or a tasbeeh count only redraws the screen in front.
      screenOptions={{ headerShown: false, animation: "fade", lazy: true, freezeOnBlur: true }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Quran" component={QuranScreen} />
      <Tabs.Screen name="Tasbeeh" component={TasbeehScreen} />
      <Tabs.Screen name="Duas" component={DuasScreen} />
      <Tabs.Screen name="Mothers" component={MothersScreen} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { colors, night } = useApp();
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
          freezeOnBlur: true,
          animation: "slide_from_right",
          animationDuration: 280,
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
      </Stack.Navigator>
    </NavigationContainer>
  );
}
