import React, { memo, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { SvgXml } from "react-native-svg";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SCENE_ART } from "../data/sceneArt";
import { Birds, OpenSky, ShootingStar } from "./SkyVisitors";
import { PLACES, WaterFilms, WeatherSky } from "./Weather";
import { openSky } from "../weather";
import { useClockLoop } from "../loops";
import { useHeld } from "../held";

// The Tasbeeh background: one of ten scenes we drew ourselves (dawn, noon,
// afternoon, sunset, night, garden, rain, desert, Ramzan lanterns and
// fireflies). The still picture covers the screen; birds, clouds, rain,
// petals, lanterns, stars and fireflies move on top of it.
//
// Every scene is drawn on a 390 x 844 canvas and scaled to cover the screen.
// All motion runs from one clock on the UI thread, so it stays smooth.
const W0 = 390;
const H0 = 844;
const LOOP = 3600; // the clock restarts every hour
const STILL_AT = 7.3; // a calm moment, used when the phone asks for less motion

const ease = (u) => {
  "worklet";
  return (1 - Math.cos(Math.PI * u)) / 2;
};
const phaseOf = (clock, d, l) => {
  "worklet";
  const g = (clock - l) / d;
  return g - Math.floor(g);
};
// Back and forth, like CSS "alternate": 0 -> 1 -> 0 over two lengths.
const swingOf = (clock, d, l, reverse) => {
  "worklet";
  const g = (clock - l) / d;
  const k = Math.floor(g);
  let u = g - k;
  if (Math.abs(k % 2) === 1) u = 1 - u;
  if (reverse) u = 1 - u;
  return ease(u);
};
const lerp = (a, b, u) => {
  "worklet";
  return a + (b - a) * u;
};
// Steps through keyframes [[at, value], ...].
const keys = (f, frames, smooth) => {
  "worklet";
  for (let i = 1; i < frames.length; i++) {
    if (f <= frames[i][0]) {
      const a = frames[i - 1];
      const b = frames[i];
      const u = b[0] === a[0] ? 1 : (f - a[0]) / (b[0] - a[0]);
      return lerp(a[1], b[1], smooth ? ease(u) : u);
    }
  }
  return frames[frames.length - 1][1];
};

function Piece({ p, s, clock }) {
  const style = useAnimatedStyle(() => {
    const c = clock.value;
    const f = phaseOf(c, p.d, p.l);
    switch (p.k) {
      case "fly": {
        const a = f < 0.5;
        const u = a ? f / 0.5 : (f - 0.5) / 0.5;
        return { transform: [{ translateX: s * (a ? lerp(-90, 190, u) : lerp(190, 480, u)) }, { translateY: s * (a ? lerp(0, -14, u) : lerp(-14, 6, u)) }] };
      }
      case "walk":
        return { transform: [{ translateX: s * lerp(-190, 450, f) }] };
      case "shoot": {
        const u = f < 0.86 ? 0 : (f - 0.86) / 0.14;
        const e = u * u;
        const o = f < 0.86 ? 0 : f < 0.88 ? (f - 0.86) / 0.02 : 1 - (f - 0.88) / 0.12;
        return { opacity: o, transform: [{ translateX: -190 * e * s }, { translateY: 110 * e * s }] };
      }
      case "floatup":
        return { opacity: keys(f, [[0, 0], [0.08, 1], [0.85, 0.9], [1, 0]]), transform: [{ translateX: 34 * f * s }, { translateY: -700 * f * s }] };
      case "flutter":
        return {
          transform: [
            { translateX: s * keys(f, [[0, 0], [0.25, 70], [0.5, 140], [0.75, 70], [1, 0]], true) },
            { translateY: s * keys(f, [[0, 0], [0.25, -34], [0.5, 8], [0.75, 42], [1, 0]], true) },
          ],
        };
      case "sway":
      case "sway2": {
        const a = p.k === "sway" ? 5 : 3;
        return { transform: [{ rotate: `${lerp(-a, a, swingOf(c, p.d, p.l, false))}deg` }] };
      }
      case "drift":
      case "drift2":
        return { transform: [{ translateX: s * lerp(-8, 10, swingOf(c, p.d, p.l, p.k === "drift2")) }] };
      case "spin":
        return { transform: [{ rotate: `${360 * f}deg` }] };
      case "jet":
        return { transform: [{ scaleY: 1 - 0.2 * Math.sin(Math.PI * f) }] };
      case "pulse": {
        const u = Math.sin(Math.PI * f);
        return { opacity: 0.85 + 0.15 * u, transform: [{ scale: 1 + 0.08 * u }] };
      }
      default:
        return {};
    }
  });
  return (
    <Animated.View
      style={[styles.abs, { left: p.x * s, top: p.y * s, width: p.w * s, height: p.h * s, transformOrigin: [p.ox * s, p.oy * s, 0] }, style]}
    >
      <SvgXml xml={p.svg} width="100%" height="100%" />
    </Animated.View>
  );
}

