import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Platform, StyleSheet } from "react-native";
import Text from "./Text";
import { fitScale } from "../fit";

// Text that shrinks a little instead of being cut with "…". Phones do this
// themselves (adjustsFontSizeToFit); the web preview cannot, so there we
// measure and step the size down until the text fits, never below
// minimumFontScale.
export default function FitText({ style, numberOfLines = 1, minimumFontScale = 0.72, children, ...rest }) {
  if (Platform.OS !== "web") {
    return (
      <Text style={style} numberOfLines={numberOfLines} adjustsFontSizeToFit minimumFontScale={minimumFontScale} {...rest}>
        {children}
      </Text>
    );
  }
  return (
    <WebFit style={style} numberOfLines={numberOfLines} min={minimumFontScale} {...rest}>
      {children}
    </WebFit>
  );
}

// Right-to-left text (Urdu) overflows to the left, where scrollWidth does not
// see it, so one-line text is also measured directly.
let ctx = null;
function textWidth(el) {
  try {
    ctx = ctx || document.createElement("canvas").getContext("2d");
    const cs = getComputedStyle(el);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText(el.textContent || "").width;
  } catch {
    return 0;
  }
}

// Only text that fills its parent can be cut; text that sizes to its own
// content always fits.
function squeezed(el) {
  const p = el.parentElement;
  if (!p) return false;
  const cs = getComputedStyle(p);
  const room = p.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
  return el.offsetWidth >= room - 1;
}

function WebFit({ style, numberOfLines, min, children, ...rest }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  const [tick, setTick] = useState(0);
  // Fonts can arrive after the first fit and make the text wider: look again.
  useEffect(() => {
    const fontsApi = typeof document !== "undefined" ? document.fonts : null;
    if (!fontsApi) return undefined;
    const again = () => setTick((n) => n + 1);
    fontsApi.ready.then(again).catch(() => {});
    fontsApi.addEventListener?.("loadingdone", again);
    return () => fontsApi.removeEventListener?.("loadingdone", again);
  }, []);
  const flat = StyleSheet.flatten(style) || {};
  const size = flat.fontSize || 14;
  const text = React.Children.toArray(children).join("");
  useLayoutEffect(() => setScale(1), [text, size]);
  const fit = () => {
    const el = ref.current;
    if (!el || !el.scrollWidth) return;
    const over = el.scrollWidth > el.clientWidth || (numberOfLines > 1 && el.scrollHeight > el.clientHeight + 1) || (numberOfLines === 1 && squeezed(el) && textWidth(el) > el.clientWidth - 1);
    const next = fitScale(scale, over, min);
    if (next !== scale) setScale(next);
  };
  useLayoutEffect(fit, [scale, tick, text, size]);
  useLayoutEffect(fit);
  const sized = { fontSize: size * scale };
  if (flat.lineHeight) sized.lineHeight = flat.lineHeight * scale;
  return (
    <Text ref={ref} onLayout={fit} style={[style, sized]} numberOfLines={numberOfLines} {...rest}>
      {children}
    </Text>
  );
}
