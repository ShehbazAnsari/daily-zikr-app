import { prayerDay, prayerStatus } from "../src/prayer";
import { CITIES, nearestCity, regionDefaults } from "../src/data/cities";

const mumbai = { lat: 19.08, lon: 72.88, method: "Karachi", asr: "Hanafi" };

describe("prayer times", () => {
  it("gives sensible times for Mumbai in December", () => {
    // 10:00 local time on the phone running the test does not matter: we check order and spacing.
    const s = prayerStatus(mumbai, new Date(2026, 11, 6, 10, 0));
    const t = s.today.map((p) => p.time.getTime());
    expect([...t].sort((a, b) => a - b)).toEqual(t);
    const gap = (a, b) => (t[b] - t[a]) / 3600000;
    expect(gap(0, 1)).toBeGreaterThan(1); // Fajr to sunrise
    expect(gap(0, 1)).toBeLessThan(1.6);
    expect(gap(2, 4)).toBeGreaterThan(5); // Dhuhr to Maghrib in winter
  });

  it("points to tomorrow's Fajr after Isha", () => {
    const s = prayerStatus(mumbai, new Date(2026, 11, 6, 23, 30));
    expect(s.next.key).toBe("fajr");
    expect(s.next.time.getDate()).toBe(7);
  });

  it("has no times before a location is set", () => {
    expect(prayerStatus({ lat: null, lon: null, method: "Karachi", asr: "Hanafi" })).toBeNull();
  });


  it("works in every listed city, summer and winter", () => {
    for (const c of CITIES) {
      const d = regionDefaults(c.country);
      for (const date of [new Date(2026, 5, 21, 12), new Date(2026, 11, 21, 12)]) {
        const day = prayerDay({ lat: c.lat, lon: c.lon, method: d.method, asr: d.asr }, date);
        expect(day).not.toBeNull();
        const t = day.map((p) => p.time.getTime());
        expect(t.every(Number.isFinite)).toBe(true);
        expect([...t].sort((a, b) => a - b)).toEqual(t);
        expect((t[5] - t[0]) / 3600000).toBeLessThan(24);
      }
    }
  });

  it("gives Fajr and Isha far north in midsummer (Oslo, Reykjavik, Tromso)", () => {
    for (const [lat, lon] of [[59.91, 10.75], [64.15, -21.94], [69.65, 18.96]]) {
      const day = prayerDay({ lat, lon, method: "MuslimWorldLeague", asr: "Shafi" }, new Date(2026, 5, 21, 12));
      expect(day).not.toBeNull();
      expect(day.every((p) => Number.isFinite(p.time.getTime()))).toBe(true);
    }
  });
});

describe("place defaults", () => {
  it("picks the usual method per country", () => {
    expect(regionDefaults("IN")).toEqual({ method: "Karachi", asr: "Hanafi" });
    expect(regionDefaults("SA")).toEqual({ method: "UmmAlQura", asr: "Shafi" });
    expect(regionDefaults("us")).toEqual({ method: "NorthAmerica", asr: "Shafi" });
    expect(regionDefaults("TR").asr).toBe("Shafi"); // as in the official timetable
    expect(regionDefaults("ZZ")).toEqual({ method: "MuslimWorldLeague", asr: "Shafi" });
    expect(regionDefaults(undefined).method).toBe("MuslimWorldLeague");
  });

  it("finds the nearest city only when close", () => {
    expect(nearestCity(19.1, 72.9).name).toBe("Mumbai");
    expect(nearestCity(0, -140)).toBeNull();
  });
});

import { prayerAlerts, PRAYER_DAYS } from "../src/prayer";

describe("prayer notifications", () => {
  it("schedules only chosen prayers, in the future, for one week", () => {
    const p = { lat: 19.08, lon: 72.88, place: "Mumbai", method: "Karachi", asr: "Hanafi", notify: [true, false, true, true, true] };
    const from = new Date(2026, 11, 6, 9, 0);
    const a = prayerAlerts({ prayer: p }, from);
    expect(a.length).toBeGreaterThanOrEqual(4 * PRAYER_DAYS - 4);
    expect(a.length).toBeLessThanOrEqual(4 * PRAYER_DAYS);
    expect(a.every((x) => x.at > from)).toBe(true);
    expect(a.some((x) => x.title.startsWith("Dhuhr"))).toBe(false);
    expect(prayerAlerts({ prayer: { ...p, lat: null } }, from)).toEqual([]);
    expect(prayerAlerts({ prayer: { ...p, notify: [false, false, false, false, false] } }, from)).toEqual([]);
  });
});

import { widgetProps } from "../src/widgetProps";
import { initialState } from "../src/state/logic";

describe("home screen widget", () => {
  it("shows the next prayer when a place is set, a greeting otherwise", () => {
    const s = initialState("2026-12-06");
    expect(widgetProps(s).title).toBe("Assalamu alaikum");
    const p = widgetProps({ ...s, prayer: { ...s.prayer, lat: 19.08, lon: 72.88 } }, new Date(2026, 11, 6, 9));
    expect(p.over).toBe("NEXT PRAYER");
    expect(p.title).toBe("Dhuhr");
    expect(p.on).toBe(1);
    expect(p.time).toMatch(/^\d{1,2}:\d{2}$/);
    expect(p.ampm).toBe("PM");
    expect([p.n0, p.n1, p.n2, p.n3, p.n4]).toEqual(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]);
  });
  it("after Isha the next is tomorrow's Fajr, with no highlight in today's row", () => {
    const s = initialState("2026-12-06");
    const p = widgetProps({ ...s, prayer: { ...s.prayer, lat: 19.08, lon: 72.88 } }, new Date(2026, 11, 6, 23));
    expect(p.title).toBe("Fajr");
    expect(p.on).toBe(-1);
  });
  it("only plain strings and numbers, so the widget can read them", () => {
    const s = initialState("2026-12-06");
    for (const st of [s, { ...s, prayer: { ...s.prayer, lat: 19.08, lon: 72.88 } }]) {
      for (const v of Object.values(widgetProps(st, new Date(2026, 11, 6, 9)))) expect(["string", "number"]).toContain(typeof v);
    }
  });
});

import { widgetTimeline } from "../src/widgetProps";
describe("widget timeline (iOS)", () => {
  const s = initialState("2026-12-06");
  const m = { ...s, prayer: { ...s.prayer, lat: 19.08, lon: 72.88 } };
  it("moves on just after each prayer and at midnight, in order", () => {
    const from = new Date(2026, 11, 6, 9);
    const tl = widgetTimeline(m, from);
    expect(tl[0].date).toEqual(from);
    for (let i = 1; i < tl.length; i++) expect(tl[i].date > tl[i - 1].date).toBe(true);
    // Dhuhr, Asr, Maghrib, Isha today, five tomorrow, two midnights, plus now, and the turns to night, day and night
    expect(tl.length).toBe(15);
    expect(tl.filter((e) => e.date.getHours() === 19 && e.date.getMinutes() === 0).map((e) => e.props.night)).toEqual([1, 1]);
    const afterDhuhr = tl[1];
    expect(afterDhuhr.props.title).toBe("Asr");
    const midnight = tl.find((e) => e.date.getHours() === 0);
    expect(midnight.date.getDate()).toBe(7);
  });
  it("without a city it still turns over at midnight", () => {
    const tl = widgetTimeline(s, new Date(2026, 11, 6, 9));
    expect(tl.length).toBe(6);
    expect(tl[1].props.has).toBe(0);
  });
});
