// Endless animations that rest while their page is not in front. The tabs stay on screen
// behind each other (TabPages), so a sky left running would cost every other tab its
// smoothness. They go on from where they stopped, so nothing jumps, and no page is drawn
// again for it.
import { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { Easing, cancelAnimation, runOnUI, useDerivedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

function useWhileInFront(run, start, stop) {
  const nav = useNavigation();
  useEffect(() => {
    if (!run) return undefined;
    let on = false;
    const go = () => { if (!on) { on = true; start(); } };
    const rest = () => { on = false; stop(); };
    const a = nav.addListener("focus", go);
    const b = nav.addListener("blur", rest);
    if (nav.isFocused()) go();
    return () => { a(); b(); rest(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, nav]);
}

// 0 up to `to` in `ms`, and again from 0.
export function useClockLoop(v, run, to, ms) {
  useWhileInFront(run, () => runOnUI(() => {
    "worklet";
    const left = Math.max(1, ms * (1 - v.value / to));
    v.value = withSequence(
      withTiming(to, { duration: left, easing: Easing.linear }),
      withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(to, { duration: ms, easing: Easing.linear })), -1, false),
    );
  })(), () => cancelAnimation(v));
}

// The same clock, moving on 24 times a second, like a film. What drifts slowly (light, clouds, far
// birds, stars) looks the same with it, and all of it moves in the same frames: on Android
// every frame in which anything moves costs a pass over the whole page and a new drawing of
// the screen. Moving sixty times a second, a sky of 27 such things never let the phone rest.
export const CALM = 24;
export function useCalm(clock) {
  return useDerivedValue(() => Math.floor(clock.value * CALM) / CALM);
}

// Up to 1 and back to 0, like breathing.
export function useBreathLoop(v, run, ms) {
  useWhileInFront(run, () => {
    const ease = { duration: ms, easing: Easing.inOut(Easing.sin) };
    v.value = withSequence(withTiming(1, ease), withRepeat(withTiming(0, ease), -1, true));
  }, () => cancelAnimation(v));
}
