// The five tabs. Every page is put on screen once and never taken off or moved again.
//
// The usual tab view (bottom-tabs over react-native-screens) puts the chosen page last with
// zIndex. On Android that is a real change of order: pages are taken off the screen and put
// back on every switch, more of them when going back to a tab on the left, and that is what
// made going back slow on phones. Here the order never changes: the arriving page is lifted
// over the others with elevation, which only changes what is drawn on top (on Android only in
// a box of our own, see tabStage.js).
import React, { createContext, memo, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { TabRouter, createNavigatorFactory, useNavigationBuilder } from "@react-navigation/native";
import { Stage, lifts } from "./tabStage";
import { ANDROID, AndroidFace, FROM as REST, makeLook, openLook, setLook } from "./androidFace";

// The new page opens from its middle like a flower over the old one, which stays solid and
// swells a little beneath, so nothing shows through. Drawn by the phone's own drawing thread.
export const BLOOM = { duration: 230, easing: Easing.bezier(0.22, 1, 0.36, 1) };
const FROM = 0.955;
const UNDER = 1.03;
const native = Platform.OS !== "web";
// Fading a whole page makes an Android phone paint it aside first, on every frame, and here it
// was two pages at once. There the new page is solid from the start and only opens out.
const solid = ANDROID;
// Tabs tapped quickly one after the other change at once: a page still opening while the next
// one starts is what piled up and made the phone fall behind.
export const QUICK_MS = 450;
const lifted = Platform.OS === "android" ? { elevation: 1 } : { zIndex: 1 };
const lowered = Platform.OS === "android" ? { elevation: 0 } : { zIndex: 0 };

const Page = memo(function Page({ look, on, away, children, name }) {
  console.log("PROBE page", name, "on", on, "away", !!away, "scale", look.scale.value);
  return (
    <View collapsable={false} pointerEvents={on ? "box-none" : "none"} aria-hidden={!on}
      accessibilityElementsHidden={!on} importantForAccessibility={on ? "auto" : "no-hide-descendants"}
      style={[StyleSheet.absoluteFill, on ? lifted : lowered, away ? (solid ? styles.unseen : styles.away) : null]}>
      <Inner.Provider value={children}>{solid ? <AndroidFace look={look}><View collapsable={false} onLayout={(e) => console.log("PROBE layout", name, JSON.stringify(e.nativeEvent.layout))} style={{ flex: 1, borderWidth: 8, borderColor: "lime", backgroundColor: "rgba(0,0,255,0.25)" }}>{SLOT}</View></AndroidFace> : <Face look={look} />}</Inner.Provider>
      <View collapsable={false} style={{ position: "absolute", left: 100, top: 40, width: 60, height: 30, backgroundColor: "red" }} />
    </View>
  );
});

// Its own part, so that a change of tab never writes over what the drawing thread is moving.
const Inner = createContext(null);
const Slot = () => { const x = useContext(Inner); console.log("PROBE slot", x ? "has" : "EMPTY"); return x; };
const SLOT = <Slot />;
const Face = memo(function Face({ look }) {
  return <Animated.View style={[styles.fill, { opacity: look.opacity, transform: [{ scale: look.scale }] }]}><Slot /></Animated.View>;
});

function TabPages({ initialRouteName, backBehavior, children, screenOptions, tabBar }) {
  const { state, descriptors, navigation, render } = useNavigationBuilder(TabRouter, { initialRouteName, backBehavior, children, screenOptions });
  const chosen = state.routes[state.index].key;

  const looks = useRef({}).current;
  state.routes.forEach((r) => {
    looks[r.key] = looks[r.key] || (solid ? makeLook(r.key === chosen ? 1 : REST) : { opacity: new Animated.Value(r.key === chosen ? 1 : 0), scale: new Animated.Value(1) });
  });
  // Once opened or made ready, a page stays.
  const seen = useRef(new Set()).current;
  state.routes.forEach((r) => { if (r.key === chosen || state.preloadedRouteKeys?.includes(r.key)) seen.add(r.key); });

  // The page being left, for as long as it is still seen. In the browser a page at rest is also
  // hidden from the keyboard and from a search in the page.
  const [moving, setMoving] = useState(null);
  const [, settle] = useState(0);
  const last = useRef(chosen);
  const at = useRef(0); // when a tab was last changed
  useLayoutEffect(() => {
    const from = last.current;
    if (from === chosen) return undefined;
    last.current = chosen;
    if (solid) {
      const time = Date.now();
      const place = (key) => state.routes.findIndex((r) => r.key === key);
      const quick = (!lifts && place(chosen) < place(from)) || time - at.current < QUICK_MS;
      at.current = time;
      if (quick) setLook(looks[chosen], 1);
      else openLook(looks[chosen], BLOOM.duration);
      setMoving(quick ? null : from);
      settle((n) => n + 1); // the page left is put out by being drawn once more
      const id = setTimeout(() => {
        setMoving(null);
        Object.entries(looks).forEach(([key, l]) => { if (key !== last.current) setLook(l, REST); });
      }, quick ? 0 : BLOOM.duration + 40);
      return () => clearTimeout(id);
    }
    if (!native) setMoving(from);
    Object.entries(looks).forEach(([key, l]) => {
      l.opacity.stopAnimation();
      l.scale.stopAnimation();
      if (key !== chosen && key !== from) l.opacity.setValue(0);
    });
    const now = looks[chosen];
    const old = looks[from];
    const time = Date.now();
    const place = (key) => state.routes.findIndex((r) => r.key === key);
    // Where the new page cannot come in front of the old one, it would open unseen behind it.
    const unseen = !lifts && place(chosen) < place(from);
    const quick = unseen || time - at.current < QUICK_MS;
    at.current = time;
    if (quick) {
      now.scale.setValue(1);
      now.opacity.setValue(1);
      old.opacity.setValue(0);
      old.scale.setValue(1);
      if (!native) setMoving(null);
      return undefined;
    }
    now.opacity.setValue(0);
    now.scale.setValue(FROM);
    old.opacity.setValue(1);
    old.scale.setValue(1);
    const to = (v, toValue) => Animated.timing(v, { ...BLOOM, toValue, useNativeDriver: native });
    Animated.parallel([to(now.opacity, 1), to(now.scale, 1), to(old.scale, UNDER)]).start(({ finished }) => {
      if (!finished || last.current !== chosen) return;
      old.opacity.setValue(0); // gone only once the new page is solid
      old.scale.setValue(1);
      if (!native) setMoving(null);
    });
    return undefined;
  }, [chosen, looks]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nothing is left half open if the whole app goes away in between.
  useEffect(() => () => !solid && Object.values(looks).forEach((l) => { l.opacity.stopAnimation(); l.scale.stopAnimation(); }), [looks]);

  return render(
    <View style={styles.fill}>
      <View collapsable={false} style={styles.pages}><Stage collapsable={false} style={styles.fill}>
        {state.routes.map((r) => (seen.has(r.key) ? (
          <Page key={r.key} name={r.name} look={looks[r.key]} on={r.key === chosen} away={(solid || !native) && r.key !== chosen && r.key !== moving && r.key !== last.current}>
            {descriptors[r.key].render()}
          </Page>
        ) : null))}
      </Stage></View>
      {tabBar({ state, descriptors, navigation })}
    </View>,
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pages: { flex: 1, overflow: "hidden" },
  away: { visibility: "hidden" },
  unseen: { opacity: 0 },
});

export const createTabPages = createNavigatorFactory(TabPages);
