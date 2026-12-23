import React, { memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { useIsFocused } from "@react-navigation/native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useDerivedValue, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { AMOUNT, COME, DOWN, STAGES, STAY, birdAt, nextStage, openSky, perchWait } from "../weather";
import { BIRDS, BIRD_CELL } from "../data/birdFrames";
import { BEAD_GAP, STRING_Y, stringTable } from "./BeadMala";

// The living weather of the tasbeeh (see weather.js). Everything that moves, moves on the UI
// thread or is a film the phone plays by itself; the page is drawn again only when the weather
// turns, about three times a minute. So a tap costs the same as without it.
const ART = {
  fair: require("../../assets/weather/cloud_fair.webp"),
  dark: require("../../assets/weather/cloud_dark.webp"),
  night: require("../../assets/weather/cloud_night.webp"),
  rainFar: require("../../assets/weather/rain_far.webp"),
  rainNear: require("../../assets/weather/rain_near.webp"),
  snowFar: require("../../assets/weather/snow_far.webp"),
  snowNear: require("../../assets/weather/snow_near.webp"),
  splash: require("../../assets/weather/splash.webp"),
};
export const PLACES = {
  fall: { day: require("../../assets/weather/wf_day.jpg"), night: require("../../assets/weather/wf_night.jpg") },
  snow: { day: require("../../assets/weather/sn_day.jpg"), night: require("../../assets/weather/sn_night.jpg") },
};
const FILMS = {
  day: [[require("../../assets/weather/pool_day.webp"), 0, 934.5, 863.4, 590.6], [require("../../assets/weather/fall_day.webp"), 146.25, 597, 345.4, 360]],
  night: [[require("../../assets/weather/pool_night.webp"), 0, 934.5, 863.4, 590.6], [require("../../assets/weather/fall_night.webp"), 146.25, 597, 345.4, 360]],
};

// Which weather it is now. Off (null) when the scene has none; it stands still on a clear sky
// when the phone asks for less motion, and waits while another tab is open.
export function useWeather(on, still) {
  const seen = useIsFocused();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!on || still || !seen) return undefined;
    const timer = setTimeout(() => setI(nextStage), STAGES[i].secs * 1000);
    return () => clearTimeout(timer);
  }, [on, still, seen, i]);
  return on ? STAGES[still ? 0 : i] : null;
}

const saw = (clock, d) => {
  "worklet";
  const g = clock / d;
  return g - Math.floor(g);
};
// A number that follows the weather softly.
function useSoft(to, ms) {
  const v = useSharedValue(to);
  useEffect(() => {
    v.value = withTiming(to, { duration: ms, easing: Easing.inOut(Easing.quad) });
  }, [to, ms, v]);
  return v;
}

// The waterfall and its pool: two real films laid over the photo, exactly where they were
// filmed (the photo is 864 x 1536 and covers the screen).
export const WaterFilms = memo(function WaterFilms({ width, height, night }) {
  const k = Math.max(width / 864, height / 1536);
  const ox = (width - 864 * k) / 2;
  const oy = (height - 1536 * k) / 2;
  return FILMS[night ? "night" : "day"].map(([src, x, y, w, h], n) => (
    <Image key={n} source={src} autoplay transition={0} contentFit="fill" style={[styles.abs, { left: ox + x * k, top: oy + y * k, width: w * k, height: h * k }]} />
  ));
});

const CLOUD = 305 / 760;
// One bank of clouds, drifting slowly round and round.
function Bank({ src, y, w, secs, amount, most, clock, width, flip }) {
  const n = Math.ceil(width / w) + 1;
  const style = useAnimatedStyle(() => {
    const o = amount.value * most;
    return o < 0.01 ? { opacity: 0 } : { opacity: o, transform: [{ translateX: -w + w * saw(clock.value, secs) }] };
  });
  return (
    <Animated.View style={[styles.abs, styles.row, { left: 0, top: y, width: w * n, height: w * CLOUD }, style]}>
      {Array.from({ length: n }, (_, i) => (
        <Image key={i} source={src} contentFit="fill" transition={0} style={[{ width: w + 1, height: w * CLOUD, marginRight: -1 }, flip && styles.flip]} />
      ))}
    </Animated.View>
  );
}

