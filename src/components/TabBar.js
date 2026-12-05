import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import PressableScale from "./PressableScale";
import { BeadsIcon, BookIcon, HeartIcon, HomeIcon, MoonStarIcon } from "./Icons";
import { useApp } from "../state/AppState";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";

const ICONS = { Home: HomeIcon, Surahs: BookIcon, Tasbeeh: BeadsIcon, Duas: MoonStarIcon, Mothers: HeartIcon };

// Floating tab bar whose colour follows the section you are in.
export default function TabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, mother, tasbeehColors, duas } = useApp();
  const current = state.routes[state.index].name;

  let bg = colors.nav;
  let idle = colors.navIdle;
  let active = gold.bright;
  if (current === "Tasbeeh") {
    bg = tasbeehColors.nav;
    idle = "#9FB6C2";
  } else if (current === "Duas") {
    bg = duas.nav;
    idle = duas.navIdle;
  } else if (current === "Mothers") {
    bg = mother.nav;
    idle = mother.navIdle;
    active = mother.navActive;
  }

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.bar, { backgroundColor: bg }]} accessibilityRole="tablist">
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const Icon = ICONS[route.name];
          const color = focused ? active : idle;
          return (
            <PressableScale
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={route.name}
              onPress={() => {
                const e = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
              }}
              style={styles.item}
            >
              <Icon color={color} />
              <Text style={[styles.label, { color, fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium }]}>{route.name}</Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: 16 },
  bar: {
    width: "100%",
    maxWidth: 520,
    height: 68,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  item: { flex: 1, minWidth: 52, height: 56, alignItems: "center", justifyContent: "center", gap: 3 },
  label: { fontSize: 11 },
});

export const TAB_BAR_SPACE = 100;
