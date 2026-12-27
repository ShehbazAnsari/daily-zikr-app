import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

// The app's own switch: a gold bead that slides along an emerald track. The
// phone's switch looks different on every phone; this one is the same on all.
export default function GoldSwitch({ value, onValueChange, disabled, accessibilityLabel, track = "#E4D8BC", lit: green = ["#0C3029", "#1F6150"] }) {
  const on = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    on.value = withTiming(value ? 1 : 0, { duration: 190, easing: Easing.out(Easing.cubic) });
  }, [value, on]);
  const lit = useAnimatedStyle(() => ({ opacity: on.value }));
  const bead = useAnimatedStyle(() => ({ transform: [{ translateX: on.value * 22 }] }));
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
        onValueChange(!value);
      }}
      style={[styles.box, disabled && { opacity: 0.45 }]}
    >
      <View style={[styles.track, { backgroundColor: track }]} />
      <Animated.View style={[styles.track, lit]}>
        <LinearGradient colors={green} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 15 }]} />
      </Animated.View>
      <Animated.View style={[styles.bead, bead]}>
        <LinearGradient colors={["#FFFFFF", "#E9E2D2"]} style={[StyleSheet.absoluteFill, { borderRadius: 12 }]} />
        <Animated.View style={[StyleSheet.absoluteFill, lit]}>
          <LinearGradient colors={["#FBEAB7", "#C9A24D"]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 12 }]} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { width: 52, height: 30, justifyContent: "center" },
  track: { ...StyleSheet.absoluteFillObject, borderRadius: 15, borderWidth: 1, borderColor: "rgba(201,162,77,0.6)", overflow: "hidden" },
  bead: { position: "absolute", left: 3, top: 3, width: 24, height: 24, borderRadius: 12, shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 3 },
});
