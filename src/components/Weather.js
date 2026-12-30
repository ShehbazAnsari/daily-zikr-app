import React, { memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Tinted from "./Tinted";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming } from "react-native-reanimated";
import { AMOUNT, COME, DOWN, FIXED, STAGES, STAY, birdAt, goalBird, nextStage, openSky, perchWait } from "../weather";
import { BIRDS, BIRD_CELL } from "../data/birdFrames";
import { BEAD_GAP, STRING_Y, stringTable } from "./BeadMala";
import { useClockLoop } from "../loops";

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
};
export const CLOUDS = { day: ART.fair, night: ART.night };
export const PLACES = {
  fall: { day: require("../../assets/weather/wf_day.jpg"), night: require("../../assets/weather/wf_night.jpg") },
  snow: { day: require("../../assets/weather/sn_day.jpg"), night: require("../../assets/weather/sn_night.jpg") },
};
const RINGS = require("../../assets/weather/rings.webp");
const SPRAY = [require("../../assets/weather/spray_0.webp"), require("../../assets/weather/spray_1.webp"), require("../../assets/weather/spray_2.webp")];
const CLUMPS = [require("../../assets/weather/clump_0.webp"), require("../../assets/weather/clump_1.webp"), require("../../assets/weather/clump_2.webp"), require("../../assets/weather/clump_3.webp"), require("../../assets/weather/clump_4.webp")];
const POWDER = require("../../assets/weather/powder.webp");
const FILMS = {
  day: [[require("../../assets/weather/pool_day.webp"), 0, 934.5, 863.4, 590.6], [require("../../assets/weather/fall_day.webp"), 146.25, 597, 345.4, 360]],
  night: [[require("../../assets/weather/pool_night.webp"), 0, 934.5, 863.4, 590.6], [require("../../assets/weather/fall_night.webp"), 146.25, 597, 345.4, 360]],
};

// Which weather it is now. kind: "auto" changes by itself, a name of FIXED stays, nothing: no
// weather. When the phone asks for less motion the place is shown under a still, clear sky;
// while another tab is open it waits.
export function useWeather(kind, still) {
  const nav = useNavigation();
  const [i, setI] = useState(0);
  const auto = kind === "auto";
  useEffect(() => {
    if (!auto || still) return undefined;
    let timer;
    const go = () => { clearTimeout(timer); timer = setTimeout(() => setI(nextStage), STAGES[i].secs * 1000); };
    const rest = () => clearTimeout(timer);
    const a = nav.addListener("focus", go);
    const b = nav.addListener("blur", rest);
    if (nav.isFocused()) go();
    return () => { a(); b(); rest(); };
  }, [auto, still, nav, i]);
  if (!kind) return null;
  const now = auto ? STAGES[still ? 0 : i] : FIXED[kind];
  return still ? { ...now, sky: "clear" } : now;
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

// Something that comes up softly when it is on, and is taken away once it has faded.
export function Fading({ on, ms = 2600, style, children }) {
  const [there, setThere] = useState(on);
  const v = useSharedValue(0);
  if (on && !there) setThere(true);
  useEffect(() => {
    v.value = withTiming(on ? 1 : 0, { duration: ms });
    if (on) return undefined;
    const timer = setTimeout(() => setThere(false), ms + 100);
    return () => clearTimeout(timer);
  }, [on, ms, v]);
  const fade = useAnimatedStyle(() => ({ opacity: v.value }));
  return there ? <Animated.View pointerEvents="none" style={[style, fade]}>{children}</Animated.View> : null;
}

// The waterfall and its pool: two real films laid over the photo, exactly where they were
// filmed (the photo is 864 x 1536 and covers the screen).
const onPhoto = (width, height, x, y, w, h) => {
  const k = Math.max(width / 864, height / 1536);
  return { left: (width - 864 * k) / 2 + x * k, top: (height - 1536 * k) / 2 + y * k, width: w * k, height: h * k };
};
export const WaterFilms = memo(function WaterFilms({ width, height, night }) {
  return FILMS[night ? "night" : "day"].map(([src, x, y, w, h], n) => (
    <Image key={n} source={src} autoplay transition={0} contentFit="fill" style={[styles.abs, onPhoto(width, height, x, y, w, h)]} />
  ));
});

const CLOUD = 305 / 760;
// One bank of clouds, drifting slowly round and round.
export function Bank({ src, y, w, secs, amount, most, clock, width, flip }) {
  const n = Math.ceil(width / w) + 1;
  const style = useAnimatedStyle(() => {
    const o = amount.value * most;
    return o < 0.01 ? { opacity: 0 } : { opacity: Math.round(o * 40) / 40, transform: [{ translateX: Math.round((-w + w * saw(clock.value, secs)) * 2) / 2 }] }; // half a point at a time: it is slow, so most frames cost nothing
  });
  return (
    <Animated.View style={[styles.abs, styles.row, { left: 0, top: y, width: w * n, height: w * CLOUD }, style]}>
      {Array.from({ length: n }, (_, i) => (
        <Image key={i} source={src} contentFit="fill" transition={0} style={[{ width: w + 1, height: w * CLOUD, marginRight: -1 }, flip && styles.flip]} />
      ))}
    </Animated.View>
  );
}

// Whether something that fades has to be there: from the moment it starts until it has faded
// out. Rain and snow are 29 MB of pictures; under a clear sky they were kept all the same.
function useThere(on, ms) {
  const [there, setThere] = useState(on);
  useEffect(() => {
    if (on) { setThere(true); return undefined; }
    const id = setTimeout(() => setThere(false), ms + 200);
    return () => clearTimeout(id);
  }, [on, ms]);
  return on || there;
}
const FALL_MS = 2600;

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
  const rain = useSoft(a.rain, FALL_MS);
  const snow = useSoft(a.snow, FALL_MS);
  const raining = useThere(a.rain > 0, FALL_MS);
  const snowing = useThere(a.snow > 0, FALL_MS);
  const shade = useAnimatedStyle(() => ({ opacity: 0.36 * (Math.round(dark.value * 40) / 40) }));
  const src = night ? "night" : "dark";
  const bank = { clock, width };
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Bank {...bank} src={night ? ART.night : ART.fair} y={36 * u} w={760 * u} secs={150} amount={cloud} most={night ? 0.75 : 0.95} />
      <Bank {...bank} src={night ? ART.night : ART.fair} y={118 * u} w={560 * u} secs={72} amount={cloud} most={night ? 0.5 : 0.7} flip />
      <Bank {...bank} src={ART[src]} y={-34 * u} w={820 * u} secs={92} amount={dark} most={1} />
      <Bank {...bank} src={ART[src]} y={52 * u} w={700 * u} secs={52} amount={dark} most={0.92} flip />
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      {/* drops striking the pool: rings that open on the water, small far away and large near by */}
      <Fading on={sky === "rain"} style={[styles.abs, onPhoto(width, height, 0, 934.5, 863.4, 590.6)]}>
        <Image source={RINGS} autoplay transition={0} contentFit="fill" style={StyleSheet.absoluteFill} />
      </Fading>
      {raining ? <Rain src={ART.rainFar} secs={1.05} amount={rain} clock={clock} u={u} /> : null}
      {snowing ? <Snow src={ART.snowFar} secs={19} amount={snow} clock={clock} u={u} sway={14} /> : null}
    </View>
  );
});

