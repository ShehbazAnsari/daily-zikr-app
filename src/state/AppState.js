import React, { createContext, startTransition, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppState as RNAppState, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initialState, isNight, localDate, rollDay, sanitize } from "./logic";
import { clockNow, setClock } from "../clock";
import { setLang } from "../i18n";
import { setMoon } from "../hijri";
import { FIRST_MOON, newestMoon, savedMoon } from "../moonList";
import { countryOf } from "../data/cities";
import { motherPalettes, palettes, tasbeehPalettes, duasPalettes, quranPalettes } from "../theme/colors";
import { syncWidget } from "../widgetSync";

const KEY = "dailyzikr:state:v1";
// The saved data goes straight to the parts that asked for it. Handed down as a plain
// context value, every tasbeeh tap made React walk through every screen that is
// open to find them, and the more was saved the longer that took.
export const makeStore = (first) => {
  let value = first;
  const subs = new Set();
  return {
    get: () => value,
    set(v) {
      if (v === value) return;
      value = v;
      [...subs].forEach((f) => f(v));
    },
    subscribe(f) {
      subs.add(f);
      return () => { subs.delete(f); };
    },
  };
};
export const Ctx = createContext(null); // holds such a store, always the same one
// The same, without the saved data: colours, clock and language. Parts that need
// only these are not drawn again on every tasbeeh tap.
export const LookCtx = createContext(null);