function Dot({ q, s, clock }) {
  const style = useAnimatedStyle(() => {
    const f = phaseOf(clock.value, q.d, q.l);
    switch (q.k) {
      case "rain":
        return {
          opacity: (q.o / 0.75) * keys(f, [[0, 0], [0.12, 0.75], [1, 0]]),
          transform: [{ translateX: -22 * f * s }, { translateY: lerp(-80, 260, f) * s }, { rotate: `${q.rot || 0}deg` }],
        };
      case "ripl": {
        const e = 1 - (1 - f) * (1 - f);
        return { opacity: lerp(0.85, 0, e), transform: [{ scale: lerp(0.15, 1.7, e) }] };
      }
      case "fall":
        return {
          opacity: q.o * keys(f, [[0, 0], [0.1, 0.95], [1, 0]]),
          transform: [{ translateX: 46 * f * s }, { translateY: lerp(-30, 560, f) * s }, { rotate: `${340 * f}deg` }],
        };
      case "blow":
        return { opacity: q.o * keys(f, [[0, 0], [0.2, 0.85], [1, 0]]), transform: [{ translateX: 230 * f * s }, { translateY: -24 * f * s }] };
      case "rise":
        return { opacity: q.o * keys(f, [[0, 0], [0.2, 0.9], [1, 0]]), transform: [{ translateY: -120 * f * f * s }] };
      case "ffly":
        return {
          opacity: keys(f, [[0, 0.15], [0.25, 1], [0.5, 0.25], [0.75, 1], [1, 0.15]], true),
          transform: [
            { translateX: s * keys(f, [[0, 0], [0.25, 16], [0.5, -6], [0.75, -18], [1, 0]], true) },
            { translateY: s * keys(f, [[0, 0], [0.25, -12], [0.5, -26], [0.75, -6], [1, 0]], true) },
          ],
        };
      case "tw0":
      case "tw1":
      case "tw2":
        return { opacity: q.o * lerp(0.25, 1, Math.sin(Math.PI * f)) };
      case "flick":
        return { opacity: q.o * keys(f, [[0, 0.9], [0.45, 0.55], [0.6, 1], [1, 0.9]]) };
      case "shim": {
        const u = Math.sin(Math.PI * f);
        return { opacity: lerp(0.45, 0.95, u), transform: [{ scaleX: lerp(0.7, 1.18, u) }] };
      }
      default:
        return {};
    }
  });
  if (q.t === "line") {
    // A rain streak: a thin bar as long as the line, tilted like it.
    const len = Math.hypot(q.x2, q.y2) * s;
    const bw = Math.max(1, q.sw * s);
    const cx = (q.x + q.w / 2) * s;
    const cy = (q.y + q.h / 2) * s;
    return <Animated.View style={[styles.abs, { left: cx - bw / 2, top: cy - len / 2, width: bw, height: len, borderRadius: bw, backgroundColor: q.c }, style]} />;
  }
  if (q.glow) {
    const g = q.w * s;
    const core = 3.4 * s;
    return (
      <Animated.View style={[styles.abs, { left: q.x * s, top: q.y * s, width: g, height: g }, style]}>
        <View style={[styles.abs, { left: 0, top: 0, width: g, height: g, borderRadius: g / 2, backgroundColor: "rgba(214,255,120,0.18)" }]} />
        <View style={[styles.abs, { left: g * 0.25, top: g * 0.25, width: g / 2, height: g / 2, borderRadius: g / 4, backgroundColor: "rgba(230,255,150,0.42)" }]} />
        <View style={[styles.abs, { left: (g - core) / 2, top: (g - core) / 2, width: core, height: core, borderRadius: core / 2, backgroundColor: q.c }]} />
      </Animated.View>
    );
  }
  const w = Math.max(1, q.w * s);
  const h = Math.max(1, q.h * s);
  const round = q.t === "circle" || q.t === "ellipse";
  const shape = { left: q.x * s, top: q.y * s, width: w, height: h, borderRadius: round ? Math.max(w, h) / 2 : Math.min(h / 2, 2 * s) };
  const paint = q.ring ? { borderWidth: Math.max(1, q.sw * s), borderColor: q.c } : { backgroundColor: q.c };
  return <Animated.View style={[styles.abs, shape, paint, style]} />;
}