// What flies off when the string is pulled: a spray of water in the rain; in the snow lumps
// that break off and tumble down, in a breath of powder. One number moves a whole pool.
const RAIN_BIT = { ms: 620, g: 640 };
const SNOW_BIT = { ms: 1250, g: 340 };
function Bit({ b, t, s }) {
  const { ms, g } = b.snow ? SNOW_BIT : RAIN_BIT;
  const style = useAnimatedStyle(() => {
    const u = t.value;
    if (u <= 0 || u >= 1) return { opacity: 0 };
    const q = (u * ms) / 1000;
    if (b.puff) return { opacity: 0.85 * (1 - u) * Math.min(1, u * 8), transform: [{ translateX: b.vx * q * s }, { translateY: 26 * q * s }, { scale: 0.7 + 1.7 * Math.sqrt(u) }] };
    return {
      opacity: u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4,
      transform: [{ translateX: b.vx * q * s }, { translateY: (b.vy * q + (g * q * q) / 2) * s }, { rotate: `${b.turn * q}deg` }, { scale: b.snow ? 1 - 0.25 * u : 0.45 + 1.1 * u }],
    };
  });
  const w = b.size * s;
  return (
    <Animated.View style={[styles.abs, { left: b.x - w / 2, top: b.y - w / 2, width: w, height: w }, style]}>
      <Image source={b.src} contentFit="fill" transition={0} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}
const some = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }; // fixed chance
export function burstBits(snow, pool, beads, mid, perch, s) {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const r = (n) => some(i + pool * 20 + (snow ? 50 : 0), n);
    const tassel = i < 3;
    const b = beads[(i * 3 + pool) % beads.length];
    out.push({
      snow,
      x: tassel ? mid + (i - 1) * 28 * s + (r(1) - 0.5) * 12 * s : b.x + (r(1) - 0.5) * 22 * s,
      y: tassel ? perch + 3 * s : b.y - 22 * s,
      vx: (r(2) - 0.5) * (snow ? 46 : 150),
      vy: snow ? -34 * r(3) : -60 - 95 * r(3),
      turn: snow ? (r(4) - 0.5) * 260 : 0,
      size: snow ? 17 + 15 * r(5) : 42 + 18 * r(5),
      src: snow ? CLUMPS[(i + pool) % CLUMPS.length] : SPRAY[(i + pool) % SPRAY.length],
    });
  }
  if (snow) out.push({ snow, puff: true, x: mid, y: perch + 4 * s, vx: 12 - 24 * pool, size: 74, src: POWDER }, { snow, puff: true, x: beads[pool].x, y: beads[pool].y - 20 * s, vx: -10, size: 52, src: POWDER });
  return out;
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

