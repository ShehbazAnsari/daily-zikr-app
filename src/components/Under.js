// What lies under the page in front. In a browser the page below stays laid out but is not
// drawn, until a finger starts to swipe the one above away: then it is there at once.
// A phone keeps the page below too, and would draw it again behind the one in front with
// every frame of a scroll: twice the work for nothing. There it is put
// out once the page in front has arrived, and the finger that swipes brings it back at once,
// on the drawing thread.
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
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

export const PUT_OUT_MS = 420; // the page in front has long arrived (230 ms)
function useCovered() {
  const focused = useIsFocused();
  const [covered, setCovered] = useState(false);
  const seen = useRef(focused); // a page still waiting to be opened must be there at once when it is
  useEffect(() => {
    if (focused) { seen.current = true; setCovered(false); return undefined; }
    if (!seen.current) return undefined;
    const id = setTimeout(() => setCovered(true), PUT_OUT_MS);
    return () => clearTimeout(id);
  }, [focused]);
  return covered && !focused;
}

function OnWeb({ children }) {
  const out = useCovered();
  const seen = useSyncExternalStore(watch, () => open, () => open);
  return <View style={[styles.fill, out && !seen && styles.away]}>{children}</View>;
}

export const peeking = makeMutable(0); // 1 while a finger holds the page in front
function OnPhone({ children }) {
  const out = useCovered();
  const style = useAnimatedStyle(() => ({ opacity: out && peeking.value === 0 ? 0 : 1 }), [out]);
  return <Animated.View collapsable={false} style={[styles.fill, style]}>{children}</Animated.View>;
}
export default WEB ? OnWeb : OnPhone;

const styles = StyleSheet.create({ fill: { flex: 1 }, away: { visibility: "hidden" } });
