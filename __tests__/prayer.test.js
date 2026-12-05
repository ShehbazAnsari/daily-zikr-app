import { compassName, prayerStatus, qiblaBearing } from "../src/prayer";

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

  it("Qibla from Mumbai is west-north-west", () => {
    const q = qiblaBearing(mumbai);
    expect(q).toBeGreaterThan(275);
    expect(q).toBeLessThan(285);
    expect(compassName(q)).toBe("W");
  });
});