// In front of the beads: what falls near, and what flies off at a tap.
// stringTop: the screen's y of the design's top line for the beads; perch: the tassel's top.
// ref.shake(): the string was pulled.
export const WeatherFront = memo(function WeatherFront({ ref, width, height, sky, clock, scale: s, stringTop, perch }) {
  const u = Math.max(width / 390, height / 844);
  const a = AMOUNT[sky];
  const rain = useSoft(a.rain, FALL_MS);
  const snow = useSoft(a.snow, FALL_MS);
  const raining = useThere(a.rain > 0, FALL_MS);
  const snowing = useThere(a.snow > 0, FALL_MS);
  const half = width / 2 / s;
  const wet = sky === "rain" || sky === "snow";
  const pools = useMemo(() => {
    if (!wet) return null;
    const beads = restingBeads(half).filter((b) => Math.abs(b[0]) > 10).map((b) => ({ x: width / 2 + b[0] * s, y: stringTop + (STRING_Y + b[1]) * s }));
    return [0, 1].map((p) => burstBits(sky === "snow", p, beads, width / 2, perch, s));
  }, [wet, sky, half, width, s, stringTop, perch]);
  const t0 = useSharedValue(1);
  const t1 = useSharedValue(1);
  const free = useRef([0, 0]);
  useImperativeHandle(ref, () => ({
    shake: () => {
      if (!wet) return;
      // A pool still in the air is left to land: quick taps never cut it short.
      const now = Date.now();
      const p = free.current[0] <= now ? 0 : free.current[1] <= now ? 1 : -1;
      if (p < 0) return;
      const { ms } = sky === "snow" ? SNOW_BIT : RAIN_BIT;
      free.current[p] = now + ms;
      const t = p ? t1 : t0;
      t.value = 0;
      t.value = withTiming(1, { duration: ms, easing: Easing.linear });
    },
  }), [wet, sky, t0, t1]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {raining ? <Rain src={ART.rainNear} secs={0.72} amount={rain} clock={clock} u={u} /> : null}
      {snowing ? <Snow src={ART.snowNear} secs={11} amount={snow} clock={clock} u={u} sway={26} /> : null}
      {pools ? pools.map((bits, p) => bits.map((b, i) => <Bit key={`${sky}${p}-${i}`} b={b} t={p ? t1 : t0} s={s} />)) : null}
    </View>
  );
});

// The clock of what falls in front (the sky has its own, in TasbeehSky).
export function useClock(on) {
  const clock = useSharedValue(0);
  useClockLoop(clock, on, 3600, 3600000);
  return clock;
}

const PX = 0.29; // a sheet pixel, in design units: the bird sits about 28 high, a little more than a bead
const NOWHERE = { mode: 0, flip: 1 };
// A bird that comes to sit on the tassel and flies off at the next tap (ref.scare()).
// open: it may come now; x, y: the tassel's top; onLand: the tassel gives a little.
// goal: it comes at once and stays as long as it is open (the heart and the rose, near the goal);
// by night it is the white one, in a little moonlight.
export const PerchBird = memo(function PerchBird({ ref, x, y, scale, open: may, onLand, goal, night }) {
  const open = useIsFocused() && may; // asked here, so that a change of tab does not draw the whole page again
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
      turn.current = goal ? goalBird(night, turn.current) : (turn.current + 1) % BIRDS.length;
      run.current.flip = goal || Math.random() < 0.6 ? 1 : -1;
      setKind(turn.current);
    }, goal ? 200 : perchWait(first) * 1000);
  };
  useEffect(() => {
    if (kind === null || !ready) return;
    play(1, COME + DOWN, () => {
      onLand?.(run.current.flip);
      play(2, goal ? 3600 : STAY, leave);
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
        {night ? <View style={[StyleSheet.absoluteFill, { opacity: 0.26 }]}><Tinted source={b.src} allowDownscaling={false} cachePolicy="memory" contentFit="fill" transition={0} tintColor="#7F95E0" style={StyleSheet.absoluteFill} /></View> : null}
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
  cell: { position: "absolute", left: 0, top: 0, overflow: "hidden", transformOrigin: [0, 0, 0], opacity: 0 },
});
