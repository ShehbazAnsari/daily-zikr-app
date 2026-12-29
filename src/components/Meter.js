// Test versions only (EXPO_PUBLIC_METER=1): a small line that says how each page opened on this
// very phone. "tap": from lifting the finger to the page being shown; "stop": the longest time
// the screen stood still while it opened. Store builds hold none of it.
import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import { runOnJS, runOnUI, useFrameCallback, useSharedValue } from "react-native-reanimated";

export const METER = process.env.EXPO_PUBLIC_METER === "1";
let lifted = 0;
let show = null;
export const meterLift = () => { lifted = Date.now(); };
export const meterOpen = (name, ready) => show?.(name, ready, Date.now() - lifted);

export default function Meter() {
  const [rows, setRows] = useState([]);
  const left = useSharedValue(0);
  const worst = useSharedValue(0);
  const done = (stop) => setRows((r) => [{ ...r[0], stop: Math.round(stop) }, ...r.slice(1)]);
  const frame = useFrameCallback((f) => {
    if (left.value <= 0) return;
    const gap = f.timeSincePreviousFrame || 0;
    worst.value = Math.max(worst.value, gap);
    left.value -= gap || 16;
    if (left.value <= 0) runOnJS(done)(worst.value);
  }, true);
  useEffect(() => {
    show = (name, ready, tap) => {
      setRows((r) => [{ name, ready, tap }, ...r].slice(0, 4));
      runOnUI(() => { "worklet"; worst.value = 0; left.value = 500; })();
    };
    return () => { show = null; };
  }, [left, worst, frame]);
  if (!rows.length) return null;
  return (
    <View pointerEvents="none" style={styles.box}>
      {rows.map((r, i) => (
        <Text key={rows.length - i} style={styles.text}>{`${r.name} ${r.ready ? "ready" : "NOT READY"} · tap ${r.tap} ms · stop ${r.stop ?? "…"} ms`}</Text>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  box: { position: "absolute", left: 12, bottom: 108, backgroundColor: "rgba(0,0,0,0.78)", borderRadius: 8, padding: 7, zIndex: 9999, elevation: 99 },
  text: { color: "#9CF5B0", fontSize: 11, lineHeight: 15 },
});
