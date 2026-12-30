// The stack of pages over the tabs.
//
// The library's own stack keeps a page that was made ready outside the window, where a phone
// draws nothing: its letters, patterns and pictures were still drawn after the tap, and an
// iPhone stood still for that. A tab does not have this, because it lies in the window all the
// time, only not seen. So here every page does: open or waiting, it is on the screen from the
// day it is made, and opening it changes nothing but how much of it shows. No page is ever moved
// or taken off for another; what is on top is said by its height alone (as in TabPages).
import React, { createContext, memo, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
import { StackRouter, createNavigatorFactory, useNavigationBuilder } from "@react-navigation/native";
import { LayoutAnimationConfig } from "react-native-reanimated";
import { keepOrder } from "../readyOrder";
import { BLOOM } from "./TabPages";
import { ANDROID, AndroidFace, closeLook, makeLook, openLook } from "./androidFace";
import Meter, { METER, meterLift, meterOpen } from "./Meter";
import { Stage } from "./tabStage";

const native = Platform.OS !== "web";
// Fading a whole page is heavy on an Android phone: there it is solid at once and only opens out.
const solid = ANDROID;
const FROM = 0.955;
export const CLOSE_MS = 170;
const height = (n) => (Platform.OS === "android" ? { elevation: n } : { zIndex: n });

const Inner = createContext(null);
// Nothing on a page plays a farewell of its own when the whole page goes.
const Slot = () => <LayoutAnimationConfig skipExiting>{useContext(Inner)}</LayoutAnimationConfig>;
const SLOT = <Slot />;
// Its own part, so that nothing drawn anew ever writes over what the drawing thread is moving.
const Face = memo(function Face({ look }) {
  return <Animated.View collapsable={false} style={[styles.fill, { opacity: look.opacity, transform: [{ scale: look.scale }] }]}><Slot /></Animated.View>;
});
const Layer = memo(function Layer({ look, z, on, away, children }) {
  return (
    <View collapsable={false} pointerEvents={on ? "box-none" : "none"} aria-hidden={!on}
      accessibilityElementsHidden={!on} importantForAccessibility={on ? "auto" : "no-hide-descendants"}
      style={[StyleSheet.absoluteFill, height(z), away && (solid ? styles.unseen : styles.away)]}>
      <Inner.Provider value={children}>{solid ? <AndroidFace look={look}>{SLOT}</AndroidFace> : <Face look={look} />}</Inner.Provider>
    </View>
  );
});

const Box = METER ? ({ children }) => <View style={styles.fill} onTouchEnd={meterLift}>{children}</View> : React.Fragment;

function ReadyStack({ initialRouteName, children, screenOptions }) {
  const { state, describe, descriptors, NavigationContent } = useNavigationBuilder(StackRouter, { initialRouteName, children, screenOptions });
  const root = state.routes[0].key;
  const looks = useRef({}).current;
  const lookOf = (key) => {
    const shown = key === root;
    looks[key] = looks[key] || (solid ? makeLook(shown ? 1 : FROM) : { opacity: new Animated.Value(shown ? 1 : 0), scale: new Animated.Value(shown ? 1 : FROM) });
    return looks[key];
  };

  // A page that was closed stays for as long as it takes to go.
  const drawn = useRef({}).current;
  const last = useRef(state.routes);
  const [, again] = useState(0);
  const going = useRef([]);
  const open = new Set(state.routes.map((r) => r.key));
  const left = last.current.filter((r) => !open.has(r.key) && !going.current.some((g) => g.key === r.key));
  going.current = [...going.current.filter((r) => !open.has(r.key)), ...left];

  useLayoutEffect(() => {
    const before = last.current;
    if (before === state.routes) return;
    last.current = state.routes;
    const was = new Set(before.map((r) => r.key));
    const move = (look, to, opacity, duration) => Animated.parallel([
      Animated.timing(look.scale, { ...BLOOM, duration, toValue: to, useNativeDriver: native }),
      Animated.timing(look.opacity, { ...BLOOM, duration, toValue: opacity, useNativeDriver: native }),
    ]);
    state.routes.forEach((r) => {
      if (was.has(r.key)) return;
      if (METER) meterOpen(r.name + (r.params ? ` ${Object.values(r.params)[0]}` : ""), !!drawn[r.key] && waited.current.has(r.key));
      const look = lookOf(r.key);
      if (solid) { openLook(look, BLOOM.duration); return; }
      look.scale.setValue(FROM);
      look.opacity.setValue(0);
      move(look, 1, 1, BLOOM.duration).start();
    });
    left.forEach((r) => {
      const gone = () => {
        going.current = going.current.filter((g) => g.key !== r.key);
        delete looks[r.key];
        delete drawn[r.key];
        again((n) => n + 1);
      };
      if (solid) { closeLook(lookOf(r.key), CLOSE_MS); setTimeout(gone, CLOSE_MS + 30); }
      else move(lookOf(r.key), FROM, 0, CLOSE_MS).start(gone);
    });
  }, [state.routes]); // eslint-disable-line react-hooks/exhaustive-deps
  // A page let go of before it was ever opened leaves nothing behind.
  useEffect(() => {
    const here = new Set([...state.routes, ...state.preloadedRoutes, ...going.current].map((r) => r.key));
    Object.keys(drawn).forEach((k) => { if (!here.has(k)) { delete drawn[k]; delete looks[k]; } });
  }, [state, drawn, looks]);
  useEffect(() => () => !solid && Object.values(looks).forEach((l) => { l.opacity.stopAnimation(); l.scale.stopAnimation(); }), [looks]);

  const waited = useRef(new Set()); // for the meter
  if (METER) state.preloadedRoutes.forEach((r) => waited.current.add(r.key));
  const order = useRef([]);
  const list = keepOrder(order.current, [...state.routes, ...going.current], state.preloadedRoutes);
  order.current = list.map((r) => r.key);
  const top = state.routes[state.index].key;
  return (
    <NavigationContent>
      <Box><Stage collapsable={false} style={styles.fill}>
        {list.map((r) => {
          const at = state.routes.findIndex((x) => x.key === r.key);
          const leaving = at < 0 && going.current.some((g) => g.key === r.key);
          if (!leaving) drawn[r.key] = (descriptors[r.key] || describe(r, true)).render();
          return (
            <Layer key={r.key} look={lookOf(r.key)} on={r.key === top} z={at >= 0 ? at + 1 : leaving ? state.routes.length + 1 : 0}
              away={(solid || !native) && at < 0 && !leaving}>
              {drawn[r.key]}
            </Layer>
          );
        })}
      </Stage></Box>
      {METER ? <Meter /> : null}
    </NavigationContent>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, away: { visibility: "hidden" }, unseen: { opacity: 0 } });
export const createReadyStack = createNavigatorFactory(ReadyStack);
