import { HStack, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { background, containerBackground, font, foregroundStyle, frame, lineLimit, minimumScaleFactor, padding, shapes } from "@expo/ui/swift-ui/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget: the next prayer, today's five times, the streak.
// Small: the next prayer. Medium: next prayer beside today's five times.
// Lock screen: one line. Emerald with gold, like the app.
// Widget code runs on its own: no hooks, no outside variables.
const TodayWidget = (p, env) => {
  "widget";
  const fam = (env && env.widgetFamily) || "systemSmall";
  const bg = { type: "linearGradient", colors: ["#17533F", "#0D3A30", "#072019"], startPoint: { x: 0, y: 0 }, endPoint: { x: 1, y: 1 } };
  if (fam === "accessoryInline") {
    return <Text>{p.has ? `${p.title} ${p.time} ${p.ampm}` : p.foot}</Text>;
  }
  if (fam === "accessoryRectangular") {
    return (
      <VStack alignment="leading" spacing={1}>
        <Text modifiers={[font({ size: 11, weight: "semibold" })]}>{p.has ? p.over : "BARAKAH"}</Text>
        <Text modifiers={[font({ size: 18, weight: "bold", design: "serif" }), lineLimit(1)]}>{p.has ? `${p.title} ${p.time} ${p.ampm}` : p.title}</Text>
        <Text modifiers={[font({ size: 11 }), lineLimit(1)]}>{p.foot}</Text>
      </VStack>
    );
  }
  const left = (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ size: 10, weight: "semibold" }), foregroundStyle("#E9C877")]}>{p.over}</Text>
      <Text modifiers={[font({ size: p.has ? 28 : 20, weight: "bold", design: "serif" }), foregroundStyle("#F7F3E8"), lineLimit(1), minimumScaleFactor(0.6)]}>{p.title}</Text>
      {p.has ? (
        <HStack spacing={3} alignment="firstTextBaseline">
          <Text modifiers={[font({ size: 22, weight: "semibold" }), foregroundStyle("#E9C877")]}>{p.time}</Text>
          <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle("#E9C877")]}>{p.ampm}</Text>
        </HStack>
      ) : (
        <Text modifiers={[font({ size: 12 }), foregroundStyle("#CFE0D8"), lineLimit(3)]}>{p.sub}</Text>
      )}
      <Spacer />
      <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle("#E9C877"), lineLimit(1)]}>{`✦ ${p.foot}`}</Text>
      <Text modifiers={[font({ size: 10 }), foregroundStyle("#A9C7BC"), lineLimit(1), minimumScaleFactor(0.8)]}>{p.has && p.place ? p.place : p.date}</Text>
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
    <HStack key={name} modifiers={[padding({ horizontal: 9, vertical: 2.5 }), background(p.on === i ? "#E9C877" : "#1E5446", shapes.capsule())]}>
      <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle(p.on === i ? "#0B2230" : "#CFE0D8")]}>{name}</Text>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: "bold" }), foregroundStyle(p.on === i ? "#0B2230" : "#F7F3E8")]}>{time}</Text>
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
  has: 0, on: -1, over: "BARAKAH", title: "Assalamu alaikum", time: "", ampm: "", ar: "", sub: "Open Barakah to begin",
  foot: "Start a streak today", full: "", place: "", date: "",
  n0: "", n1: "", n2: "", n3: "", n4: "", t0: "", t1: "", t2: "", t3: "", t4: "",
});
