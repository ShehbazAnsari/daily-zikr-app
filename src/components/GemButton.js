import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";
import { fonts } from "../theme/fonts";
import { t } from "../i18n";

// The tap button: a soft gem in the chosen stone's colours that fades into
// the scene, with light falling from the top. No hard rim, so it feels part
// of the background.
export default memo(function GemButton({ size, bead, S }) {
  const c = size / 2;
  const g = size * 0.9; // the gem itself; the rest is its glow
  const id = `gem-${bead.id}`;
  return (
    <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor={bead.glow} stopOpacity={0.34} />
            <Stop offset="1" stopColor={bead.glow} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={id} cx="50%" cy="42%" r="50%" fx="50%" fy="42%">
            <Stop offset="0" stopColor={bead.top} stopOpacity={0.86} />
            <Stop offset="0.34" stopColor={bead.top} stopOpacity={0.76} />
            <Stop offset="0.73" stopColor={bead.bottom} stopOpacity={0.66} />
            <Stop offset="0.93" stopColor={bead.bottom} stopOpacity={0.36} />
            <Stop offset="1" stopColor={bead.bottom} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id={`${id}-hi`} cx="50%" cy="30%" r="50%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.42} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={c} cy={c} r={c} fill={`url(#${id}-glow)`} />
        <Circle cx={c} cy={c} r={g / 2} fill={`url(#${id})`} />
        <Circle cx={c} cy={c} r={g * 0.36} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={1.5} />
        <Circle cx={c} cy={c} r={g * 0.47} fill="none" stroke={bead.glow} strokeOpacity={0.55} strokeWidth={1.2} />
        <Ellipse cx={c} cy={c - g * 0.21} rx={g * 0.29} ry={g * 0.145} fill={`url(#${id}-hi)`} />
      </Svg>
      <Text style={[styles.tap, { color: bead.ink, fontSize: 17 * S, letterSpacing: 4 * S, marginTop: 2 * S }]}>{t("Tap").toUpperCase()}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  tap: { fontFamily: fonts.bodyBold, textShadowColor: "rgba(0,0,0,0.3)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
