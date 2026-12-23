import fs from "fs";
import { initialState, setDue, setPrayerPlace } from "../src/state/logic";
import { setLang } from "../src/i18n";
import { LANGS } from "../src/i18n/langs";
import { WIDGET_DAYS, mothersWidget, quranWidget, todayWidget } from "../src/androidWidgets";
import { placeOf } from "../src/widgetOpen";
import { prayerDay, fmtTime } from "../src/prayer";
import { pregnancyInfo, isoDate } from "../src/pregnancy";
import { PATCHES, patchInfo, patchText } from "../plugins/with-zahra-widgets";

jest.mock("react-native", () => ({ Platform: { OS: "android" }, Linking: {} }));
jest.mock("@react-navigation/native", () => ({ createNavigationContainerRef: () => ({ isReady: () => false }), StackActions: {} }));

const now = new Date(2026, 11, 24, 9);
const mumbai = setPrayerPlace(initialState(), 19.08, 72.88, "Mumbai", { method: "Karachi", asr: "Hanafi" }, { country: "IN" });
afterEach(() => setLang("en"));

describe("Android widgets", () => {
  it("prayer times: 45 days ahead, each from its own midnight, the same times as in the app", () => {
    const p = todayWidget(mumbai, now);
    expect(p.days).toHaveLength(WIDGET_DAYS);
    p.days.forEach((d, i) => {
      const day = new Date(2026, 11, 24 + i, 12);
      expect(d.f).toBe(new Date(2026, 11, 24 + i).getTime());
      expect(d.t).toEqual(prayerDay(mumbai.prayer, day).filter((x) => !x.notPrayer).map((x) => fmtTime(x.time).replace(/ (AM|PM)$/, "")));
      expect(d.j).toBe(day.getDay() === 5 ? 1 : 0);
    });
    expect(p.names[1]).toBe("Dhuhr");
    expect(p.friday[1]).toBe("Jumu'ah");
  });
  it("no city: it says so and has no times", () => {
    const p = todayWidget(initialState(), now);
    expect(p.days).toEqual([]);
    expect(p.sub).toMatch(/Set your city/);
  });
  it("is worked out once a day, and again when something about it changes", () => {
    const a = todayWidget(mumbai, now);
    expect(todayWidget({ ...mumbai, freeCount: 9 }, new Date(2026, 11, 24, 15))).toBe(a);
    expect(todayWidget({ ...mumbai, theme: "night" }, now)).not.toBe(a);
    expect(todayWidget(mumbai, new Date(2026, 11, 25, 0, 1)).days[0].f).toBe(new Date(2026, 11, 25).getTime());
  });
  it("Quran: where the reading stands, as on the Quran tab", () => {
    expect(quranWidget(mumbai)).toMatchObject({ surah: "Al-Fatihah", button: "Start reading" });
    expect(quranWidget({ ...mumbai, quran: { ...mumbai.quran, page: 114 } })).toMatchObject({ surah: "An-Nisa", where: "Para 5 · Page 116", button: "Continue" });
  });
  it("Mothers: nothing personal until a due date is set", () => {
    expect(mothersWidget(mumbai).due).toBe("");
    expect(mothersWidget(setDue(mumbai, "2027-04-15")).due).toBe("2027-04-15");
  });
  it("a tap opens only the three places", () => {
    expect(["prayer", "quran", "mothers"].map((x) => placeOf(`zahra://open/${x}`))).toEqual(["prayer", "quran", "mothers"]);
    for (const bad of ["zahra://open/settings", "zahra://open/constructor", "https://open/quran", "zahra://open/quran/../x", null, 5]) expect(placeOf(bad)).toBeNull();
    for (const n of ["Today", "Quran", "Mothers"]) expect(placeOf(`zahra://open/${/target="open:([a-z]+)"/.exec(fs.readFileSync(`src/widgets/${n}Widget.android.js`, "utf8"))[1]}`)).not.toBeNull();
  });
  it("the changes to expo-widgets still find their place, and are made only once", () => {
    const dir = "node_modules/expo-widgets/android/src/main/java/expo/modules/widgets/";
    for (const [name, changes] of PATCHES) {
      const once = patchText(name, fs.readFileSync(dir + name, "utf8"), changes);
      for (const [, to] of changes) expect(once.split(to).length).toBe(2);
      expect(patchText(name, once, changes)).toBe(once);
      expect(() => patchText(name, "something else", changes)).toThrow(/has changed/);
    }
    expect(patchInfo("x", 'a android:updatePeriodMillis="0" b', "pic")).toContain('updatePeriodMillis="1800000"');
  });
  it("uses only what Android widgets can draw", () => {
    const can = ["background", "cornerRadius", "fillMaxSize", "fillMaxWidth", "height", "padding", "paddingAll", "size", "width"];
    for (const n of ["Today", "Quran", "Mothers"]) {
      const s = fs.readFileSync(`src/widgets/${n}Widget.android.js`, "utf8");
      for (const m of /import \{ ([^}]+) \} from "@expo\/ui\/jetpack-compose\/modifiers"/.exec(s)[1].split(", ")) expect(can).toContain(m);
      for (const [, pic] of s.matchAll(/"(zahra_w_\w+)"/g)) expect(fs.existsSync(`plugins/widget-art/drawable-nodpi/${pic}.webp`)).toBe(true);
    }
  });
  it("writes its data out for design/widget_look.js (only when asked)", () => {
    if (!process.env.WIDGET_DUMP) return;
    const out = {};
    for (const [code] of LANGS) {
      setLang(code);
      const s = setDue({ ...mumbai, quran: { ...mumbai.quran, page: 114 } }, "2027-04-15");
      out[code] = { TodayWidget: todayWidget(s, now), QuranWidget: quranWidget(s), MothersWidget: mothersWidget(s), empty: { TodayWidget: todayWidget(initialState(), now), QuranWidget: quranWidget(initialState()), MothersWidget: mothersWidget(initialState()) } };
    }
    out.weeks = Array.from({ length: 300 }, (_, i) => { const d = new Date(2026, 6, 1 + i, 9); const x = pregnancyInfo("2027-04-15", d); return [isoDate(d), x && !x.overdue ? x.week : null, x && !x.overdue ? x.left : null]; });
    fs.writeFileSync(process.env.WIDGET_DUMP, JSON.stringify(out));
  });
});
