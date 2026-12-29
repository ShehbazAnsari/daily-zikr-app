// Pages that are ready before they are asked for.
//
// Duas opened from Home at once because it is a tab: it was made long ago and only has to be
// shown. Every other tile made its page after the tap, piece by piece, while it was already on its
// way in, and that was the stutter. So now the pages behind the tiles are made in quiet moments,
// one at a time, never while a finger is on the screen, and kept in the window, unseen (see
// ReadyStack.js). A tap only has to show them, and they open the way a tab does, like a flower.
import React, { memo, startTransition, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppState as RNAppState, Platform, StyleSheet, View } from "react-native";
import { CommonActions, useIsFocused } from "@react-navigation/native";
import { Ctx, LookCtx, makeStore } from "../state/AppState";
import { Door, makeDoor } from "../door";
import { navRef } from "../widgetOpen";
import { idOf, pagesFor } from "../readyList";
import TabShell from "./TabShell";

const CALLS = ["navigate", "push", "replace", "goBack", "popTo", "popToTop", "canGoBack", "isFocused", "getState", "addListener", "dispatch", "setOptions"];
const LEAN = Platform.OS === "android" || process.env.EXPO_PUBLIC_LEAN === "1";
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
    const [calls] = useState(() => Object.fromEntries(CALLS.map((k) => [k, (...a) => nav.current[k](...a)])));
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

    useLayoutEffect(() => {
      if (!open) return undefined;
      const h = held.get();
      const v = live.get();
      // Another language or night instead of day is right from the first frame; the rest follows.
      if (h.night !== v.night || h.lang !== v.lang) held.set(v);
      else if (h !== v) startTransition(() => held.set(v));
      const off = live.subscribe(held.set);
      door.go();
      return off;
    }, [open, live, held, door]);

    return (
      <Door.Provider value={door}>
        <LookCtx.Provider value={open ? liveLook : look}>
          <Ctx.Provider value={held}>
            {made ? <Inside navigation={calls} route={place} /> : shell ? <TabShell name={shell} /> : null}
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
      const mine = pagesFor(tab, live.get(), LEAN, (n) => (root.preloadedRoutes || []).some((r) => r.name === n));
      if (LEAN) {
        // What this tab does not need is let go first, one page at a time.
        const keep = new Set(mine.map(([name, params]) => name + idOf(params)));
        const extra = root.preloadedRoutes.find((r) => !keep.has(r.name + idOf(r.params)));
        if (extra) {
          navRef.dispatch({ ...CommonActions.reset({ ...root, preloadedRoutes: root.preloadedRoutes.filter((r) => r !== extra) }), target: root.key });
          return true;
        }
      }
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