// Rain: a picture of streaks that repeats, sliding down its own slant.
function Rain({ src, secs, amount, clock, u }) {
  const style = useAnimatedStyle(() => {
    if (amount.value < 0.01) return { opacity: 0 };
    const f = saw(clock.value, secs);
    return { opacity: amount.value, transform: [{ translateX: -110 * u * f }, { translateY: 844 * u * f }] };
  });
  const box = { width: 620 * u, height: 844 * u };
  return (
    <Animated.View style={[styles.abs, { left: -110 * u, top: 0 }, style]}>
      <Image source={src} contentFit="fill" transition={0} style={[styles.abs, box, { left: 0, top: 0 }]} />
      <Image source={src} contentFit="fill" transition={0} style={[styles.abs, box, { left: 110 * u, top: -844 * u }]} />
    </Animated.View>
  );
}
function Snow({ src, secs, amount, clock, u, sway }) {
  const style = useAnimatedStyle(() => {
    if (amount.value < 0.01) return { opacity: 0 };
    return { opacity: amount.value, transform: [{ translateX: sway * u * Math.sin(clock.value * 0.7) }, { translateY: 844 * u * saw(clock.value, secs) }] };
  });
  const box = { width: 460 * u, height: 844 * u };
  return (
    <Animated.View style={[styles.abs, { left: -35 * u, top: 0 }, style]}>
      <Image source={src} contentFit="fill" transition={0} style={[styles.abs, box, { left: 0, top: 0 }]} />
      <Image source={src} contentFit="fill" transition={0} style={[styles.abs, box, { left: 0, top: -844 * u }]} />
    </Animated.View>
  );
}

// Behind the beads: clouds, the shade under them, and what falls far away.
export const WeatherSky = memo(function WeatherSky({ width, height, sky, night, clock }) {
  const u = Math.max(width / 390, height / 844);
  const a = AMOUNT[sky];
  const cloud = useSoft(a.cloud, 3200);
  const dark = useSoft(a.dark, 3200);
  const rain = useSoft(a.rain, 2600);
  const snow = useSoft(a.snow, 2600);
  const shade = useAnimatedStyle(() => ({ opacity: 0.36 * dark.value }));
  const src = night ? "night" : "dark";
  const bank = { clock, width };
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Bank {...bank} src={night ? ART.night : ART.fair} y={36 * u} w={760 * u} secs={150} amount={cloud} most={night ? 0.75 : 0.95} />
      <Bank {...bank} src={night ? ART.night : ART.fair} y={118 * u} w={560 * u} secs={72} amount={cloud} most={night ? 0.5 : 0.7} flip />
      <Bank {...bank} src={ART[src]} y={-34 * u} w={820 * u} secs={92} amount={dark} most={1} />
      <Bank {...bank} src={ART[src]} y={52 * u} w={700 * u} secs={52} amount={dark} most={0.92} flip />
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      <Rain src={ART.rainFar} secs={1.05} amount={rain} clock={clock} u={u} />
      <Snow src={ART.snowFar} secs={19} amount={snow} clock={clock} u={u} sway={14} />
    </View>
  );
});