export function AppStateProvider({ children }) {
  const [state, setState] = useState(() => initialState());
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => clockNow());
  const [moon, setMoonList] = useState(FIRST_MOON);
  const saveTimer = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const loadedRef = useRef(false);
  loadedRef.current = loaded;
  // If the phone's storage could not be read, never write over it: the
  // user's real progress may still be there next time.
  const canSave = useRef(true);

  // Load once. Anything unreadable or out of range is replaced by defaults.
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        let parsed = null;
        try {
          parsed = raw ? JSON.parse(raw) : null;
        } catch {
          // Damaged data: keep a copy aside before starting fresh.
          AsyncStorage.setItem(`${KEY}:damaged`, String(raw).slice(0, 500_000)).catch(() => {});
          parsed = null;
        }
        if (alive) setState(rollDay(sanitize(parsed)));
      })
      .catch(() => {
        canSave.current = false;
      })
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  // The announced Hijri months: the list saved on this phone, then the newest
  // from the website when there is internet (also each time the app is opened again).
  useEffect(() => {
    let alive = true;
    const show = (list) => {
      if (!alive || !list) return;
      setMoonList(list);
      setNow(clockNow()); // everything that shows a date looks again
    };
    const ask = () => (Platform.OS === "web" ? null : newestMoon().then(show));
    savedMoon().then(show).then(ask);
    const sub = RNAppState.addEventListener("change", (st) => st === "active" && ask());
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  // Save shortly after each change (batched so fast tasbeeh taps stay smooth).
  useEffect(() => {
    if (!loaded || !canSave.current) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
      syncWidget(state);
    }, 400);
    return () => clearTimeout(saveTimer.current);
  }, [state, loaded]);

  // Keep the clock fresh for auto theme and day roll-over.
  useEffect(() => {
    const tick = () => {
      setNow(clockNow());
      setState((s) => rollDay(s, localDate()));
    };
    const id = setInterval(tick, 60_000);
    const sub = RNAppState.addEventListener("change", (st) => {
      if (st === "active") tick();
      if (st === "background" && loadedRef.current && canSave.current) {
        AsyncStorage.setItem(KEY, JSON.stringify(stateRef.current)).catch(() => {});
        syncWidget(stateRef.current, new Date(), true);
      }
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);

  const update = useCallback((fn) => setState((s) => fn(s)), []);
  // Preview builds only (see clock.js): jump the clock and redraw.
  const travel = useCallback((date) => {
    setClock(date);
    setNow(clockNow());
  }, []);

  // The chosen language is set before anything below renders.
  setLang(state.lang);
  // So is the country, whose moon the Hijri date follows.
  const { lat, lon, country } = state.prayer;
  const moonCountry = useMemo(() => countryOf({ lat, lon, country }), [lat, lon, country]);
  setMoon(moonCountry, moon);
  const getState = useCallback(() => stateRef.current, []);
  const look = useMemo(() => {
    const night = isNight(state.theme, now);
    // One day/night setting for the whole app (Home chip or Settings).
    const motherNight = night;
    return {
      getState,
      loaded,
      update,
      night,
      colors: night ? palettes.night : palettes.day,
      mother: motherNight ? motherPalettes.night : motherPalettes.day,
      motherNight,
      tasbeehColors: night ? tasbeehPalettes.night : tasbeehPalettes.day,
      duas: night ? duasPalettes.night : duasPalettes.day,
      quran: night ? quranPalettes.night : quranPalettes.day,
      now,
      travel,
      lang: state.lang,
      moon,
    };
  }, [state.theme, state.lang, moonCountry, moon, loaded, update, getState, now, travel]);
  const value = useMemo(() => ({ ...look, state }), [look, state]);
  const [store] = useState(() => makeStore(value));
  // Before the frame is drawn, so nothing is ever seen half changed.
  useLayoutEffect(() => store.set(value), [store, value]);

  return (
    <LookCtx.Provider value={look}>
      <Ctx.Provider value={store}>{children}</Ctx.Provider>
    </LookCtx.Provider>
  );
}

// Around a tab: while another screen is in front, everything it sees stands
// still, so counting on the tasbeeh or the clock moving on does not also redraw
// the tabs behind. Colours and language still change at once. When it is shown
// again it is on screen first, as it was, and catches up right after, in small
// pieces that give way to a finger.
// `near`: its tab is chosen but a page lies over it (the Quran reader over the
// Quran tab). Then it catches up quietly behind, so coming back shows nothing jump.
const BACK_MS = 240;
const NEAR_MS = 500;
export function HoldWhileAway({ active, near = false, children }) {
  const live = useContext(Ctx);
  const [held] = useState(() => makeStore(live.get()));
  const open = useRef(active); // follows every change
  const covered = useRef(false); // a page lay over its tab, as opposed to another tab being open
  const nearRef = useRef(near && !active);
  const due = useRef(null);
  const later = useCallback(() => {
    clearTimeout(due.current);
    if (open.current || !nearRef.current || held.get() === live.get()) return;
    due.current = setTimeout(() => startTransition(() => held.set(live.get())), NEAR_MS);
  }, [held, live]);
  useLayoutEffect(() => {
    const see = (v) => {
      const h = held.get();
      if (open.current || h.night !== v.night || h.lang !== v.lang || h.loaded !== v.loaded) held.set(v);
      else later();
    };
    see(live.get());
    return live.subscribe(see);
  }, [held, live, later]);
  useEffect(() => {
    if (!active) { open.current = false; return undefined; }
    const catchUp = () => { open.current = true; startTransition(() => held.set(live.get())); };
    if (!covered.current) { catchUp(); return undefined; }
    // Coming back from a page: it has the phone to itself until it has slid away.
    const id = setTimeout(catchUp, BACK_MS);
    return () => clearTimeout(id);
  }, [active, held, live]);
  useEffect(() => {
    if (!active) covered.current = near;
    nearRef.current = near && !active;
    later();
    return () => clearTimeout(due.current);
  }, [active, near, later]);
  return <Ctx.Provider value={held}>{children}</Ctx.Provider>;
}

export function useLook() {
  const v = useContext(LookCtx);
  if (!v) throw new Error("useLook must be used inside AppStateProvider");
  return v;
}

export function useApp() {
  const store = useContext(Ctx);
  if (!store) throw new Error("useApp must be used inside AppStateProvider");
  const [v, setV] = useState(store.get);
  useLayoutEffect(() => {
    setV(store.get());
    return store.subscribe(setV);
  }, [store]);
  return v;
}
