const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { INVITES, daysSince, invite, pickInvite, quranInviteAt } from "../src/invites";
import { initialState, openPage, openQuranPage, sanitize } from "../src/state/logic";
import { whenRead } from "../src/quranWords";
import { JUZ } from "../src/data/quran";
import { pageWindow } from "../src/pageWindow";
import KEYS from "../src/i18n/keys";

const at = (d, h = 12, m = 0) => new Date(2026, 11, d, h, m);

describe("warm reminders", () => {
  it("every reminder text can be translated", () => {
    const keys = new Set(KEYS);
    const missing = [];
    Object.entries(INVITES).forEach(([kind, pool]) =>
      pool.forEach((x) => {
        if (x.title !== "{name} · {arabic}" && !keys.has(x.title)) missing.push(`${kind}: ${x.title}`);
        if (!keys.has(x.body)) missing.push(`${kind}: ${x.body}`);
      })
    );
    expect(missing).toEqual([]);
  });

  it("each kind has at least three versions, and they take turns day by day", () => {
    Object.values(INVITES).forEach((pool) => expect(pool.length).toBeGreaterThanOrEqual(3));
    const seen = new Set([at(1), at(2), at(3)].map((d) => pickInvite("mulk", d).body));
    expect(seen.size).toBe(3);
    expect(pickInvite("mulk", at(1, 0, 5)).body).toBe(pickInvite("mulk", at(1, 23, 55)).body);
  });

  it("the five prayers of one day get different words", () => {
    const bodies = [0, 1, 2, 3].map((i) => invite("prayer", at(5), { name: "Asr", arabic: "العصر" }, i).body);
    expect(new Set(bodies).size).toBe(4);
    bodies.forEach((b) => expect(b).toContain("Asr"));
    expect(invite("prayer", at(5), { name: "Asr", arabic: "العصر" }).title).toBe("Asr · العصر");
  });

  it("the streak version of the nudge only appears with a streak", () => {
    for (let d = 1; d <= 9; d++) expect(invite("nudge", at(d), { n: 0 }).title).not.toContain("streak");
    const withStreak = [1, 2, 3, 4, 5, 6].map((d) => invite("nudge", at(d), { n: 4 }).title);
    expect(withStreak).toContain("Keep your 4-day streak");
  });

  it("reminders never scold: no 'you haven't', 'you missed' or 'don't forget'", () => {
    Object.values(INVITES).flat().forEach((x) => {
      expect(`${x.title} ${x.body}`).not.toMatch(/you haven't|you missed|don't forget|failed/i);
    });
  });

  it("the Quran invite comes two days after the last reading, in the evening", () => {
    const last = at(10, 8).getTime();
    const a = quranInviteAt(last, at(10, 9));
    expect([a.getDate(), a.getHours(), a.getMinutes()]).toEqual([12, 19, 30]);
    // already overdue: this evening, or tomorrow evening once it has passed
    expect(quranInviteAt(last, at(14, 10)).getDate()).toBe(14);
    expect(quranInviteAt(last, at(14, 21)).getDate()).toBe(15);
    expect(quranInviteAt(null, at(14))).toBeNull();
    expect(daysSince(last, at(12, 19, 30))).toBe(2);
  });

  it("reading any surah or the full Quran records when, and it survives a reload", () => {
    const t0 = at(3, 9).getTime();
    let s = openPage(initialState(), "yaseen", 2, "2026-12-03", t0);
    expect(s.lastReadAt).toBe(t0);
    s = openQuranPage(s, 40, 849, "2026-12-03", t0 + 1000);
    expect(sanitize(JSON.parse(JSON.stringify(s))).lastReadAt).toBe(t0 + 1000);
    expect(sanitize({ v: 1, lastReadAt: "x" }).lastReadAt).toBeNull();
    expect(sanitize({ v: 1, lastReadAt: -5 }).lastReadAt).toBeNull();
  });

  it("the Quran reminder is on by default, has a Settings row, and is scheduled", () => {
    expect(initialState().reminders.quran).toBe(true);
    expect(sanitize({ v: 1, reminders: { quran: false } }).reminders.quran).toBe(false);
    expect(read("src/screens/SettingsScreen.js")).toMatch(/RAMADAN, QURAN, WEEKLY, NUDGE\]/);
    const n = read("src/notifications.js");
    expect(n).toContain("if (state.reminders.quran)");
    expect(n).toContain('invite("quran"');
    expect(read("src/prayer.js")).toContain('invite("prayer"');
  });
});