// Drops breaking on the beads: three groups take turns, each one picture layer that comes and
// goes, so the whole string costs three small moves.
function Splashes({ spots, s, i, amount, clock }) {
  const d = 0.95 + i * 0.17;
  const style = useAnimatedStyle(() => {
    if (amount.value < 0.3) return { opacity: 0 };
    const f = saw(clock.value + i * 0.41, d) * d * 3.4; // under a third of a second
    return f >= 1 ? { opacity: 0 } : { opacity: 0.95 * (1 - f * f), transform: [{ translateY: -4 * s * f }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      {spots.map(([x, y], n) => (
        <Image key={n} source={ART.splash} contentFit="fill" transition={0} style={[styles.abs, { left: x - 11 * s, top: y - 11 * s, width: 22 * s, height: 13.2 * s }]} />
      ))}
    </Animated.View>
  );
}
// Drops that gather under the beads and let go.
function Drip({ x, y, s, i, amount, clock }) {
  const d = 2.3 + i * 0.37;
  const style = useAnimatedStyle(() => {
    if (amount.value < 0.3) return { opacity: 0 };
    const f = saw(clock.value + i * 0.77, d);
    if (f < 0.6) return { opacity: 0.9, transform: [{ translateY: 0 }, { scale: 0.2 + 1.3 * f }] };
    const t = (f - 0.6) * d;
    return { opacity: t < 0.75 ? 0.9 : 0, transform: [{ translateY: 260 * s * t * t }, { scaleX: 0.85 }, { scaleY: 1 + Math.min(1.4, 3 * t) }] };
  });
  return <Animated.View style={[styles.abs, styles.drop, { left: x - 1.8 * s, top: y, width: 3.6 * s, height: 3.6 * s, borderRadius: 2 * s }, style]} />;
}

// Where beads rest on the thread: x from the middle and y below the imam bead, in design units.
export function restingBeads(half) {
  const { X, Y, len, count } = stringTable(half);
  const out = [];
  for (let i = 0; i < count; i++) {
    const s = i * BEAD_GAP - (count * BEAD_GAP - len) / 2;
    if (s < 0 || s > len) continue;
    const p = Math.min(X.length - 1, Math.round(s / 2));
    if (Math.abs(X[p]) < half - 6) out.push([X[p], Y[p]]);
  }
  return out;
}

// In front of the beads: what falls near, and the water on the beads.
// stringTop: the screen's y of the design's top line for the beads; perch: the tassel's top.
export const WeatherFront = memo(function WeatherFront({ width, height, sky, clock, scale: s, stringTop, perch }) {
  const u = Math.max(width / 390, height / 844);
  const a = AMOUNT[sky];
  const rain = useSoft(a.rain, 2600);
  const snow = useSoft(a.snow, 2600);
  const half = width / 2 / s;
  const beads = useMemo(() => restingBeads(half).filter((b) => Math.abs(b[0]) > 10), [half]);
  const groups = useMemo(() => {
    const spots = beads.map((b, i) => {
      const o = ((i * 29) % 17) - 8;
      return [width / 2 + (b[0] + o) * s, stringTop + (STRING_Y + b[1] - Math.sqrt(625 - o * o)) * s];
    }).concat([[width / 2 - 22 * s, perch + s], [width / 2 + 14 * s, perch + s]]);
    return [0, 1, 2].map((g) => spots.filter((_, i) => i % 3 === g));
  }, [beads, width, s, stringTop, perch]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Rain src={ART.rainNear} secs={0.72} amount={rain} clock={clock} u={u} />
      <Snow src={ART.snowNear} secs={11} amount={snow} clock={clock} u={u} sway={26} />
      {sky === "rain" ? groups.map((g, i) => <Splashes key={`s${i}`} i={i} spots={g} s={s} amount={rain} clock={clock} />) : null}
      {sky === "rain" ? beads.filter((_, i) => i % 3 === 1).map((b, i) => (
        <Drip key={`d${i}`} i={i} x={width / 2 + b[0] * s} y={stringTop + (STRING_Y + b[1] + 23) * s} s={s} amount={rain} clock={clock} />
      )) : null}
    </View>
  );
});

// The clock of what falls in front (the sky has its own, in TasbeehSky).
export function useClock(on) {
  const clock = useSharedValue(0);
  useEffect(() => {
    if (!on) return undefined;
    clock.value = 0;
    clock.value = withRepeat(withTiming(3600, { duration: 3600000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [on, clock]);
  return clock;
}

const PX = 0.52; // a sheet pixel, in design units
const NOWHERE = { mode: 0, flip: 1 };
// A bird that comes to sit on the tassel and flies off at the next tap (ref.scare()).
// open: it may come now; x, y: the tassel's top; onLand: the tassel gives a little.
export const PerchBird = memo(function PerchBird({ ref, x, y, scale, open, onLand }) {
  const [kind, setKind] = useState(null); // only the bird on show keeps its sheet in memory
  const [ready, setReady] = useState(false);
  const turn = useRef(Math.floor(Math.random() * BIRDS.length));
  const mode = useRef(0);
  const timer = useRef(null);
  const canCome = useRef(open);
  canCome.current = open;
  const life = useSharedValue(NOWHERE);
  const time = useSharedValue(0);
  const run = useRef({});
  const play = (m, secs, then) => {
    clearTimeout(timer.current);
    mode.current = m;
    time.value = 0;
    life.value = { mode: m, flip: run.current.flip };
    time.value = withTiming(secs, { duration: secs * 1000, easing: Easing.linear });
    timer.current = setTimeout(then, secs * 1000);
  };
  const gone = () => {
    mode.current = 0;
    life.value = NOWHERE;
    setKind(null);
    setReady(false);
    wait(false);
  };
  const leave = () => {
    if (mode.current === 2) play(3, 2.6, gone);
  };
  const wait = (first) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!canCome.current) return;
      turn.current = (turn.current + 1) % BIRDS.length;
      run.current.flip = Math.random() < 0.6 ? 1 : -1;
      setKind(turn.current);
    }, perchWait(first) * 1000);
  };
  useEffect(() => {
    if (kind === null || !ready) return;
    play(1, COME + DOWN, () => {
      onLand?.(run.current.flip);
      play(2, STAY, leave);
      if (!canCome.current) leave();
    });
  }, [kind, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (open && mode.current === 0) wait(true);
    if (!open) leave();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), []);
  useImperativeHandle(ref, () => ({ scare: leave }), []); // eslint-disable-line react-hooks/exhaustive-deps

  const b = BIRDS[kind === null ? 0 : kind];
  const k = PX * scale;
  const cw = PixelRatio.roundToNearestPixel(BIRD_CELL * k);
  const ch = PixelRatio.roundToNearestPixel(b.h * k);
  const now = useDerivedValue(() => (life.value.mode ? birdAt(life.value.mode, time.value, b) : null), [b]);
  const place = useAnimatedStyle(() => {
    const p = now.value;
    if (!p) return { opacity: 0 };
    const f = life.value.flip;
    return {
      opacity: 1,
      transform: [
        { translateX: x + f * p.x * k }, { translateY: y + p.y * k }, { scaleX: f }, { rotate: `${p.rot}rad` },
        { translateX: -p.ax * k }, { translateY: -p.ay * k },
      ],
    };
  }, [x, y, k]);
  const cell = useAnimatedStyle(() => {
    const m = now.value ? now.value.m : 0;
    return { transform: [{ translateX: -(m % 7) * cw }, { translateY: -Math.floor(m / 7) * ch }] };
  }, [cw, ch]);
  if (kind === null) return null;
  return (
    <Animated.View testID="perch-bird" pointerEvents="none" style={[styles.cell, { width: cw, height: ch }, place]}>
      <Animated.View style={[{ width: cw * 7, height: ch * b.rows }, cell]}>
        <Image source={b.src} onLoad={() => setReady(true)} allowDownscaling={false} cachePolicy="memory" contentFit="fill" transition={0} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </Animated.View>
  );
});

export { openSky };

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  row: { flexDirection: "row" },
  flip: { transform: [{ scaleX: -1 }] },
  shade: { backgroundColor: "#1C2638" },
  drop: { backgroundColor: "rgba(226,240,255,0.92)" },
  cell: { position: "absolute", left: 0, top: 0, overflow: "hidden", transformOrigin: [0, 0, 0], opacity: 0 },
});
