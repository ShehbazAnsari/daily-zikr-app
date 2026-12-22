import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState as RNAppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initialState, isNight, localDate, rollDay, sanitize } from "./logic";
import { clockNow, setClock } from "../clock";
import { setLang } from "../i18n";
import { setMoonCountry } from "../hijri";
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
        syncWidget(stateRef.current);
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
  setMoonCountry(moonCountry);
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
    };
  }, [state.theme, state.lang, moonCountry, loaded, update, getState, now, travel]);
  const value = useMemo(() => ({ ...look, state }), [look, state]);

  return (
    <LookCtx.Provider value={look}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </LookCtx.Provider>
  );
}

// Around a tab: while another screen is in front, the saved data it sees stands
// still, so counting on the tasbeeh does not also redraw Home behind it. It
// catches up the moment it is shown again. Colours and language still change.
export function HoldWhileAway({ active, children }) {
  const live = useContext(Ctx);
  const look = useContext(LookCtx);
  const held = useRef(live.state);
  if (active) held.current = live.state;
  const seen = held.current;
  const value = useMemo(() => ({ ...look, state: seen }), [look, seen]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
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
