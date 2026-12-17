import React, { useEffect, useRef } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import { STRING } from "../tasbeehGeom";

const STONE = require("../../assets/beads/feroza.png");

// Which beads are counted: slots below the middle are beads already counted,
// newest first; slots above wait to be counted. Pure, so it is easy to test.
export function columnSlots(count, slots = STRING.slots) {
  const split = Math.floor(slots * STRING.split);
  return Array.from({ length: slots }, (_, k) => {
    const n = count - (k - split - 1); // the count this bead stands for
    return { k, n, lit: k > split && n >= 1 };
  });
}

// The simple counter's prayer beads: a gold cord running down the side of the
// screen, with large turquoise beads that slide down one bead on every tap.
// Beads still to come wait above, dim; counted beads below shine.
export default function BeadColumn({ count, height, size, day }) {
  const pitch = size * STRING.pitch;
  const slots = STRING.slots;
  const shift = useSharedValue(0);
  const last = useRef(count);
  useEffect(() => {
    // One bead down on each tap; a reset or a lower count just snaps.
    if (count === last.current + 1) {
      shift.value = -pitch;
      shift.value = withTiming(0, { duration: 260, easing: Easing.out(Easing.cubic) });
    }
    last.current = count;
  }, [count, pitch]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: shift.value }] }));
  // The bead just counted sits a third of the way down, so more counted beads show below it.
  const top = height * STRING.at - (Math.floor(slots * STRING.split) + 1.5) * pitch;
  const w = size + 8;
  return (
    <View pointerEvents="none" style={{ width: w, height, overflow: "hidden" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={w} height={height} style={StyleSheet.absoluteFill}>
        <Line x1={w / 2} y1={0} x2={w / 2} y2={height} stroke={day ? "#A9783A" : "#C9A24D"} strokeWidth={3.2} />
        <Line x1={w / 2} y1={0} x2={w / 2} y2={height} stroke={day ? "#F3D58A" : "#F7E3A6"} strokeWidth={1} strokeDasharray="3 3" opacity={0.85} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, slide]}>
        {columnSlots(count, slots).map(({ k, lit }) => (
          <Image
            key={k}
            source={STONE}
            style={{ position: "absolute", left: 4, top: top + k * pitch, width: size, height: size, opacity: lit ? 1 : day ? 0.4 : 0.3 }}
          />
        ))}
      </Animated.View>
    </View>
  );
}