describe("Quran tab", () => {
  it("opens on the full Quran, with the paras first", () => {
    const s = read("src/screens/QuranScreen.js");
    expect(s).toContain('useState("full")');
    expect(s).toContain('useState("juz")');
    expect(s.indexOf('["full", t("Full Quran")]')).toBeLessThan(s.indexOf('["selected", t("Selected surahs")]'));
    expect(s.indexOf('["juz", t("Para")]')).toBeLessThan(s.indexOf('["surah", t("Surah")]'));
  });

  it("every para has its English and Arabic name", () => {
    expect(JUZ).toHaveLength(30);
    JUZ.forEach((j) => {
      expect(j.name.length).toBeGreaterThan(1);
      expect(j.arabic).toMatch(/[؀-ۿ]/);
    });
    expect(JUZ[29].name).toBe("Amma Yatasa'alun");
  });

  it("recently read shows the weekday and full date", () => {
    const now = at(13, 20);
    expect(whenRead(at(13, 9, 40).getTime(), now)).toBe("Today · Sunday, 13 December 2026 · 9:40 AM");
    expect(whenRead(at(12, 21).getTime(), now)).toBe("Yesterday · Saturday, 12 December 2026 · 9:00 PM");
    expect(whenRead(at(8, 7, 5).getTime(), now)).toBe("Tuesday, 8 December 2026 · 7:05 AM");
  });
});

describe("full Quran turns like the surah reader", () => {
  it("uses the paper curl, not a sliding list", () => {
    const s = read("src/screens/MushafScreen.js");
    expect(s).toContain("<CurlPage");
    expect(s).toContain("usePageTurn(");
    expect(s).not.toContain("<FlatList");
    expect(read("src/screens/ReaderScreen.js")).toContain("usePageTurn(");
  });

  it("keeps only the pages around the current one", () => {
    expect(pageWindow(0, 849)).toEqual([0, 1, 2]);
    expect(pageWindow(400, 849)).toEqual([399, 400, 401, 402]);
    expect(pageWindow(848, 849)).toEqual([847, 848]);
  });
});

describe("Home, Duas, Mothers and Tasbeeh", () => {
  it("Home has the Tasbeeh tile on every kind of day, and no adhkar tile", () => {
    const s = read("src/screens/HomeScreen.js");
    expect((s.match(/\{tasbeehTile\}/g) || []).length).toBe(3);
    expect(s).not.toContain("c={tl.adhkar}");
    const normal = s.slice(s.lastIndexOf("{surahTile}"));
    expect(normal.indexOf("{tasbeehTile}")).toBeLessThan(normal.indexOf("{namazTile}"));
  });

  it("Duas and Mothers tiles each have their own picture", () => {
    const d = read("src/screens/DuasScreen.js");
    ["morning", "evening", "sleep", "wudu", "names", "kids", "family", "relief", "namaz", "ramadan", "zakat"].forEach((a) => expect(d).toContain(`photo: "${a}"`));
    expect(d).toContain("<PhotoTileArt photo={tilePhoto(s.photo, night)}");
    expect(d).toContain("<ArtTile");
    const m = read("src/screens/MothersScreen.js");
    expect(m).toContain("tilePhoto(`m_${k}`, motherNight)");
    expect(m).toContain("<ArtTile");
  });

  it("the tasbeeh button is a pearl with a ripple on every tap, and a round ends with its virtue", () => {
    const s = read("src/screens/TasbeehScreen.js");
    expect(s).toContain("<GemButton ");
    expect(s).toContain("addRipple(");
    expect(s).toContain("<Ripple ");
    expect(s).toContain("(Bukhari 3705)");
  });
});

import { tap as tapCount, tasbeehWeek, cleanTasbeehDays } from "../src/state/logic";

