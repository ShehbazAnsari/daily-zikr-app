import fs from "fs";
import { easeHeading, headingOf, isFacing, KAABA, letters, norm, qiblaBearing, qiblaKm, sunAt, sunUseful, turnTo, unwrap, windOf, WINDS, isWeak, qiblaFrom } from "../src/qibla";
import { declination } from "../src/data/declination";
import { CITIES } from "../src/data/cities";

const near = (a, b, by) => expect(Math.abs(turnTo(a, b))).toBeLessThan(by);

describe("Qibla direction", () => {
  test("known cities", () => {
    [["Mumbai", 19.076, 72.8777, 280.1], ["London", 51.5074, -0.1278, 118.99], ["New York", 40.7128, -74.006, 58.48], ["Jakarta", -6.2088, 106.8456, 295.15], ["Cape Town", -33.9249, 18.4241, 23.35], ["Sydney", -33.8688, 151.2093, 277.5]]
      .forEach(([, lat, lon, deg]) => near(qiblaBearing(lat, lon), deg, 0.15));
    expect(Math.abs(qiblaKm(19.076, 72.8777) - 3452)).toBeLessThan(15);
    expect(qiblaKm(KAABA.lat, KAABA.lon)).toBe(0);
  });
  test("agrees with the adhan library for every listed city", () => {
    const { Coordinates, Qibla } = require("adhan");
    CITIES.filter((c) => qiblaKm(c.lat, c.lon) > 100).forEach((c) => near(qiblaBearing(c.lat, c.lon), Qibla(new Coordinates(c.lat, c.lon)), 0.05));
  });
  test("directions have names", () => {
    expect([0, 44, 91, 280, 338, 359].map(windOf)).toEqual(["North", "North-east", "East", "West", "North", "North"]);
    const src = fs.readFileSync("src/i18n/keys.js", "utf8");
    WINDS.forEach((w) => expect(src).toContain(`"${w}"`));
  });
});

describe("sun check", () => {
  test("stands over the Kaaba at the two yearly moments, so it points to the Qibla everywhere", () => {
    [Date.UTC(2026, 4, 28, 9, 18), Date.UTC(2026, 6, 16, 9, 27)].forEach((ms) => {
      expect(sunAt(KAABA.lat, KAABA.lon, new Date(ms)).alt).toBeGreaterThan(89);
      [[19.076, 72.88], [51.5, -0.13], [-33.92, 18.42]].forEach(([lat, lon]) => near(sunAt(lat, lon, new Date(ms)).az, qiblaBearing(lat, lon), 1.5));
    });
  });
  test("useless at night and overhead", () => {
    expect(sunUseful(sunAt(19.076, 72.88, new Date(Date.UTC(2026, 11, 22, 17))))).toBe(false);
    expect(sunUseful(sunAt(19.076, 72.88, new Date(Date.UTC(2026, 11, 22, 10))))).toBe(true);
    expect(sunUseful({ alt: 80 })).toBe(false);
  });
});

describe("compass sums", () => {
  test("true north first, magnetic north with the place's correction, else nothing", () => {
    expect(headingOf({ trueHeading: 90, magHeading: 80 }, 20)).toBe(90);
    expect(headingOf({ trueHeading: -1, magHeading: 350 }, 20)).toBe(10);
    expect(headingOf({ trueHeading: -1, magHeading: -1 })).toBeNull();
    expect(headingOf(null)).toBeNull();
  });
  test("declination table", () => {
    [[19.08, 72.88, 0], [51.5, -0.13, 1.2], [40.7, -74, -12.5], [-33.9, 18.4, -26.8], [34.05, -118.2, 11.3], [-36.8, 174.8, 20.3]].forEach(([a, b, d]) => expect(Math.abs(declination(a, b) - d)).toBeLessThan(2));
    [[90, 180], [-90, -180], [0, 179.9]].forEach(([a, b]) => expect(Number.isFinite(declination(a, b))).toBe(true));
  });
  test("turns the short way", () => {
    expect(turnTo(350, 10)).toBe(20);
    expect(turnTo(10, 350)).toBe(-20);
    expect(unwrap(-359, norm(-1))).toBe(-361);
  });
  test("the needle always arrives, across north too, and steadies a trembling hand", () => {
    let h = 350;
    for (let i = 0; i < 40; i++) h = easeHeading(h, 12);
    expect(h).toBe(12);
    let lo = 100, hi = 100, cur = 100;
    for (let i = 0; i < 60; i++) { cur = easeHeading(cur, 100 + (i % 2 ? 5 : -5)); lo = Math.min(lo, cur); hi = Math.max(hi, cur); }
    expect(hi - lo).toBeLessThan(4);
  });
  test("facing does not flicker at the edge", () => {
    expect(isFacing(2.5, false)).toBe(false);
    expect(isFacing(1.9, false)).toBe(true);
    expect(isFacing(-3.5, true)).toBe(true);
    expect(isFacing(4.5, true)).toBe(false);
  });
  test("an iPhone's middling compass is called weak, and the phone's own spot counts when far from the city", () => {
    expect([isWeak(3, true), isWeak(2, true), isWeak(2, false), isWeak(1, false)]).toEqual([false, true, false, true]);
    const mumbai = { lat: 19.076, lon: 72.8777, place: "Mumbai" };
    expect(qiblaFrom(mumbai, { lat: 19.2, lon: 72.95 })).toMatchObject({ place: "Mumbai", own: false });
    expect(qiblaFrom(mumbai, { lat: 28.61, lon: 77.21 })).toEqual({ lat: 28.61, lon: 77.21, own: true });
    expect(qiblaFrom(mumbai, null)).toMatchObject({ lat: 19.076, own: false });
  });
  test("letters make room for the Kaaba and the sun, but north stays", () => {
    expect(letters(280).map((l) => l[1])).toEqual(["N", "E", "S"]);
    expect(letters(5, 90).map((l) => l[1])).toEqual(["N", "S", "W"]);
  });
});

describe("the page", () => {
  const src = fs.readFileSync("src/screens/QiblaScreen.js", "utf8");
  test("asks for the permission itself, stops the sensor on leaving, and works without a compass", () => {
    expect(src).toContain("requestForegroundPermissionsAsync");
    expect(src).toContain("sub.current?.remove()");
    expect(src).toContain('"hand"');
    expect(src).toContain("Linking.openSettings");
  });
  test("opens from the prayer page; permission text and privacy page say so", () => {
    expect(fs.readFileSync("src/screens/PrayerScreen.js", "utf8")).toContain('navigate("Qibla")');
    expect(fs.readFileSync("navigation/AppNavigator.js", "utf8")).toContain('name="Qibla"');
    expect(fs.readFileSync("app.json", "utf8")).toMatch(/locationWhenInUsePermission[^\n]*Qibla/);
    expect(fs.readFileSync("PRIVACY.md", "utf8")).toContain("Qibla");
  });
});
