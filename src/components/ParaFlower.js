// The Quran as a flower: thirty petals, one for each para, from the top and round to
// the right. A petal fills with gold from its heart outwards as its para is read;
// when all thirty are full the flower is in bloom. The percent sits in its heart.
import React, { memo, useId } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./Text";
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";
import { fonts } from "../theme/fonts";

const BOX = 200;
const C = BOX / 2;
const R0 = 47;
const R1 = 94;
const W = 9.5;
export function petalPath(r0 = R0, r1 = R1, w = W) {
  const y = (f) => -(r0 + (r1 - r0) * f);
  return `M0 ${y(0)}C${(w * 0.75).toFixed(2)} ${y(0.3).toFixed(2)} ${w} ${y(0.72).toFixed(2)} 0 ${y(1)}C${-w} ${y(0.72).toFixed(2)} ${(-w * 0.75).toFixed(2)} ${y(0.3).toFixed(2)} 0 ${y(0)}Z`;
}
const WHOLE = petalPath();
// A petal begun is always seen, a full one fills its outline.
export const petalFill = (share) => (share <= 0 ? null : share >= 1 ? WHOLE : petalPath(R0, R0 + (R1 - R0) * (0.3 + 0.66 * share), W * (0.62 + 0.36 * share)));

export default memo(function ParaFlower({ paras, percent, here = 0, size = 124, night = false }) {
  const id = `pf${useId().replace(/\W/g, "")}`;
  const line = night ? "#E9C877" : "#B8893E";
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0">
            <Stop offset="0" stopColor="#B98431" /><Stop offset="0.6" stopColor="#E3B95F" /><Stop offset="1" stopColor="#F8E3A6" />
          </LinearGradient>
          <RadialGradient id={`${id}h`} cx="50%" cy="38%" r="65%">
            <Stop offset="0" stopColor="#7A1E2E" /><Stop offset="1" stopColor="#3A0B14" />
          </RadialGradient>
        </Defs>
        {paras.map((share, i) => {
          const fill = petalFill(share);
          const now = i === here - 1;
          return (
            <G key={i} transform={`translate(${C} ${C}) rotate(${i * 12})`}>
              <Path d={WHOLE} fill={line} fillOpacity={night ? 0.1 : 0.13} stroke={now ? (night ? "#F8E3A6" : "#7A1E2E") : line} strokeWidth={now ? 1.9 : 0.8} strokeOpacity={now ? 1 : 0.5} />
              {fill ? <Path d={fill} fill={`url(#${id}g)`} /> : null}
            </G>
          );
        })}
        <Circle cx={C} cy={C} r={43} fill={`url(#${id}h)`} stroke="#E9C877" strokeWidth={1.6} />
        <Circle cx={C} cy={C} r={38.5} fill="none" stroke="#E9C877" strokeWidth={0.7} strokeOpacity={0.55} />
      </Svg>
      <Text style={[styles.percent, { fontSize: size * (String(percent).length > 3 ? 0.135 : 0.16), lineHeight: size * 0.2 }]}>{`${percent}%`}</Text>
    </View>
  );
});

const styles = StyleSheet.create({ percent: { fontFamily: fonts.display, color: "#F8E3A6", textAlign: "center" } });
