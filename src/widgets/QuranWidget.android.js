import { Box, Button, Column, Image, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, height, paddingAll, size } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";

// Home screen widget 2: where the reading of the Quran stands; a tap opens that page.
// Widget code runs on its own (see TodayWidget.android.js).
const QuranWidget = (p, env) => {
  "widget";
  const hour = new Date().getHours();
  const night = p.theme === "night" || (p.theme !== "day" && (hour >= 19 || hour < 6));
  const c = night
    ? { card: "#2A0F14", line: "#B8924A", ink: "#FFF6E6", sub: "#EBD9C4", gold: "#E4C982", btn: "#E4C982", on: "#45141E" }
    : { card: "#FFFAF0", line: "#D9BE82", ink: "#45141E", sub: "#6E4B45", gold: "#7A5A1C", btn: "#45141E", on: "#F4DFA6" };
  const w = Math.max(180, (env && env.width) || 340);
  const h = Math.max(80, (env && env.height) || 170);
  const small = h < 140;
  const btnH = small ? 34 : 42;
  const btnW = Math.min(170, Math.max(104, 36 + p.button.length * 9));
  return (
    <Button target="open:quran" colors={{ containerColor: c.line }} contentPadding={{ start: 1, top: 1, end: 1, bottom: 1 }} modifiers={[fillMaxSize(), cornerRadius(26)]}>
      <Box modifiers={[fillMaxSize(), cornerRadius(25), background(c.card)]}>
        <Box contentAlignment="topEnd" modifiers={[fillMaxSize()]}>
          <Image source={{ uri: night ? "zahra_w_quran_night" : "zahra_w_quran_day" }} contentScale="crop" modifiers={[size(Math.round(Math.min(w * 0.66, h * 1.5)), h - 2)]} />
        </Box>
        <Column modifiers={[fillMaxSize(), paddingAll(16)]}>
          <Column modifiers={[height(Math.max(24, h - 34 - btnH))]}>
            {small || (p.tall && h < 190) ? null : <Text color={c.gold} style={{ fontSize: 13 }} maxLines={1}>{p.over}</Text>}
            <Text color={c.ink} style={{ fontSize: small ? 18 : p.tall ? 21 : 24, fontWeight: "700", fontFamily: "serif" }} maxLines={1}>{p.surah}</Text>
            <Text color={c.sub} style={{ fontSize: 13 }} maxLines={1}>{p.where}</Text>
          </Column>
          <Box contentAlignment="center" modifiers={[size(btnW, btnH), cornerRadius(btnH / 2), background(c.btn)]}>
            <Text color={c.on} style={{ fontSize: 15, fontWeight: "700" }} maxLines={1}>{p.button}</Text>
          </Box>
        </Column>
      </Box>
    </Button>
  );
};

export default createWidget("QuranWidget", QuranWidget, { theme: "auto", over: "Quran", surah: "Al-Fatihah", where: "", button: "Start reading" });
