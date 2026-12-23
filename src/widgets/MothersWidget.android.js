import { Box, Button, Column, Image, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, paddingAll, size } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget 3, for expecting mothers: the week of pregnancy, counted here from
// the due date so that it moves on by itself. It shows only on the phone of someone who
// adds it, and says nothing until a due date is set.
// Widget code runs on its own (see TodayWidget.android.js).
const MothersWidget = (p, env) => {
  "widget";
  const today = new Date();
  const hour = today.getHours();
  const night = p.theme === "night" || (p.theme !== "day" && (hour >= 19 || hour < 6));
  const c = night
    ? { card: "#4A2431", line: "#D99AA4", ink: "#FDEEEC", sub: "#F5CFD4" }
    : { card: "#FDECEA", line: "#E0A9AE", ink: "#5A1E2A", sub: "#7E4650" };
  const w = Math.max(100, (env && env.width) || 160);
  const h = Math.max(90, (env && env.height) || 170);
  // The same count as src/pregnancy.js: 40 weeks, noon to noon.
  let title = p.title;
  let sub = p.none;
  if (p.due) {
    const [y, m, d] = p.due.split("-").map(Number);
    const left = Math.round((new Date(y, m - 1, d, 12) - new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12)) / 86400000);
    const done = 280 - left;
    if (left < 0) sub = p.passed;
    else if (done >= 0) {
      title = p.week.replace("{n}", String(Math.min(42, Math.floor(done / 7) + 1)));
      sub = `${p.mark || ""}${left} ${p.toGo}`;
    }
  }
  // The picture fades out at its foot, so its shape is kept. On a very low widget it
  // lies faintly behind the words instead of above them.
  const low = h < 140;
  const picH = Math.max(40, h - 2 - 54);
  const wide = Math.round((w - 2) / 1.383);
  return (
    <Button target="open:mothers" colors={{ containerColor: c.line }} contentPadding={{ start: 1, top: 1, end: 1, bottom: 1 }} modifiers={[fillMaxSize(), cornerRadius(26)]}>
      <Box modifiers={[fillMaxSize(), cornerRadius(25), background(c.card)]}>
        <Image source={{ uri: night ? "zahra_w_mothers_night" : "zahra_w_mothers_day" }} contentScale="crop" alpha={low ? 0.4 : 1} modifiers={[size(w - 2, low ? wide : Math.max(picH, Math.min(wide, h - 40)))]} />
        <Box contentAlignment="bottomStart" modifiers={[fillMaxSize(), paddingAll(14)]}>
          <Column>
            <Text color={c.ink} style={{ fontSize: Math.min(p.tall ? 19 : 22, Math.floor((w - 30) / (title.length * 0.8))), fontWeight: "700", fontFamily: "serif" }} maxLines={1}>{title}</Text>
            <Text color={c.sub} style={{ fontSize: 13 }} maxLines={2}>{sub}</Text>
          </Column>
        </Box>
      </Box>
    </Button>
  );
};

export default createWidget("MothersWidget", MothersWidget, { theme: "auto", due: "", title: "Mothers", none: "Add your due date", week: "Week {n}", toGo: "days to go", passed: "" });