describe("round 8: no tap turns, tasbeeh week of light", () => {
  it("a tap never turns a page; only a swipe does", () => {
    const s = read("src/components/usePageTurn.js");
    expect(s).not.toMatch(/runOnJS\(goTo\)/);
    expect(s).not.toContain("pageW * 0.33");
    ["src/screens/MushafScreen.js", "src/screens/ReaderScreen.js"].forEach((p) => expect(read(p)).not.toContain("tap left"));
  });

  it("every tap is counted for the day, and a finished round too", () => {
    let s = { ...initialState("2026-12-13"), tasbeeh: { ...initialState().tasbeeh, mode: "fatima", phase: 0, count: 0 } };
    for (let i = 0; i < 100; i++) s = tapCount(s, "2026-12-13").state;
    expect(s.tasbeehDays["2026-12-13"]).toEqual({ n: 100, r: 1 });
    s = tapCount(s, "2026-12-14").state;
    expect(s.tasbeehDays["2026-12-14"]).toEqual({ n: 1, r: 0 });
  });

  it("the week runs oldest to today, and only six weeks are kept", () => {
    const days = {};
    for (let d = 1; d <= 30; d++) days[`2026-10-${String(d).padStart(2, "0")}`] = { n: d, r: 0 };
    for (let d = 1; d <= 20; d++) days[`2026-12-${String(d).padStart(2, "0")}`] = { n: d, r: d % 2 };
    const clean = cleanTasbeehDays(days);
    expect(Object.keys(clean)).toHaveLength(42);
    expect(clean["2026-10-08"]).toBeUndefined();
    expect(clean["2026-12-01"]).toBeDefined();
    const w = tasbeehWeek({ tasbeehDays: clean }, "2026-12-20");
    expect(w.map((d) => d.date)).toEqual(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(w[6]).toEqual({ date: "2026-12-20", n: 20, r: 0, isToday: true });
    expect(cleanTasbeehDays({ bad: { n: 3 }, "2026-12-01": { n: -4, r: "x" } })).toEqual({ "2026-12-01": { n: 0, r: 0 } });
    expect(sanitize({ v: 1, tasbeehDays: { "2026-12-02": { n: 5, r: 1 } } }).tasbeehDays).toEqual({ "2026-12-02": { n: 5, r: 1 } });
  });

  it("the tasbeeh screen has the turning rosette, rising light and the week of light", () => {
    const s = read("src/screens/TasbeehScreen.js");
    ["<TasbeehSky ", "<BeadMala ", "useReducedMotion"].forEach((k) => expect(s).toContain(k));
  });
});

import { quranProgress } from "../src/quranWords";

describe("round 9: Quran progress and recently read", () => {
  it("progress follows your place, para by para", () => {
    expect(quranProgress(0).percent).toBe(0);
    const mid = quranProgress(114); // first page of Para 5
    expect(mid.juz).toBe(5);
    expect(mid.paras.slice(0, 4)).toEqual([1, 1, 1, 1]);
    expect(mid.paras[4]).toBeGreaterThan(0);
    expect(mid.paras[4]).toBeLessThan(0.1);
    expect(mid.paras.slice(5).every((f) => f === 0)).toBe(true);
    expect(mid.percent).toBeGreaterThan(12);
    expect(mid.percent).toBeLessThan(15);
    expect(quranProgress(848).percent).toBe(100);
    expect(quranProgress(848).paras.every((f) => f === 1)).toBe(true);
  });

  it("recently read puts the para on top and the surah under it, and the word khatam is gone", () => {
    const s = read("src/components/QuranContinue.js");
    expect(s).toMatch(/hTitle[^\n]*t\("Para \{n\}"[^\n]*JUZ\[/);
    expect(s).not.toContain("Khatam progress");
    expect(s).not.toContain('t("{n} khatam"');
    expect(s).toContain('t("Quran progress")');
  });
});

describe("round 9b", () => {
  it("the first pages already move the percent", () => {
    expect(quranProgress(6).percent).toBeGreaterThan(0);
    expect(quranProgress(6).percent).toBeLessThan(1);
  });
});

describe("round 10: the Quran page never sits under the bars", () => {
  it("measures the top bar and bottom panel and fits the page between them", () => {
    const s = read("src/screens/MushafScreen.js");
    expect(s).toContain('onLayout={measure("top")}');
    expect(s).toContain('onLayout={measure("bot")}');
    expect(s).toMatch(/const availH = sh - topH - botH - 16;/);
    expect(s).toMatch(/paddingTop: topH \+ 4, paddingBottom: botH \+ 4/);
    expect(s).not.toContain("insets.bottom + 92");
  });
});
