// Preview builds only: a small "Preview date" button that moves the app's
// clock through the Ramadan journey, so the design can be seen before the
// dates come. Renders nothing in real builds.
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import Pressable from "./Press";
import Text from "./Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLook } from "../state/AppState";
import { PREVIEW } from "../clock";
import { fonts } from "../theme/fonts";

// Local phone time. 1 Ramadan 1448 = 9 Feb 2027 for India by the app's calendar.
const STOPS = [
  ["26 Jan · 10 AM", "14 days before Ramadan", new Date(2027, 0, 26, 10, 0)],
  ["8 Feb · 9 PM", "Night before Ramadan", new Date(2027, 1, 8, 21, 0)],
  ["9 Feb · 4:45 AM", "Day 1 · sehri time", new Date(2027, 1, 9, 4, 45)],
  ["20 Feb · 4:20 PM", "Day 12 · waiting for iftar", new Date(2027, 1, 20, 16, 20)],
  ["20 Feb · 8 PM", "Day 12 · after iftar", new Date(2027, 1, 20, 20, 0)],
  ["4 Mar · 8:30 PM", "25th night (odd)", new Date(2027, 2, 4, 20, 30)],
  ["10 Mar · 9 AM", "Eid day", new Date(2027, 2, 10, 9, 0)],
  ["10 Mar · 9 PM", "Eid night", new Date(2027, 2, 10, 21, 0)],
  ["13 Mar · 10 AM", "After Eid (normal Home)", new Date(2027, 2, 13, 10, 0)],
  ["Today", "Real date and time", null],
];

const fmt = (d) =>
  `${d.getDate()} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()]} · ${((d.getHours() + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}`;

export default function PreviewBar() {
  const { now, travel } = useLook();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  if (!PREVIEW) return null;
  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: "flex-end", alignItems: "flex-end", paddingBottom: insets.bottom + 104, paddingRight: 12 }]}>
      {open ? (
        <View style={styles.panel}>
          <Text style={styles.head}>Preview a date</Text>
          {STOPS.map(([label, sub, date]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${label}, ${sub}`}
              onPress={() => {
                travel(date);
                setOpen(false);
              }}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: "rgba(201,162,77,0.25)" }]}
            >
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowSub}>{sub}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Preview date" onPress={() => setOpen((o) => !o)} style={styles.chip}>
        <Text style={styles.chipText}>{`⏱ ${fmt(now)}`}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: "#1D1031", borderWidth: 1, borderColor: "#E9C877", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 12, color: "#F2E3B8", textAlign: "center" },
  panel: { width: 250, marginBottom: 8, borderRadius: 18, padding: 8, backgroundColor: "#1D1031", borderWidth: 1, borderColor: "#E9C877", shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 14, elevation: 10 },
  head: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 0.9, textTransform: "uppercase", color: "#E9C877", paddingHorizontal: 10, paddingVertical: 6 },
  row: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10 },
  rowLabel: { fontFamily: fonts.bodySemi, fontSize: 13, color: "#F7F3E8" },
  rowSub: { fontFamily: fonts.body, fontSize: 11.5, color: "#BFD3CB" },
});
