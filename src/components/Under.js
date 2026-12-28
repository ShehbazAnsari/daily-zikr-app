// What lies under the page in front. In a browser the page below stays laid out but is not
// drawn, until a finger starts to swipe the one above away: then it is there at once.
// (On phones the page below is simply kept: see `below` in AppNavigator.)
import React, { useSyncExternalStore } from "react";
import { Platform, StyleSheet, View } from "react-native";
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
export default WEB ? OnWeb : ({ children }) => children;

const styles = StyleSheet.create({ fill: { flex: 1 }, away: { visibility: "hidden" } });
