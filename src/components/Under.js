// What lies under the page in front. In a browser the page below stays laid out but is not
// drawn, until a finger starts to swipe the one above away: then it is there at once.
// Android keeps the page below too (see `below` in AppNavigator), and drew it again behind
// the one in front with every frame of a scroll: twice the work for nothing. There it is put
// out once the page in front has arrived, and the finger that swipes brings it back at once,
// on the drawing thread. An iPhone does all this by itself.
import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Animated, { makeMutable, useAnimatedStyle } from "react-native-reanimated";
import { useIsFocused } from "@react-navigation/native";

const WEB = Platform.OS === "web";
let open = false;
const all = new Set();
export function peek(on) {
  if (!WEB || open === on) return;
  open = on;
  all.forEach((f) => f());
}
const watch = (f) => { all.add(f); return () => all.delete(f); };

function OnWeb({ children }) {
  const focused = useIsFocused();
  const seen = useSyncExternalStore(watch, () => open, () => open);
  return <View style={[styles.fill, !focused && !seen && styles.away]}>{children}</View>;
}

export const PUT_OUT_MS = 420; // the page in front has long arrived (220 ms)
export const peeking = makeMutable(0); // 1 while a finger holds the page in front
function OnAndroid({ children }) {
  const focused = useIsFocused();
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (focused) { setCovered(false); return undefined; }
    const id = setTimeout(() => setCovered(true), PUT_OUT_MS);
    return () => clearTimeout(id);
  }, [focused]);
  const out = covered && !focused;
  const style = useAnimatedStyle(() => ({ opacity: out && peeking.value === 0 ? 0 : 1 }), [out]);
  return <Animated.View collapsable={false} style={[styles.fill, style]}>{children}</Animated.View>;
}
export default WEB ? OnWeb : Platform.OS === "android" ? OnAndroid : ({ children }) => children;

const styles = StyleSheet.create({ fill: { flex: 1 }, away: { visibility: "hidden" } });
