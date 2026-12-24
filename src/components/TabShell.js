// What a tab or an inner page shows for the moment before it is drawn: its own colours, so
// a tap is answered at once.
import React from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLook } from "../state/AppState";

export default function TabShell({ name }) {
  const { colors, quran, duas, mother, tasbeehColors, night } = useLook();
  const insets = useSafeAreaInsets();
  const look = { Home: [colors.bg, colors.band], Qibla: ["#150D1B", null], Quran: [quran.bg, quran.band], Duas: [duas.bg, duas.band], Mothers: [mother.bg, mother.band || mother.nav], Tasbeeh: [night ? "#141836" : "#DCE6EE", null] }[name] || [colors.bg, null];
  return (
    <View style={[styles.fill, { backgroundColor: look[0] || tasbeehColors.nav }]}>
      {look[1] ? <View style={{ height: 118 + insets.top, backgroundColor: look[1], borderBottomLeftRadius: 40, borderBottomRightRadius: 40 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