// One scene: the still picture with its moving parts, cropped to cover the box.
const Scene = memo(function Scene({ id, width, height, clock }) {
  const art = SCENE_ART[id] || SCENE_ART.isha;
  const s = Math.max(width / W0, height / H0);
  const left = (width - W0 * s) / 2;
  const top = (height - H0 * s) / 2;
  return (
    <Animated.View entering={FadeIn.duration(500)} style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.abs, { left, top, width: W0 * s, height: H0 * s }]}>
        <SvgXml xml={art.svg} width="100%" height="100%" />
        {art.pieces.map((p, i) => (
          <Piece key={`p${i}`} p={p} s={s} clock={clock} />
        ))}
        {art.dots.map((q, i) => (
          <Dot key={`d${i}`} q={q.t === "line" ? { ...q, rot: (Math.atan2(-q.x2, q.y2) * 180) / Math.PI } : q} s={s} clock={clock} />
        ))}
      </View>
    </Animated.View>
  );
});

export default memo(function TasbeehSky({ width, height, scene, still, weather, children, birds = true }) {
  const clock = useSharedValue(STILL_AT);
  useEffect(() => {
    clock.value = still ? STILL_AT : 0;
  }, [still, clock]);
  useClockLoop(clock, !still, LOOP, LOOP * 1000);
  // the heart and the rose bring their own background
  if (children) return <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none">{children}</View>;
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip]} pointerEvents="none">
      {weather ? (
        <>
          <Places width={width} height={height} scene={scene} place={weather.place} sky={weather.sky} clock={clock} />
          <WeatherSky width={width} height={height} sky={weather.sky} night={!!scene.night} clock={clock} />
        </>
      ) : scene.photo ? (
        <PhotoScene key={scene.id} scene={scene} width={width} height={height} clock={clock} />
      ) : (
        <Scene key={scene.id} id={scene.id} width={width} height={height} clock={clock} />
      )}
      {/* the sky of a real scene: clouds, birds far off, sparkling stars */}
      {still || !scene.photo || scene.indoor || (weather && weather.sky !== "clear") ? null : <OpenSky key={scene.night ? "night" : "day"} width={width} height={height} night={!!scene.night} clock={clock} />}
      {/* Passing now and then: a shooting star by night, birds by day. The drawn scenes
          have their own, except the fireflies' night. Not when the phone asks for less motion. */}
      {still || scene.indoor || (weather && !openSky(weather.sky)) ? null : (scene.photo ? scene.night : scene.id === "fireflies") ? <ShootingStar width={width} height={height} />
        : scene.photo && birds ? <Birds width={width} height={height} clock={clock} /> : null}
    </View>
  );
});

