import React, { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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
const Ctx = createContext(null);
// The same, without the saved data: colours, clock and language. Parts that need
// only these are not drawn again on every tasbeeh tap.
const LookCtx = createContext(null);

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

  return (
    <LookCtx.Provider value={look}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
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
export function HoldWhileAway({ active, near = false, children }) {
  const live = useContext(Ctx);
  const held = useRef(live);
  const [caught, setCaught] = useState(active);
  const covered = useRef(false); // a page lay over its tab, as opposed to another tab being open
  useEffect(() => {
    if (!active) { setCaught(false); return undefined; }
    if (!covered.current) { startTransition(() => setCaught(true)); return undefined; }
    // Coming back from a page: it has the phone to itself until it has slid away.
    const id = setTimeout(() => startTransition(() => setCaught(true)), BACK_MS);
    return () => clearTimeout(id);
  }, [active]);
  useEffect(() => { if (!active) covered.current = near; }, [active, near]);
  const [, setSeen] = useState(null);
  const due = useRef(null); // what it may catch up to while covered
  useEffect(() => {
    if (active || !near || held.current === live) return undefined;
    const id = setTimeout(() => startTransition(() => { due.current = live; setSeen(live); }), 500);
    return () => clearTimeout(id);
  }, [active, near, live]);
  const h = held.current;
  if ((active && caught) || h.night !== live.night || h.lang !== live.lang || h.loaded !== live.loaded || due.current === live) held.current = live;
  return <Ctx.Provider value={held.current}>{children}</Ctx.Provider>;
}

export function useLook() {
  const v = useContext(LookCtx);
  if (!v) throw new Error("useLook must be used inside AppStateProvider");
  return v;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppStateProvider");
  return v;
}
