// Prayer times, the Hijri date and the Qibla for the whole world.
import { fmtAt, placeTime, prayerAlerts, prayerDay, prayerStatus } from "../src/prayer";
import { CITIES, countryOf, regionDefaults, whereIs } from "../src/data/cities";
import { moonShiftFor, setMoonCountry, toHijri } from "../src/hijri";
import { initialState, setPrayerPlace } from "../src/state/logic";
import { qiblaBearing } from "../src/qibla";

const city = (name) => {
  const c = CITIES.find((x) => x.name === name);
  return { lat: c.lat, lon: c.lon, country: c.country, tz: c.tz, ...regionDefaults(c.country, c.area) };
};
const row = (p, date) => prayerDay(p, date).map((x) => {
  const d = placeTime(p, x.time);
  return d.getHours() * 60 + d.getMinutes();
});
const mins = (s) => s.split(" ").map((x) => Number(x.split(":")[0]) * 60 + Number(x.split(":")[1]));
const near = (got, want, by) => want.forEach((w, i) => expect(Math.abs(got[i] - w)).toBeLessThanOrEqual(by));

afterEach(() => setMoonCountry(""));

describe("times against printed timetables", () => {
  // Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha as published for the city.
  it.each([
    ["Kuala Lumpur", [2024, 0, 1], "6:06 7:17 13:19 16:42 19:16 20:31", 2], // Mufti's office, KL
    ["Kuala Lumpur", [2024, 1, 1], "6:18 7:26 13:29 16:51 19:28 20:40", 2],
    ["Ankara", [2026, 11, 22], "6:28 7:59 12:51 15:12 17:33 18:58", 2], // Diyanet
    ["Trabzon", [2026, 11, 22], "6:03 7:35 12:24 14:42 17:02 18:29", 2],
    ["Mumbai", [2026, 11, 2], "5:38 6:56 12:28 16:24 18:00 19:17", 2],
  ])("%s", (name, d, want, by) => near(row(city(name), new Date(...d, 12)), mins(want), by));

  it("Jakarta (Kemenag)", () => {
    const [fajr, , dhuhr, asr, maghrib, isha] = row(city("Jakarta"), new Date(2026, 11, 14, 12));
    near([fajr, dhuhr, asr, maghrib, isha], mins("4:10 11:51 15:17 18:05 19:20"), 2);
  });

  it("Isha in Saudi Arabia is 90 minutes after Maghrib, 120 in Ramadan", () => {
    setMoonCountry("SA");
    const gap = (d) => { const r = row(city("Makkah"), d); return r[5] - r[4]; };
    expect(gap(new Date(2026, 11, 23, 12))).toBe(90);
    expect(gap(new Date(2027, 1, 20, 12))).toBe(120);
  });
});

describe("the place's own clock", () => {
  it("every city knows its country's clock, and the times fall in the right part of its day", () => {
    for (const c of CITIES) {
      expect(() => new Intl.DateTimeFormat("en", { timeZone: c.tz })).not.toThrow();
      const r = row(city(c.name), new Date(2026, 2, 21, 12));
      expect([c.name, r[2] >= 11 * 60 + 15 && r[2] <= 14 * 60 + 45]).toEqual([c.name, true]); // Dhuhr about midday
    }
    expect(new Set(CITIES.map((c) => c.name)).size).toBe(CITIES.length);
  });
  it("uses the date there: the next prayer in Los Angeles is a few hours away at most", () => {
    const p = city("Los Angeles");
    for (let h = 0; h < 24; h++) {
      const now = new Date(Date.UTC(2026, 11, 22, h, 5));
      const s = prayerStatus(p, now);
      expect(s.minutesLeft).toBeLessThan(12 * 60);
      expect(placeTime(p, s.today[2].time).getDate()).toBe(placeTime(p, now).getDate());
    }
    expect(fmtAt(prayerStatus(p, new Date(Date.UTC(2026, 11, 22, 20, 5))).today[2].time, p)).toMatch(/^11:5\d AM$/);
  });
  it("alerts are at the true moment, none missed on the first day", () => {
    const p = { ...city("Los Angeles"), notify: [true, true, true, true, true] };
    const from = new Date(Date.UTC(2026, 11, 22, 19, 0)); // 11 AM there
    const a = prayerAlerts({ prayer: p }, from);
    expect(a[0].key).toBe("dhuhr");
    expect(a[0].at - from).toBeLessThan(2 * 3600000);
  });
  it("no city chosen from the list: the phone's clock", () => {
    const d = new Date();
    expect(placeTime({ tz: "" }, d)).toBe(d);
    expect(placeTime({ tz: "Not/AZone" }, d)).toBe(d);
  });
});

