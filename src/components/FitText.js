import React, { useLayoutEffect, useRef, useState } from "react";
import { Platform, StyleSheet, Text } from "react-native";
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

function WebFit({ style, numberOfLines, min, children, ...rest }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(1);
  const flat = StyleSheet.flatten(style) || {};
  const size = flat.fontSize || 14;
  const text = React.Children.toArray(children).join("");
  useLayoutEffect(() => setScale(1), [text, size]);
  const fit = () => {
    const el = ref.current;
    if (!el || !el.scrollWidth) return;
    const over = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    const next = fitScale(scale, over, min);
    if (next !== scale) setScale(next);
  };
  useLayoutEffect(fit);
  const sized = { fontSize: size * scale };
  if (flat.lineHeight) sized.lineHeight = flat.lineHeight * scale;
  return (
    <Text ref={ref} onLayout={fit} style={[style, sized]} numberOfLines={numberOfLines} {...rest}>
      {children}
    </Text>
  );
}
