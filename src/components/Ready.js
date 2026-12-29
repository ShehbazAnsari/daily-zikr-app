// Pages that are ready before they are asked for.
//
// Duas opened from Home at once because it is a tab: it was made long ago and only has to be
// shown. Every other tile made its page after the tap, piece by piece, while it was already on its
// way in, and that was the stutter. So now the pages behind the tiles are made in quiet moments,
// one at a time, never while a finger is on the screen, and kept behind the tabs. A tap only has
// to show them, and they open the way a tab does, like a flower.
import React, { memo, startTransition, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Animated, AppState as RNAppState, Easing, Platform, StyleSheet, View } from "react-native";
import { CommonActions, useIsFocused } from "@react-navigation/native";
import { Ctx, LookCtx, makeStore } from "../state/AppState";
import { Door, makeDoor } from "../door";
import { navRef } from "../widgetOpen";
import { idOf, pagesFor } from "../readyList";
import { openable } from "../readyOrder";
import TabShell from "./TabShell";

const WEB = Platform.OS === "web";
// iPhone: the phone fades the page in itself, and the page opens out as the tabs do. Android
// slides it in. The browser has no movement of its own, so it gets both parts here.
const FLOWER = Platform.OS !== "android";
export const OPEN = { duration: 230, easing: Easing.bezier(0.22, 1, 0.36, 1) };
const FROM = 0.955;

const CALLS = ["navigate", "push", "replace", "goBack", "popTo", "popToTop", "canGoBack", "isFocused", "getState", "addListener", "dispatch", "setOptions"];
// A page opened from another page: the one made ready is used if it can be laid over this one
// where it is (see readyOrder.js), or else a new one is made.
function opening(nav, name, params) {
  const { preloadedRoutes = [], routes, index } = nav.getState();
  const made = preloadedRoutes.find((r) => r.name === name && idOf(r.params) === idOf(params));
  return made && !openable(made.key, routes[index].key) ? { ...params, fresh: true } : params;
}
const waiting = new Set(); // pages made and not opened yet

export default function ready(Screen, shell) {
  const Inside = memo(Screen);
  function ReadyPage({ navigation, route }) {
    const focused = useIsFocused();
    const live = useContext(Ctx);
    const liveLook = useContext(LookCtx);
    const [open, setOpen] = useState(focused);
    if (focused && !open) setOpen(true);
    const [door] = useState(() => makeDoor(focused));
    const [held] = useState(() => makeStore(live.get()));
    const [look, setLook] = useState(liveLook);
    const [made, setMade] = useState(!shell && focused);
    useEffect(() => startTransition(() => setMade(true)), []);

    // The same two for as long as the page lives: opening it must not draw it again.
    const nav = useRef(navigation);
    nav.current = navigation;
    const [calls] = useState(() => ({
      ...Object.fromEntries(CALLS.map((k) => [k, (...a) => nav.current[k](...a)])),
      navigate: (name, params) => nav.current.navigate(name, opening(nav.current, name, params)),
      push: (name, params) => nav.current.push(name, opening(nav.current, name, params)),
    }));
    const { key, name } = route;
    const id = idOf(route.params);
    const place = useMemo(() => ({ key, name, params: route.params }), [key, name, id]); // eslint-disable-line react-hooks/exhaustive-deps

    // While it waits everything it sees stands still; the Keeper brings it up to date in the quiet.
    const now = useRef(liveLook);
    now.current = liveLook;
    const refresh = useCallback(() => startTransition(() => { held.set(live.get()); setLook(now.current); }), [held, live]);
    useEffect(() => {
      if (open) return undefined;
      const me = { key, name, id, refresh, stale: () => held.get() !== live.get() };
      waiting.add(me);
      return () => waiting.delete(me);
    }, [open, key, name, id, refresh, held, live]);

    const scale = useRef(new Animated.Value(FLOWER ? FROM : 1)).current;
    const fade = useRef(new Animated.Value(WEB ? 0 : 1)).current;
    useLayoutEffect(() => {
      if (!open) return undefined;
      const h = held.get();
      const v = live.get();
      // Another language or night instead of day is right from the first frame; the rest follows.
      if (h.night !== v.night || h.lang !== v.lang) held.set(v);
      else if (h !== v) startTransition(() => held.set(v));
      const off = live.subscribe(held.set);
      door.go();
      if (FLOWER) Animated.timing(scale, { ...OPEN, toValue: 1, useNativeDriver: !WEB }).start();
      if (WEB) Animated.timing(fade, { ...OPEN, toValue: 1, useNativeDriver: false }).start();
      return off;
    }, [open, live, held, door, scale, fade]);

    return (
      <Door.Provider value={door}>
        <LookCtx.Provider value={open ? liveLook : look}>
          <Ctx.Provider value={held}>
            <Animated.View collapsable={false} style={[styles.fill, { opacity: fade, transform: [{ scale }] }]}>
              {made ? <Inside navigation={calls} route={place} /> : shell ? <TabShell name={shell} /> : null}
            </Animated.View>
          </Ctx.Provider>
        </LookCtx.Provider>
      </Door.Provider>
    );
  }
  ReadyPage.displayName = `Ready(${Screen.displayName || Screen.name || "Screen"})`;
  return ReadyPage;
}

// When a finger last touched the tabs.
let touched = 0;
const touch = () => { touched = Date.now(); };
export const Quiet = ({ children }) => <View style={styles.fill} onTouchStart={touch} onTouchMove={touch} onTouchEnd={touch}>{children}</View>;

export const START_MS = 2600; // opening the app comes first
export const STILL_MS = 500; // no finger for this long
const EVERY_MS = 160; // between two pages
const REST_MS = 900;
export function Keeper() {
  const live = useContext(Ctx);
  useEffect(() => {
    let id;
    const step = () => {
      id = setTimeout(step, work() ? EVERY_MS : REST_MS);
    };
    const work = () => {
      if (!navRef.isReady() || RNAppState.currentState === "background") return false;
      const root = navRef.getRootState();
      if (!root || root.index !== 0) return false; // a page is in front: it has the phone to itself
      if (Date.now() - touched < STILL_MS) return true;
      const tabs = root.routes[0].state;
      const tab = tabs ? tabs.routes[tabs.index].name : "Home";
      const there = new Set((root.preloadedRoutes || []).map((r) => r.name + idOf(r.params)));
      const mine = pagesFor(tab, live.get());
      const next = mine.find(([name, params]) => !there.has(name + idOf(params)));
      if (next) {
        navRef.dispatch({ ...CommonActions.preload(next[0], next[1]), target: root.key });
        return true;
      }
      if (tab === "Tasbeeh" || tab === "Quran") return false; // counting and reading come first
      const names = new Set(mine.map(([name, params]) => name + idOf(params)));
      const old = [...waiting].find((p) => names.has(p.name + p.id) && p.stale());
      if (old) old.refresh();
      return !!old;
    };
    id = setTimeout(step, START_MS);
    return () => clearTimeout(id);
  }, [live]);
  return null;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