describe("Asr by country", () => {
  it.each(["Mumbai", "Karachi", "Dhaka", "Kabul", "Kathmandu", "Tashkent"])("%s: later", (n) => expect(city(n).asr).toBe("Hanafi"));
  it.each(["Kozhikode", "Colombo", "Male", "Jakarta", "Kuala Lumpur", "Makkah", "Dubai", "Istanbul", "Cairo", "London", "New York"])("%s: earlier", (n) => expect(city(n).asr).toBe("Shafi"));
  it("the choice is there for anyone who follows the other time", () => {
    const src = require("fs").readFileSync(require("path").join(__dirname, "../src/screens/PrayerScreen.js"), "utf8");
    expect(src).toContain('t("Hanafi (later)")');
    expect(src).toContain('t("Shafi, Maliki, Hanbali")');
  });
});

describe("which country a spot is in", () => {
  it("a close city first, then the phone's clock, then the nearest city", () => {
    expect(whereIs(19.1, 72.9, "GB").country).toBe("IN");
    expect(whereIs(11.2, 75.8, "IN")).toMatchObject({ country: "IN", area: "KL" });
    expect(whereIs(0.5, 101.4, "ID").country).toBe("ID"); // Pekanbaru, nearer to Malaysia's cities
    expect(whereIs(24, 81, "").country).toBe("IN");
    expect(whereIs(-30, -100, "").country).toBe("");
  });
  it("is saved with the place, and an older saved place still finds its own", () => {
    const s = setPrayerPlace(initialState("2026-12-23"), 51.51, -0.13, "London", regionDefaults("GB"), { country: "GB", tz: "Europe/London" });
    expect(s.prayer).toMatchObject({ country: "GB", tz: "Europe/London", method: "MoonsightingCommittee", asr: "Shafi" });
    expect(countryOf({ lat: 25.2, lon: 55.27, country: "" })).toBe("AE");
  });
});

describe("the Hijri date follows each country's moon", () => {
  const on = (country, y, m, d) => { setMoonCountry(country); const h = toHijri(new Date(y, m - 1, d, 12)); return [h.day, h.month, h.year]; };
  it.each([
    ["IN", 2026, 2, 19, [1, 9, 1447]], ["PK", 2026, 2, 19, [1, 9, 1447]], ["BD", 2026, 2, 19, [1, 9, 1447]], ["ID", 2026, 2, 19, [1, 9, 1447]], ["OM", 2026, 2, 19, [1, 9, 1447]],
    ["SA", 2026, 2, 18, [1, 9, 1447]], ["AE", 2026, 2, 18, [1, 9, 1447]],
    ["IN", 2026, 3, 21, [1, 10, 1447]], ["PK", 2026, 3, 21, [1, 10, 1447]], ["MY", 2026, 3, 21, [1, 10, 1447]], ["SA", 2026, 3, 20, [1, 10, 1447]], ["TR", 2026, 3, 20, [1, 10, 1447]],
    ["IN", 2026, 12, 11, [1, 7, 1448]], ["PK", 2026, 12, 11, [1, 7, 1448]], ["BD", 2026, 12, 11, [1, 7, 1448]], ["AE", 2026, 12, 10, [1, 7, 1448]], ["QA", 2026, 12, 10, [1, 7, 1448]],
  ])("%s %i-%i-%i", (c, y, m, d, want) => expect(on(c, y, m, d)).toEqual(want));
  it("matches the phone's own Umm al-Qura calendar every day for years", () => {
    const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" });
    for (let i = 0; i < 4000; i++) {
      const d = new Date(2025, 0, 1 + i, 12);
      const v = {};
      for (const p of f.formatToParts(d)) v[p.type] = parseInt(p.value, 10);
      const h = toHijri(d);
      expect([h.day, h.month, h.year]).toEqual([v.day, v.month, v.year]);
    }
  });
  it("days always follow one another, before, inside and after the table", () => {
    for (const y of [2010, 2018, 2077]) {
      let last = toHijri(new Date(y, 0, 1, 12));
      for (let i = 1; i < 800; i++) {
        const h = toHijri(new Date(y, 0, 1 + i, 12));
        expect(h.day === last.day + 1 || h.day === 1 || Math.abs(h.day - last.day) <= 2).toBe(true);
        last = h;
      }
    }
    expect(moonShiftFor("XX")).toBe(0);
  });
});

describe("Qibla around the world", () => {
  // Known bearings, whole degrees from true north.
  it.each([["Mumbai", 280], ["London", 119], ["New York", 58], ["Jakarta", 295], ["Istanbul", 152], ["Karachi", 268], ["Sydney", 277], ["Cape Town", 23]])("%s %i°", (n, want) => {
    const c = city(n);
    expect(Math.abs(qiblaBearing(c.lat, c.lon) - want)).toBeLessThanOrEqual(1);
  });
});
