import fs from "fs";
import path from "path";
import { SOUNDS, addReading, initialState, sanitize, setFeel } from "../src/state/logic";
import { duration, hasWeek, openingWeek, weekLabel, weekReport, weekStart } from "../src/week";
import { wordsIn } from "../src/invites";
import { setLang, t } from "../src/i18n";
import { LANG_CODES } from "../src/i18n/langs";

const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const TODAY = "2026-12-22"; // a Tuesday
const D = ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19"];
const MIN = [22, 18, 27, 8, 20, 45, 20];
function sample() {
  const s = initialState(TODAY);
  D.forEach((d, i) => {
    s.readLog[d] = MIN[i] * 60;
    s.prayLog[d] = 31;
    s.tasbeehDays[d] = { n: 330, r: 3 };
  });
  s.prayLog[D[1]] = 30; // no Fajr
  s.prayLog[D[4]] = 30;
  s.prayLog[D[6]] = 30;
  s.prayLog[D[3]] = 1 | 2 | 16; // no Asr, no Maghrib
  s.readLog["2026-12-08"] = 135 * 60;
  s.pageLog[D[0]] = 7;
  return s;
}

describe("weekly report", () => {
  it("covers the last Sunday to Saturday", () => {
    expect(weekStart(TODAY, 1)).toBe("2026-12-13");
    expect(weekStart("2026-12-20", 1)).toBe("2026-12-13"); // on Sunday morning too
    const r = weekReport(sample(), 1, TODAY);
    expect([r.start, r.end]).toEqual([D[0], D[6]]);
    expect(weekLabel(r, (x) => x)).toBe("13 – 19 Dec");
    expect(weekLabel({ start: "2026-12-27", end: "2027-01-02" }, (x) => x)).toBe("27 Dec – 2 Jan");
  });
  it("adds up Quran, namaz and tasbeeh, and every total matches its days", () => {
    const r = weekReport(sample(), 1, TODAY);
    expect(r.minutes).toBe(160);
    expect([r.prayed, r.possible, r.fullDays]).toEqual([30, 35, 3]);
    expect([r.taps, r.rounds, r.pages]).toEqual([2310, 21, 7]);
    expect(r.days.reduce((n, d) => n + d.prayers, 0)).toBe(r.prayed);
    expect(r.days.map((d) => d.met)).toEqual([true, true, true, false, true, true, true]);
  });
  it("finds the best day, the hardest prayer and the gain on the week before", () => {
    const r = weekReport(sample(), 1, TODAY);
    expect(r.best.date).toBe("2026-12-18");
    expect(r.hardest).toEqual({ prayer: 0, n: 4, of: 7 });
    expect(r.more).toBe(25);
  });
  it("says nothing when a week was lighter than the one before", () => {
    const s = sample();
    s.readLog["2026-12-08"] = 500 * 60;
    expect(weekReport(s, 1, TODAY).more).toBe(0);
  });
  it("praises all five every day, and names no hardest prayer then", () => {
    const s = sample();
    D.forEach((d) => (s.prayLog[d] = 31));
    const r = weekReport(s, 1, TODAY);
    expect(r.allFive).toBe(true);
    expect(r.hardest).toBeNull();
  });
  it("does not count the days before someone started, or days still to come", () => {
    const s = initialState(TODAY);
    s.prayLog["2026-12-18"] = 31;
    s.prayLog["2026-12-19"] = 15;
    const r = weekReport(s, 1, TODAY);
    expect([r.prayed, r.possible]).toEqual([9, 10]);
    const now = weekReport(s, 0, TODAY);
    expect(now.possible).toBe(15);
    expect(now.days[3].future).toBe(true);
  });
  it("opens on last week, or this one when that is all there is", () => {
    expect(openingWeek(sample(), TODAY)).toBe(1);
    const s = initialState(TODAY);
    s.readLog[TODAY] = 60;
    expect(openingWeek(s, TODAY)).toBe(0);
    expect(hasWeek(initialState(TODAY), 1, TODAY)).toBe(false);
    expect(weekReport(initialState(TODAY), 1, TODAY).empty).toBe(true);
  });
  it("counts each different page once a day, and the count survives a reload", () => {
    let s = initialState(TODAY);
    s = addReading(s, 30, 5, 10, TODAY);
    s = addReading(s, 30, 5, 10, TODAY);
    s = addReading(s, 30, 6, 10, TODAY);
    expect(s.pageLog[TODAY]).toBe(2);
    expect(sanitize(JSON.parse(JSON.stringify(s)), TODAY).pageLog[TODAY]).toBe(2);
    const old = JSON.parse(JSON.stringify(s));
    delete old.pageLog;
    expect(sanitize(old, TODAY).pageLog[TODAY]).toBe(2);
    expect(sanitize({ ...s, pageLog: { "2026-12-01": -4, x: 9, "2999-01-01": 3 } }, "2026-12-23").pageLog).toEqual({ "2026-12-01": 0 });
  });
  it("speaks every language, with its values in place", () => {
    for (const l of LANG_CODES) {
      setLang(l);
      for (const key of ["{x} more Quran than last week", "You read the Quran on {x}", "{name} was hardest, {x}"]) expect(t(key)).toContain("{x}");
      expect(t("{name} was your best day", { name: "Z" })).toContain("Z");
      expect(duration(160, t)).toMatch(/2.*40/);
      if (l !== "en") expect(t("Share my week")).not.toBe("Share my week");
    }
    setLang("en");
  });
  it("opens from the streak and from the Sunday 10 AM notification, which can be turned off", () => {
    expect(read("src/screens/HomeScreen.js")).toMatch(/hasReport \? openWeek\(\)/);
    const n = read("src/notifications.js");
    expect(n).toMatch(/key: "weekly"[^\n]*weekday: 1, hour: 10, minute: 0/);
    expect(n).toMatch(/if \(state\.reminders\.weekly\)/);
    expect(n).toMatch(/data: \{ open: "week" \}/);
    expect(read("App.js")).toMatch(/watchTaps\(\{ week: openWeek/);
    expect(wordsIn("en").week.length).toBeGreaterThanOrEqual(3);
    expect(initialState(TODAY).reminders.weekly).toBe(true);
    expect(sanitize({ ...initialState(TODAY), reminders: { weekly: false } }, TODAY).reminders.weekly).toBe(false);
  });
});

describe("new bead sounds and Mothers cards", () => {
  it("offers misbaha, wood, stone and water, three takes each, all small", () => {
    const feel = read("src/feel.js");
    const sheet = read("src/components/FeelSheet.js");
    for (const k of ["misbaha", "wood", "stone", "water"]) {
      expect(SOUNDS).toContain(k);
      expect(setFeel(initialState(TODAY), { sound: k }).feel.sound).toBe(k);
      expect(sheet).toMatch(new RegExp(`\\["${k}", "`));
      for (const i of [1, 2, 3]) {
        expect(feel).toContain(`sounds/${k}${i}.wav`);
        expect(fs.statSync(path.join(__dirname, `../assets/sounds/${k}${i}.wav`)).size).toBeLessThan(30000);
      }
    }
  });
  it("every sound has a name of its own, never tasbeeh or misbaha, and a picture", () => {
    const sheet = read("src/components/FeelSheet.js");
    const cards = [...sheet.matchAll(/^  \["(misbaha|wood|stone|water|bead|soft)", "([^"]+)"/gm)];
    expect(cards.map((m) => m[2])).toEqual(["Sukoon", "Zaytoon", "Aqeeq", "Shabnam", "Moti", "Lamha"]);
    for (const l of LANG_CODES) {
      setLang(l);
      const names = cards.map((m) => t(m[2]));
      expect(new Set(names).size).toBe(6);
      expect(names.join(" ")).not.toMatch(/misbah|tasb/i);
    }
    setLang("en");
    for (const m of cards) expect(fs.existsSync(path.join(__dirname, `../assets/tiles/snd_${m[1]}.jpg`))).toBe(true);
  });
  it("the two top cards on Mothers carry pictures", () => {
    const s = read("src/screens/MothersScreen.js");
    expect(s).toMatch(/tilePhoto\("m_dua", motherNight\)/);
    expect(s).toMatch(/tilePhoto\("m_week", motherNight\)/);
  });
  it("the para and surah stars never share a gradient", () => {
    const s = read("src/components/QuranLists.js");
    expect(s).toMatch(/list="p"/);
    expect(s).toMatch(/list="s"/);
  });
});
