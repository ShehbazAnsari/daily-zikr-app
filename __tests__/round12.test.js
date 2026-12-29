const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { initialState, motherDays, sanitize, toggleMotherSurah, MOTHER_DAYS } from "../src/state/logic";

describe("tasbeeh vibration", () => {
  it("Android uses the vibration motor, which works even with touch vibration off", () => {
    const s = read("src/feel.js");
    expect(s).toContain("Vibration.vibrate(ms)");
    expect(s).toMatch(/if \(android\) buzz\(feel\.haptic === "strong" \? PULSE\.strong : PULSE\.light\)/);
    expect(read("app.json")).toContain("android.permission.VIBRATE");
    expect(read("src/screens/AdhkarScreen.js")).toContain("countPulse(");
  });
});

describe("Mothers month and pregnancy week", () => {
  it("keeps two months of ticks and lays out any span of days", () => {
    expect(MOTHER_DAYS).toBeGreaterThanOrEqual(62);
    let s = initialState("2026-12-14");
    s = toggleMotherSurah(s, "maryam", "2026-11-20");
    s = toggleMotherSurah(s, "yusuf", "2026-12-14");
    const back = sanitize(JSON.parse(JSON.stringify(s)), "2026-12-14");
    expect(back.mothers.surahs["2026-11-20"]).toEqual(["maryam"]);
    const dec = motherDays(back, "2026-12-01", 31, "2026-12-14");
    expect(dec).toHaveLength(31);
    expect(dec[13]).toEqual({ date: "2026-12-14", ids: ["yusuf"], isToday: true, future: false });
    expect(dec[14].future).toBe(true);
    expect(dec[30].date).toBe("2026-12-31");
    const nov = motherDays(back, "2026-11-01", 30, "2026-12-14");
    expect(nov[19].ids).toEqual(["maryam"]);
  });

  it("the week row follows the pregnancy week, and a tap opens the month", () => {
    const s = read("src/screens/MothersScreen.js");
    expect(s).toContain("const weekStart = preg ? shiftDay(today, -preg.days) : shiftDay(today, -6);");
    expect(s).toContain('t("Week {n}", { n: preg.week })} · ${t("Today")}');
    expect(s).toContain("<MonthSheet");
    expect(s).toContain("onPress={() => setMonthOpen(true)}");
  });
});

describe("Tasbeeh and tabs", () => {
  it("no row of chips; the Zikr counter glows softly while on Tasbeeh-e-Fatima", () => {
    const s = read("src/screens/TasbeehScreen.js");
    expect(s).not.toContain("quickChip");
    expect(s).toContain("{invite && !still ? <Animated.View pointerEvents=\"none\" style={[styles.modeGlow, { borderColor: bead.glow }, inviteGlow]} /> : null}");
  });

  it("tabs open like a flower over the old page, in under a quarter of a second", () => {
    const s = read("src/components/TabPages.js");
    expect(Number(s.match(/duration: (\d+)/)[1])).toBeLessThan(250);
  });
  it("a change of tab never takes a page off the screen or changes their order, whichever way one goes", () => {
    const nav = read("navigation/AppNavigator.js");
    expect(nav).toContain("createTabPages()");
    expect(nav).not.toMatch(/from "@react-navigation\/bottom-tabs"/); // it reorders the pages with zIndex: slow going back on Android
    const s = read("src/components/TabPages.js");
    expect(s).toMatch(/Platform\.OS === "android" \? \{ elevation: 1 \} : \{ zIndex: 1 \}/);
    expect(s).toMatch(/Platform\.OS === "android" \? \{ elevation: 0 \} : \{ zIndex: 0 \}/);
    expect(s).not.toContain('from "react-native-screens"');
  });
  it("tabs tapped quickly change at once, and on Android the page is never faded", () => {
    const s = read("src/components/TabPages.js");
    expect(Number(s.match(/QUICK_MS = (\d+)/)[1])).toBeGreaterThanOrEqual(400);
    expect(s).toMatch(/if \(quick\) \{[^}]*now\.scale\.setValue\(1\);\s*now\.opacity\.setValue\(1\);/);
    expect(s).toContain("if (quick) setLook(looks[chosen], 1)");
    expect(read("src/screens/TasbeehScreen.js")).not.toContain("useIsFocused"); // it would draw the whole page again on every change
  });
  it("endless animations rest while another tab is in front", () => {
    const walk = (d) => fs.readdirSync(`${__dirname}/../${d}`, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]));
    const loops = walk("src").filter((f) => f.endsWith(".js") && read(f).includes("withRepeat("));
    expect(loops.sort()).toEqual(["src/components/Loader.js", "src/loops.js"]); // the loader is gone once a page is drawn
    expect(read("src/loops.js")).toContain('addListener("blur", rest)');
  });
});

describe("store listing in 15 languages", () => {
  it("every localised title fits 30 characters and every short description 80", () => {
    const rows = read("STORE_LISTING.md").split("\n").filter((l) => /^\| [A-Z][a-z]+ \| [a-z]{2}/.test(l));
    expect(rows).toHaveLength(15);
    rows.forEach((l) => {
      const [, , title, short] = l.split(" | ").map((x) => x.replace(/^\| |\s*\|$/g, ""));
      expect([...title].length).toBeLessThanOrEqual(30);
      expect([...short].length).toBeLessThanOrEqual(80);
    });
  });
});
