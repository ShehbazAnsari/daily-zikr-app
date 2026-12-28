// The app's Text. Our two typefaces have Latin and Cyrillic letters only; Hindi, Bengali, Tamil,
// Urdu, Arabic and Persian words are drawn in the phone's own typeface, whose letters reach
// higher and lower. In a line height measured for English the phone cut off their tops (the
// matras of "सोने से पहले"). So where such words stand in a tight line, the line height is left
// to the phone, which knows how much room its own letters need. Letters set apart pull joined
// scripts to pieces, so that goes too. The Quran typeface has its line heights set with care
// everywhere and is left alone.
import React from "react";
import { StyleSheet, Text as Plain } from "react-native";
import { fonts } from "../theme/fonts";

const TALL = /[\u0590-\u08ff\u0900-\u0dff\ufb50-\ufdff\ufe70-\ufefc]/;
export const ROOM = 1.75; // times the letter size: from here on nothing can be cut

const words = (c) => {
  if (c === null || c === undefined || typeof c === "boolean") return false;
  if (typeof c === "string") return TALL.test(c);
  if (Array.isArray(c)) return c.some(words);
  return c.props ? words(c.props.children) : false;
};

export function roomy(style, children) {
  if (!words(children)) return style;
  const s = StyleSheet.flatten(style) || {};
  if (s.fontFamily === fonts.quran) return style;
  const tight = s.lineHeight && s.lineHeight < (s.fontSize || 14) * ROOM;
  if (!tight && !s.letterSpacing) return style;
  const { lineHeight, letterSpacing, ...rest } = s; // eslint-disable-line no-unused-vars
  return tight || !lineHeight ? rest : { ...rest, lineHeight };
}

export default function Text({ style, children, ...rest }) {
  return <Plain style={roomy(style, children)} {...rest}>{children}</Plain>;
}
