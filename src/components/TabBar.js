import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { BeadsIcon, BookIcon, HeartIcon, HomeIcon, MoonStarIcon } from "./Icons";
import { useLook } from "../state/AppState";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

const ICONS = { Home: HomeIcon, Quran: BookIcon, Tasbeeh: BeadsIcon, Duas: MoonStarIcon, Mothers: HeartIcon };
const READY_AFTER = 1300;
const READY_STEP = 450;
const READY_LATER = 2500;
const SPRING = { damping: 16, stiffness: 220, mass: 0.7 };

// Floating tab bar whose colour follows the section you are in.
// Like Instagram's bar: the chosen tab grows a little and pops when tapped,
// the others shrink back, and a soft highlight slides to the chosen tab.
export default function TabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { colors, mother, tasbeehColors, duas, quran } = useLook();
  const current = state.routes[state.index].name;
  const [barW, setBarW] = useState(0);
  const count = state.routes.length;
  const pad = 6;
  const itemW = barW ? (barW - pad * 2) / count : 0;

  let bg = colors.nav;
  let idle = colors.navIdle;
  let active = gold.bright;
  if (current === "Tasbeeh") {
    bg = tasbeehColors.nav;
    idle = "#ADA8D2";
  } else if (current === "Quran") {
    bg = quran.nav;
    idle = quran.navIdle;
  } else if (current === "Duas") {
    bg = duas.nav;
    idle = duas.navIdle;
  } else if (current === "Mothers") {
    bg = mother.nav;
    idle = mother.navIdle;
    active = mother.navActive;
  }

  // Once Home is on screen, the other tabs are made ready one by one in the
  // quiet, so the first touch on each opens it at once. A touch stops that work
  // and it goes on later: it must never compete with the tab being opened.
  const queue = useRef(null);
  const timer = useRef(null);
  const readyNext = (wait) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const name = queue.current.shift();
      if (!name) return;
      navigation.preload(name);
      readyNext(READY_STEP);
    }, wait);
  };
  useEffect(() => {
    queue.current = state.routes.filter((_, i) => i !== state.index).map((r) => r.name);
    readyNext(READY_AFTER);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const opened = (name) => {
    if (!queue.current || !queue.current.length) return;
    queue.current = queue.current.filter((n) => n !== name);
    readyNext(READY_LATER);
  };

  const slide = useSharedValue(state.index);
  useEffect(() => {
    slide.value = withSpring(state.index, SPRING);
  }, [state.index, slide]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: pad + slide.value * itemW }] }));

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View
        style={[styles.bar, { backgroundColor: bg }]}
        accessibilityRole="tablist"
        onLayout={(e) => setBarW(e.nativeEvent.layout.width)}
      >
        {itemW > 0 ? (
          <Animated.View pointerEvents="none" style={[styles.pill, { width: itemW, borderColor: active + "55", backgroundColor: active + "1F" }, pill]} />
        ) : null}
        {state.routes.map((route, i) => (
          <TabItem
            key={route.key}
            name={route.name}
            focused={state.index === i}
            active={active}
            idle={idle}
            onLift={() => {
              "worklet";
              slide.value = withSpring(i, SPRING);
            }}
            onPress={() => {
              const e = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (state.index !== i && !e.defaultPrevented) {
                opened(route.name);
                navigation.navigate(route.name);
              }
            }}
          />
        ))}
      </View>
    </View>
  );
}

function TabItem({ name, focused, active, idle, onPress, onLift }) {
  const Icon = ICONS[name];
  const p = useSharedValue(focused ? 1 : 0);
  const pop = useSharedValue(1);

  useEffect(() => {
    p.value = withSpring(focused ? 1 : 0, SPRING);
  }, [focused, p]);

  // The answer to a finger is drawn on the UI thread: the icon gives way and the
  // highlight sets off at once, even while the phone is still busy starting up.
  // It only watches (it never takes the touch), so the press itself is untouched.
  const size = useSharedValue(0);
  const watch = useMemo(() => Gesture.Manual()
    .onTouchesDown(() => {
      "worklet";
      pop.value = withTiming(0.82, { duration: 90 });
    })
    .onTouchesUp((e, manager) => {
      "worklet";
      const f = e.changedTouches[0];
      pop.value = withSequence(withSpring(1.18, { damping: 6, stiffness: 320 }), withSpring(1, SPRING));
      if (f && f.x >= 0 && f.x <= size.value && f.y >= 0 && f.y <= 58) onLift();
      manager.fail();
    })
    .onTouchesCancelled((e, manager) => {
      "worklet";
      pop.value = withSpring(1, SPRING);
      manager.fail();
    }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(p.value, [0, 1], [2, -2]) },
      { scale: interpolate(p.value, [0, 1], [0.9, 1.12]) * pop.value },
    ],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 1], [0.75, 1]),
    transform: [{ scale: interpolate(p.value, [0, 1], [0.94, 1]) }],
  }));
  const dot = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ scale: p.value }] }));

  return (
    <GestureDetector gesture={watch}>
    <View collapsable={false} style={styles.item} onLayout={(e) => { size.value = e.nativeEvent.layout.width; }}>
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={t(name)}
      onPress={() => {
        if (!focused) Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={styles.press}
    >
      <Animated.View style={iconStyle}>
        <Icon color={focused ? active : idle} />
      </Animated.View>
      <Animated.Text
        style={[styles.label, { color: focused ? active : idle, fontFamily: focused ? fonts.bodyBold : fonts.bodyMedium }, t(name).length > 8 && { fontSize: t(name).length > 10 ? 8.5 : 9.5 }, labelStyle]}
        numberOfLines={1}
      >
        {t(name)}
      </Animated.Text>
      <Animated.View style={[styles.dot, { backgroundColor: active }, dot]} />
    </Pressable>
    </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: 16 },
  bar: {
    width: "100%",
    maxWidth: 520,
    height: 70,
    borderRadius: 26,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  pill: { position: "absolute", left: 0, top: 6, bottom: 6, borderRadius: 20, borderWidth: 1 },
  item: { flex: 1, height: 58 },
  press: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  label: { fontSize: 10.5, textAlign: "center" },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
});

export const TAB_BAR_SPACE = 100;
