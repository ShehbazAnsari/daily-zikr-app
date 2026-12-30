import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Pressable from "./Press";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { StarMark } from "./Icons";

const W = 58;
const H = 34;
const BEAD = 26;
const PAD = (H - BEAD) / 2;
const GO = W - BEAD - PAD * 2;

// The app's own switch, the same on every phone: a bead that rolls along a track. Off it
// is ivory on a quiet track; on, the track fills with emerald and the bead turns to gold
// with a small flower. All of it moves on the phone's drawing thread.
export default function GoldSwitch({ value, onValueChange, disabled, accessibilityLabel, track = "#D9CDB0", lit: green = ["#0C3029", "#2A7A66"] }) {
  const on = useSharedValue(value ? 1 : 0);
  const press = useSharedValue(0);
  useEffect(() => {
    on.value = withTiming(value ? 1 : 0, { duration: 210, easing: Easing.bezier(0.3, 0.9, 0.3, 1) });
  }, [value, on]);
  const lit = useAnimatedStyle(() => ({ opacity: on.value }));
  const bead = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * GO }, { scaleX: 1 + press.value * 0.14 }] }));
  const flower = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ rotate: `${interpolate(on.value, [0, 1], [-140, 0])}deg` }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: !!value, disabled: !!disabled }}
      aria-checked={!!value}
      disabled={disabled}
      hitSlop={{ top: 9, bottom: 9, left: 10, right: 6 }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        press.value = withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 170 }));
        onValueChange(!value);
      }}
      style={[styles.box, disabled && { opacity: 0.45 }]}
    >
      <View style={[styles.track, { backgroundColor: track }]}>
        <Animated.View style={[styles.fill, lit]}>
          <LinearGradient colors={green} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill} />
        </Animated.View>
        {/* a soft shade along the top, so the track looks hollow */}
        <LinearGradient colors={["rgba(0,0,0,0.22)", "rgba(0,0,0,0)"]} style={styles.hollow} pointerEvents="none" />
      </View>
      <Animated.View style={[styles.bead, bead]}>
        <LinearGradient colors={["#FFFFFF", "#E6DDC8"]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.round} />
        <Animated.View style={[styles.round, lit]}>
          <LinearGradient colors={["#FFF1C4", "#E9C877", "#BE9338"]} start={{ x: 0.15, y: 0 }} end={{ x: 0.85, y: 1 }} style={styles.round} />
        </Animated.View>
        <Animated.View style={flower}><StarMark size={15} color="#7A5A1C" /></Animated.View>
      </Animated.View>
    </Pressable>
  );
}

// Written out in full: the shorthand for it is no longer in React Native, and on phones
// the track was drawn as two thin lines.
const fill = { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 };
const styles = StyleSheet.create({
  box: { width: W, height: H },
  fill,
  track: { ...fill, borderRadius: H / 2, borderWidth: 1.2, borderColor: "rgba(214,176,92,0.85)", overflow: "hidden" },
  hollow: { position: "absolute", left: 0, right: 0, top: 0, height: 10 },
  bead: { position: "absolute", left: PAD, top: PAD, width: BEAD, height: BEAD, borderRadius: BEAD / 2, backgroundColor: "#F2EBDA", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.32, shadowRadius: 3, shadowOffset: { width: 0, height: 1.5 }, elevation: 4 },
  round: { ...fill, borderRadius: BEAD / 2 },
});
