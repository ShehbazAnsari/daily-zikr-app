import { Box, Column, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, border, cornerRadius, fillMaxSize, fillMaxWidth, padding, paddingAll, weight } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget: today's five prayer times, the place and the streak,
// in emerald with a double gold frame. Android widgets refresh when the app
// is used, so this shows the whole day rather than a "next prayer" that
// could be out of date.
// Widget code runs on its own: no hooks, no outside variables.
const TodayWidget = (p) => {
  "widget";
  const cell = (name, time, i) => (
    <Column key={`c${i}`} horizontalAlignment="center" modifiers={[weight(1), cornerRadius(12), background("#1A4A3E"), padding(2, 6, 2, 6)]}>
      <Text color="#CFE0D8" style={{ fontSize: 11, fontWeight: "600" }} maxLines={1}>{name}</Text>
      <Text color="#F7F3E8" style={{ fontSize: 14, fontWeight: "700" }} maxLines={1}>{time}</Text>
    </Column>
  );
  return (
    <Box modifiers={[fillMaxSize(), cornerRadius(24), background("#0D3A30"), border(1, "#C9A24D")]}>
      <Column modifiers={[fillMaxSize(), paddingAll(4)]}>
        <Column modifiers={[fillMaxSize(), cornerRadius(20), border(1, "#6E5E33"), paddingAll(12)]}>
          <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
            <Text color="#E9C877" style={{ fontSize: 11, fontWeight: "700", letterSpacing: 1 }}>BARAKAH</Text>
            <Spacer modifiers={[weight(1)]} />
            <Text color="#A9C7BC" style={{ fontSize: 11 }} maxLines={1}>{p.place || p.date}</Text>
          </Row>
          {p.has ? (
            <Row horizontalArrangement={{ spacedBy: 5 }} modifiers={[fillMaxWidth(), padding(0, 10, 0, 6)]}>
              {cell(p.n0, p.t0, 0)}
              {cell(p.n1, p.t1, 1)}
              {cell(p.n2, p.t2, 2)}
              {cell(p.n3, p.t3, 3)}
              {cell(p.n4, p.t4, 4)}
            </Row>
          ) : (
            <Column modifiers={[padding(0, 8, 0, 6)]}>
              <Text color="#F7F3E8" style={{ fontSize: 20, fontWeight: "700", fontFamily: "serif" }}>{p.title}</Text>
              <Text color="#CFE0D8" style={{ fontSize: 12 }} maxLines={2}>{p.sub}</Text>
            </Column>
          )}
          <Spacer modifiers={[weight(1)]} />
          <Text color="#E9C877" style={{ fontSize: 12, fontWeight: "600" }} maxLines={1}>{`✦ ${p.foot}`}</Text>
        </Column>
      </Column>
    </Box>
  );
};

export default createWidget("TodayWidget", TodayWidget, {
  has: 0, on: -1, over: "BARAKAH", title: "Assalamu alaikum", time: "", ampm: "", ar: "", sub: "Open Barakah to begin",
  foot: "Start a streak today", full: "", place: "", date: "",
  n0: "", n1: "", n2: "", n3: "", n4: "", t0: "", t1: "", t2: "", t3: "", t4: "",
});
