import React from "react";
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
import SettingsScreen from "../src/screens/SettingsScreen";
import DuasScreen from "../src/screens/DuasScreen";
import AdhkarScreen from "../src/screens/AdhkarScreen";
import NamesScreen from "../src/screens/NamesScreen";
import PrayerScreen from "../src/screens/PrayerScreen";
import MotherToolScreen from "../src/screens/MotherToolScreen";
import RamadanScreen from "../src/screens/RamadanScreen";

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, animation: "fade", lazy: true }}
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
  const theme = { ...base, colors: { ...base.colors, background: colors.bg, card: colors.card, primary: colors.ink } };
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right", animationDuration: 280, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Reader" component={ReaderScreen} options={{ animation: "fade_from_bottom" }} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Adhkar" component={AdhkarScreen} />
        <Stack.Screen name="Names" component={NamesScreen} />
        <Stack.Screen name="Prayer" component={PrayerScreen} />
        <Stack.Screen name="MotherTool" component={MotherToolScreen} />
        <Stack.Screen name="Ramadan" component={RamadanScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
