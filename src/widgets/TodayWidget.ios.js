import { HStack, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { background, containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, padding, shapes } from "@expo/ui/swift-ui/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget: the next prayer, today's five times, the streak.
// Small: the next prayer. Medium: next prayer beside today's five times.
// Lock screen: one line. Cream by day, maroon with gold by night, like the app.
// Widget code runs on its own: no hooks, no outside variables.
const TodayWidget = (p, env) => {
  "widget";
  const fam = (env && env.widgetFamily) || "systemSmall";
  const c = p.night
    ? { bg: ["#5C1B28", "#45141E", "#2A0B12"], ink: "#FFF6E6", sub: "#EBD9C4", gold: "#E4C982", row: "#5C2430", on: "#E4C982", onInk: "#45141E" }
    : { bg: ["#FFFDF6", "#FFFAF0", "#F6E8CB"], ink: "#45141E", sub: "#6E4B45", gold: "#7A5A1C", row: "#F1E0BC", on: "#45141E", onInk: "#F4DFA6" };
  const bg = { type: "linearGradient", colors: c.bg, startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } };
  if (fam === "accessoryInline") {
    return <Text>{p.has ? `${p.title} ${p.time} ${p.ampm}` : p.foot}</Text>;
  }
  if (fam === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={1}>
        <Text modifiers={[font({ size: 11, weight: "semibold" })]}>{p.has ? p.over : "ZAHRA"}</Text>
        <Text modifiers={[font({ size: 18, weight: "bold", design: "serif" }), lineLimit(1)]}>{p.has ? `${p.title} ${p.time} ${p.ampm}` : p.title}</Text>
        <Text modifiers={[font({ size: 11 }), lineLimit(1)]}>{p.foot}</Text>
      </VStack>
    );
  }
  const left = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 10, weight: "semibold" }), foregroundStyle(c.gold)]}>{p.over}</Text>
      <Text modifiers={[font({ size: p.has ? 28 : 20, weight: "bold", design: "serif" }), foregroundStyle(c.ink), lineLimit(1), minimumScaleFactor(0.6)]}>{p.title}</Text>
      {p.has ? (
        <HStack spacing={3} alignment="firstTextBaseline">
          <Text modifiers={[font({ size: 22, weight: "semibold" }), foregroundStyle(c.gold)]}>{p.time}</Text>
          <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle(c.gold)]}>{p.ampm}</Text>
        </HStack>
      ) : (
        <Text modifiers={[font({ size: 12 }), foregroundStyle(c.sub), lineLimit(3)]}>{p.sub}</Text>
      )}
      <Spacer />
      <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle(c.gold), lineLimit(1)]}>{`✦ ${p.foot}`}</Text>
      <Text modifiers={[font({ size: 10 }), foregroundStyle(c.sub), lineLimit(1), minimumScaleFactor(0.8)]}>{p.has && p.place ? p.place : p.date}</Text>
    </VStack>
  );
  if (fam !== "systemMedium" || !p.has) {
    return (
      <VStack alignment="leading" modifiers={[containerBackground(bg, "widget"), frame({ maxWidth: 9999, maxHeight: 9999, alignment: "topLeading" })]}>
        {left}
      </VStack>
    );
  }
  const row = (i, name, time) => (
    <HStack key={name} modifiers={[padding({ horizontal: 9, vertical: 2.5 }), background(p.on === i ? c.on : c.row, shapes.capsule())]}>
      <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(p.on === i ? c.onInk : c.sub)]}>{name}</Text>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle(p.on === i ? c.onInk : c.ink)]}>{time}</Text>
    </HStack>
  );
  return (
    <HStack spacing={14} modifiers={[containerBackground(bg, "widget")]}>
      {left}
      <VStack spacing={3} modifiers={[frame({ maxWidth: 150 })]}>
        {row(0, p.n0, p.t0)}
        {row(1, p.n1, p.t1)}
        {row(2, p.n2, p.t2)}
        {row(3, p.n3, p.t3)}
        {row(4, p.n4, p.t4)}
      </VStack>
    </HStack>
  );
};

export default createWidget("TodayWidget", TodayWidget, {
  has: 0, on: -1, over: "ZAHRA", title: "Assalamu alaikum", time: "", ampm: "", ar: "", sub: "Open Zahra to begin",
  foot: "Start a streak today", full: "", place: "", date: "",
  n0: "", n1: "", n2: "", n3: "", n4: "", t0: "", t1: "", t2: "", t3: "", t4: "",
});