// The place the weather belongs to: the stone's own scene, the waterfall or the snow valley.
// The next one comes up softly over the last, which is then taken away.
const FADE = 2400;
function Places({ width, height, scene, place, sky, clock }) {
  const id = place === "home" ? scene.id : `${place}_${scene.night ? "night" : "day"}`;
  const [shown, setShown] = useState([{ id, place, scene }]);
  if (shown[shown.length - 1].id !== id) setShown([shown[shown.length - 1], { id, place, scene }]);
  useEffect(() => {
    if (shown.length < 2) return undefined;
    const timer = setTimeout(() => setShown((a) => a.slice(-1)), FADE + 300);
    return () => clearTimeout(timer);
  }, [shown]);
  return shown.map((p) => {
    const night = !!p.scene.night;
    const photo = p.place === "home" ? p.scene.photo : PLACES[p.place][night ? "night" : "day"];
    return (
      <PhotoScene key={p.id} scene={{ photo, night, indoor: p.place === "home" && p.scene.indoor }} width={width} height={height} clock={clock} fade={FADE} dry={openSky(sky)}>
        {p.place === "fall" ? <WaterFilms width={width} height={height} night={night} /> : null}
      </PhotoScene>
    );
  });
}

// A real scene for the chosen stone: the photo breathes very slowly (a soft
// zoom and drift over a minute), a few stars twinkle at night and motes of
// light float by day. Soft shades keep the words at the top and the buttons
// at the bottom easy to read.
const MOTES = [
  [0.14, 0.3, 2.6, 13, 0], [0.78, 0.22, 3.2, 17, 4], [0.5, 0.38, 2.2, 11, 7],
  [0.3, 0.12, 2.8, 19, 2], [0.88, 0.42, 2.4, 15, 9], [0.62, 0.08, 3, 21, 5],
  [0.08, 0.46, 2, 12, 11], [0.42, 0.26, 2.6, 16, 3],
];
function Mote({ m, width, height, clock, night }) {
  const [fx, fy, r, d, l] = m;
  const style = useAnimatedStyle(() => {
    const f = phaseOf(clock.value, d, l);
    const tw = swingOf(clock.value, d / 4, l, false);
    return night
      ? { opacity: 0.25 + 0.75 * tw, transform: [{ scale: 0.6 + 0.6 * tw }] }
      : { opacity: Math.sin(Math.PI * f) * 0.7, transform: [{ translateY: -40 * f }, { translateX: 14 * Math.sin(f * 6.283) }] };
  });
  const size = r * (night ? 1 : 1.8);
  return (
    <Animated.View style={[styles.abs, { left: fx * width, top: fy * height + (night ? 0 : height * 0.3), width: size, height: size, borderRadius: size, backgroundColor: night ? "#FFFFFF" : "#FFF4D6", shadowColor: "#FFFFFF", shadowOpacity: 0.9, shadowRadius: 4 }, style]} />
  );
}
function PhotoScene({ scene, width, height, clock, fade = 700, dry = true, children }) {
  const pic = useHeld(scene.photo);
  const style = useAnimatedStyle(() => {
    const u = swingOf(Math.floor(clock.value * 12) / 12, 30, 0, false); // so slow that twelve times a second is plenty
    return { transform: [{ scale: 1.04 + 0.05 * u }, { translateX: -8 + 16 * u }, { translateY: 6 - 12 * u }] };
  });
  const night = !!scene.night;
  return (
    <Animated.View entering={FadeIn.duration(fade)} style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <Image source={pic} style={{ width, height }} contentFit="cover" contentPosition="center" transition={0} />
        {children}
      </Animated.View>
      <LinearGradient colors={night ? ["rgba(6,8,24,0.55)", "rgba(6,8,24,0)"] : ["rgba(255,250,240,0.42)", "rgba(255,250,240,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.26 }} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(0,0,0,0)", night ? "rgba(4,6,18,0.62)" : "rgba(20,14,10,0.42)"]} start={{ x: 0, y: 0.6 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      {(dry ? MOTES : []).map((m, i) => <Mote key={i} m={m} width={width} height={height} clock={clock} night={night && !scene.indoor} />)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  clip: { overflow: "hidden" },
});
