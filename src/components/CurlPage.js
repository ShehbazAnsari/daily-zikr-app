import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

// `children`, when given, is drawn as the page instead of `source`
// (the full Quran draws its own page picture).
// A mushaf page that curls away from its bottom-left corner, like turning a
// page of an Arabic book (the spine is on the right).
//
// `pos` is the reader's shared page position. For this page, t = pos - index:
// 0 = lying flat, 1 = turned away. The fold line is the perpendicular bisector
// between the corner and a "lifted corner" point that moves across the page.
// The part of the page before the fold is hidden and drawn again, mirrored,
// as the paper's back (the flap).

const clamp01 = (v) => {
  "worklet";
  return v < 0 ? 0 : v > 1 ? 1 : v;
};

function geometry(t, W, H) {
  "worklet";
  const te = Math.max(t, 0.0008);
  const cx = 0;
  const cy = H;
  const px = 2.4 * W * te;
  const py = H - 0.32 * H * Math.sin(Math.PI * Math.min(1, te * 1.15));
  const dx = px - cx;
  const dy = py - cy;
  const a = Math.atan2(dy, dx);
  return { mx: (cx + px) / 2, my: (cy + py) / 2, a };
}

// Rotate an element about a point (px, py) given in its own coordinates.
function about(px, py, w, h, inner) {
  "worklet";
  const ox = px - w / 2;
  const oy = py - h / 2;
  return [{ translateX: ox }, { translateY: oy }, ...inner, { translateX: -ox }, { translateY: -oy }];
}

function CurlPage({ index, source, pos, width: W, height: H, accent, paper = "#FFFDF5", back = "#EFE6CF", z, onReady, current, children }) {
  const S = 3 * Math.max(W, H);

  const root = useAnimatedStyle(() => {
    const t = clamp01(pos.value - index);
    return { opacity: t >= 0.995 ? 0 : 1 };
  });

  // Half-plane in front of the fold: the part of the page still lying flat.
  const keepBox = useAnimatedStyle(() => {
    const { mx, my, a } = geometry(clamp01(pos.value - index), W, H);
    return { left: mx, top: my - S / 2, transform: about(0, S / 2, S, S, [{ rotate: `${a}rad` }]) };
  });
  const keepPage = useAnimatedStyle(() => {
    const { mx, my, a } = geometry(clamp01(pos.value - index), W, H);
    return { left: -mx, top: S / 2 - my, transform: about(mx, my, W, H, [{ rotate: `${-a}rad` }]) };
  });
  const flapPage = useAnimatedStyle(() => {
    const { mx, my, a } = geometry(clamp01(pos.value - index), W, H);
    return { left: -mx, top: S / 2 - my, transform: about(mx, my, W, H, [{ scaleX: -1 }, { rotate: `${-a}rad` }]) };
  });
  // Half-plane behind the fold: the page below shows through here,
  // with a soft shadow cast by the lifted paper.
  const behindBox = useAnimatedStyle(() => {
    const t = clamp01(pos.value - index);
    const { mx, my, a } = geometry(t, W, H);
    return {
      left: mx - S,
      top: my - S / 2,
      opacity: t <= 0.001 ? 0 : 1,
      transform: about(S, S / 2, S, S, [{ rotate: `${a}rad` }]),
    };
  });
  const flapShade = useAnimatedStyle(() => {
    const t = clamp01(pos.value - index);
    return { opacity: t <= 0.001 ? 0 : 0.9 };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.root, { width: W, height: H, zIndex: z }, root]}>
      {/* the page itself, cut at the fold */}
      <Animated.View style={[styles.box, { width: S, height: S }, keepBox]}>
        <Animated.View style={[styles.page, styles.edge, { width: W, height: H, backgroundColor: paper, borderColor: accent }, keepPage]}>
          {children || <Image
            source={source}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            transition={0}
            cachePolicy="memory"
            draggable={false}
            priority={current ? "high" : "normal"}
            onLoad={() => onReady && onReady(index)}
            onError={() => onReady && onReady(index)}
          />}
        </Animated.View>
        {/* shadow of the flap falling onto the flat part */}
        <Animated.View style={[styles.flapShadow, { height: S }, flapShade]}>
          <LinearGradient colors={["rgba(0,0,0,0.28)", "rgba(0,0,0,0)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        {/* the back of the lifted paper, mirrored over the fold */}
        <Animated.View style={[styles.page, styles.flap, { width: W, height: H, backgroundColor: back, borderColor: accent }, flapPage]}>
          {/* The back of the paper: plain, with faint ruled lines. No second copy of
              the page image, so each page is decoded once and turning stays light. */}
          <View style={[StyleSheet.absoluteFill, styles.lines]}>
            {LINES.map((i) => <View key={i} style={[styles.line, { backgroundColor: accent }]} />)}
          </View>
        </Animated.View>
      </Animated.View>

      {/* shadow on the next page, just behind the fold */}
      <Animated.View style={[styles.box, { width: S, height: S }, behindBox]}>
        <View style={[styles.castShadow, { height: S }]}>
          <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.32)"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

// Re-render only when the page itself changes, not on every app update
// (reading time, saved page), so a turn is never interrupted.
export default React.memo(CurlPage);

const LINES = Array.from({ length: 13 }, (_, i) => i);

const styles = StyleSheet.create({
  lines: { paddingVertical: "9%", paddingHorizontal: "8%", justifyContent: "space-between", opacity: 0.12 },
  line: { height: 1 },
  root: { position: "absolute", left: 0, top: 0, overflow: "hidden", borderRadius: 8 },
  edge: { borderWidth: 1, borderRadius: 8, overflow: "hidden" },
  box: { position: "absolute", overflow: "hidden" },
  page: { position: "absolute" },
  flap: { borderWidth: 1, borderRadius: 4 },
  flapShadow: { position: "absolute", left: 0, top: 0, width: 46 },
  castShadow: { position: "absolute", right: 0, top: 0, width: 60 },
});
