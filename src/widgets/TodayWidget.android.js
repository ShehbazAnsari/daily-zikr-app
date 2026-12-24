import { Box, Button, Column, Image, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, height, padding, paddingAll, size, width } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget 1: today's five prayer times. It holds the times of the next
// weeks and picks today's by itself, so it stays right when the app is not opened.
// By day cream with the mosque in the morning, by night maroon with it at dusk.
// Widget code runs on its own: no hooks, no outside variables, and only what Android
// widgets can draw (no weights, no borders): columns are counted from the width.
const TodayWidget = (p, env) => {
  "widget";
  const now = Date.now();
  const hour = new Date(now).getHours();
  const night = p.theme === "night" || (p.theme !== "day" && (hour >= 19 || hour < 6));
  const c = night
    ? { card: "#45141E", line: "#B8924A", ink: "#FFF6E6", sub: "#EBD9C4", gold: "#E4C982", cell: "#5C2430", name: "#EBD9C4", time: "#F4DFA6" }
    : { card: "#FFFAF0", line: "#D9BE82", ink: "#45141E", sub: "#6E4B45", gold: "#7A5A1C", cell: "#F6E8CB", name: "#6E4B45", time: "#45141E" };
  const w = Math.max(180, (env && env.width) || 340);
  const h = Math.max(80, (env && env.height) || 170);
  const days = p.days || [];
  let day = null;
  for (const d of days) if (d.f <= now) day = d;
  if (!day || now - day.f > 26 * 3600 * 1000) day = null;
  const inner = w - 2 - 24;
  const gap = 5;
  const cw = Math.floor((inner - gap * 4) / 5);
  const cellH = Math.min(58, Math.max(44, Math.round(h * 0.33)));
  const small = h < 140;
  const headH = Math.max(20, h - 2 - 24 - cellH - 8);
  const photoW = Math.min(210, Math.round(w * 0.52));
  const names = day && day.j ? p.friday : p.names;
  const cells = [];
  if (day) {
    for (let i = 0; i < 5; i++) {
      const longest = Math.max(...names.map((n) => n.length));
      if (i) cells.push(<Spacer key={`g${i}`} modifiers={[width(gap)]} />);
      cells.push(
        <Box key={`c${i}`} contentAlignment="center" modifiers={[size(cw, cellH), cornerRadius(15), background(c.cell)]}>
          <Column horizontalAlignment="center">
            <Text color={c.name} style={{ fontSize: Math.min(12, Math.max(9, Math.floor((cw * 1.55) / longest))) }} maxLines={1}>{names[i]}</Text>
            <Text color={c.time} style={{ fontSize: Math.min(17, Math.floor(cw / 3.7)), fontWeight: "700" }} maxLines={1}>{day.t[i]}</Text>
          </Column>
        </Box>,
      );
    }
  }
  return (
    <Button target="open:prayer" colors={{ containerColor: c.line }} contentPadding={{ start: 1, top: 1, end: 1, bottom: 1 }} modifiers={[fillMaxSize(), cornerRadius(26)]}>
      <Box modifiers={[fillMaxSize(), cornerRadius(25), background(c.card)]}>
        <Box contentAlignment="topEnd" modifiers={[fillMaxSize()]}>
          <Image source={{ uri: night ? "zahra_w_namaz_night" : "zahra_w_namaz_day" }} contentScale="crop" modifiers={[size(photoW, Math.min(h - 2, Math.round(photoW * 0.62)))]} />
        </Box>
        <Column modifiers={[fillMaxSize(), paddingAll(12)]}>
          <Column modifiers={[height(day ? headH : h - 26), padding(5, 0, 0, 0)]}>
            {p.place && !small && !(p.tall && h < 190) ? <Text color={c.gold} style={{ fontSize: 13 }} maxLines={1}>{p.place}</Text> : null}
            <Text color={c.ink} style={{ fontSize: small ? 17 : p.tall ? 19 : 22, fontWeight: "700", fontFamily: "serif" }} maxLines={1}>{day ? p.title : p.hello}</Text>
            {day ? <Text color={c.sub} style={{ fontSize: 13 }} maxLines={1}>{day.d}</Text> : null}
            {day ? null : (
              <Column modifiers={[width(Math.round(w * 0.6))]}>
                <Text color={c.sub} style={{ fontSize: 13 }} maxLines={3}>{days.length ? p.old : p.sub}</Text>
              </Column>
            )}
          </Column>
          {day ? <Spacer modifiers={[height(8)]} /> : null}
          {day ? <Row>{cells}</Row> : null}
        </Column>
      </Box>
    </Button>
  );
};

export default createWidget("TodayWidget", TodayWidget, {
  theme: "auto", title: "Prayer times", hello: "Assalamu alaikum", sub: "Open Zahra to begin", old: "Open Zahra to begin",
  place: "", names: ["", "", "", "", ""], friday: ["", "", "", "", ""], days: [],
});
