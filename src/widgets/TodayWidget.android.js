import { Column, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, paddingAll } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget: next prayer, today's tasbeeh and the streak.
// Widget code runs on its own: no hooks, no imports used inside, no outside variables.
const TodayWidget = (props) => {
  "widget";
  return (
    <Column modifiers={[fillMaxSize(), cornerRadius(22), background("#0F3D33"), paddingAll(14)]}>
      <Text color="#E9C877" style={{ fontSize: 11, fontWeight: "600" }}>{props.over}</Text>
      <Text color="#F7F3E8" style={{ fontSize: 22, fontWeight: "700" }}>{props.title}</Text>
      <Text color="#CFE0D8" style={{ fontSize: 13 }}>{props.sub}</Text>
      <Spacer />
      <Text color="#E9C877" style={{ fontSize: 12, fontWeight: "600" }}>{props.foot}</Text>
    </Column>
  );
};

export default createWidget("TodayWidget", TodayWidget, {
  over: "BARAKAH",
  title: "Assalamu alaikum",
  sub: "Open the app to begin",
  foot: "Start a streak today",
});
