import { Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { containerBackground, font, foregroundStyle, padding } from "@expo/ui/swift-ui/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget: next prayer, today's tasbeeh and the streak.
// Widget code runs on its own: no hooks, no imports used inside, no outside variables.
const TodayWidget = (props) => {
  "widget";
  return (
    <VStack alignment="leading" spacing={3} modifiers={[containerBackground("#0F3D33", "widget"), padding({ all: 2 })]}>
      <Text modifiers={[font({ size: 11, weight: "semibold" }), foregroundStyle("#E9C877")]}>{props.over}</Text>
      <Text modifiers={[font({ size: 24, weight: "bold", design: "serif" }), foregroundStyle("#F7F3E8")]}>{props.title}</Text>
      <Text modifiers={[font({ size: 13, weight: "medium" }), foregroundStyle("#CFE0D8")]}>{props.sub}</Text>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: "semibold" }), foregroundStyle("#E9C877")]}>{props.foot}</Text>
    </VStack>
  );
};

export default createWidget("TodayWidget", TodayWidget, {
  over: "BARAKAH",
  title: "Assalamu alaikum",
  sub: "Open the app to begin",
  foot: "Start a streak today",
});
