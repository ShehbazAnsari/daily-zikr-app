// Tabs inside a screen: one gold pill moves to the chosen part, so a long
// screen becomes a few short ones. Remembers nothing; the screen holds it.
import React from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import PressableScale from "./PressableScale";
import FitText from "./FitText";

export default function Tabs({ tabs, value, onChange, dark = false, style }) {
  return (
    <View accessibilityRole="tablist" style={[st.wrap, dark ? st.wrapDark : st.wrapLight, style]}>
      {tabs.map((tb) => {
        const on = tb.key === value;
        return (
          <PressableScale key={tb.key} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={tb.label}
            onPress={() => onChange(tb.key)} style={[st.tab, on && st.on]} scaleTo={0.97}>
            <FitText numberOfLines={1} minimumFontScale={0.55} style={[st.text, { color: on ? "#1D1031" : dark ? "#E9DFF2" : "#5B4A6E" }]}>{tb.label}</FitText>
            {tb.badge ? <View style={[st.badge, on && { backgroundColor: "#1D1031" }]}><Text style={[st.badgeText, on && { color: gold.bright }]}>{tb.badge}</Text></View> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flexDirection: "row", padding: 4, borderRadius: 20, borderWidth: 1, gap: 4 },
  wrapLight: { backgroundColor: "#FFFFFF", borderColor: "rgba(201,162,77,0.45)", shadowColor: "#3A2152", shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  wrapDark: { backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(201,162,77,0.45)" },
  tab: { flex: 1, height: 40, borderRadius: 16, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 5, paddingHorizontal: 4 },
  on: { backgroundColor: gold.bright },
  text: { fontFamily: fonts.bodySemi, fontSize: 13 },
  badge: { minWidth: 18, height: 18, borderRadius: 9, backgroundColor: gold.base, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 10, color: "#1D1031" },
});
