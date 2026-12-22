// The native splash and the app's own welcome screen must match exactly,
// so the launch reads as one smooth screen.
const path = require("path");
const fs = require("fs");
import { WELCOME, welcomeDone } from "../src/welcome";
const app = require("../app.json").expo;
const splash = app.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen")[1];

describe("welcome screen", () => {
  test("native splash is cream by day and emerald at night, like the start loader", () => {
    expect(splash.backgroundColor).toBe(WELCOME.day.bg);
    expect(splash.backgroundColor).toBe("#FFF2D5");
    expect(splash.dark.backgroundColor).toBe(WELCOME.night.bg);
  });

  test("start loader picks its colours from the phone's light or dark setting", () => {
    const { welcomeColors } = require("../src/welcome");
    expect(welcomeColors("light")).toBe(WELCOME.day);
    expect(welcomeColors(null)).toBe(WELCOME.day);
    expect(welcomeColors("dark")).toBe(WELCOME.night);
  });

  test("start loader keeps the turning star and the Zahra line, on the splash colour", () => {
    const src = fs.readFileSync(path.join(__dirname, "../src/components/Welcome.js"), "utf8");
    expect(src).toMatch(/<Spinner size=\{84\}/);
    expect(src).toContain("Your daily companion for Quran, Dhikr and Prayer");
    expect(src).toContain("Quran · Tasbeeh · Dua · Mothers");
    // Drawn as a shape, so the name is there with the loader on the first
    // frame; a font or picture came in up to 0.7 s later.
    expect(src).toContain("WORDMARK.d");
    expect(src).not.toMatch(/require\([^)]*\.png/);
    expect(src).toMatch(/backgroundColor: c.bg/);
    // The flower opens around the loader, within the second the screen stays.
    const ends = [...src.matchAll(/delay: (\d+), ms: (\d+)/g)].map((m) => Number(m[1]) + Number(m[2]));
    expect(ends).toHaveLength(3);
    expect(Math.max(...ends)).toBeLessThanOrEqual(WELCOME.minMs + 50);
    // The line under the name stays on one line.
    expect(src).toMatch(/<FitText style=\{\[styles\.line[^>]*numberOfLines=\{1\}/);
  });

  test("every loader waits one second, not one and a half", () => {
    const { LOADER_MIN_MS } = require("../src/welcome");
    expect(LOADER_MIN_MS).toBe(1000);
    const reader = fs.readFileSync(path.join(__dirname, "../src/screens/ReaderScreen.js"), "utf8");
    expect(reader).toMatch(/setTimeout\(\(\) => setMinShown\(true\), LOADER_MIN_MS\)/);
    expect(reader).not.toMatch(/1500/);
  });

  test("splash images (the flower, day and night) are square, so they sit in the Android 12 circle", () => {
    expect(splash.dark.image).not.toBe(splash.image);
    [splash.image, splash.dark.image].forEach((f) => {
      const b = fs.readFileSync(path.join(__dirname, "..", f));
      expect(b.readUInt32BE(16)).toBe(b.readUInt32BE(20));
    });
    // The circle shows 192 dp; the flower's own picture is 200 dp with a margin.
    expect(splash.imageWidth).toBe(WELCOME.markWidth);
  });

  test("stays until ready, and at least the minimum time", () => {
    expect(welcomeDone({ ready: false, elapsed: 5000 })).toBe(false);
    expect(welcomeDone({ ready: true, elapsed: 0 })).toBe(false);
    expect(welcomeDone({ ready: true, elapsed: WELCOME.minMs })).toBe(true);
  });

  test("fades are short enough to feel smooth, not slow", () => {
    expect(WELCOME.nativeFadeMs).toBeLessThanOrEqual(500);
    expect(WELCOME.outMs).toBeLessThanOrEqual(600);
    expect(WELCOME.minMs).toBe(1000);
  });

  test("App hides the native splash once the welcome's medallion is shown", () => {
    const src = fs.readFileSync(path.join(__dirname, "../App.js"), "utf8");
    expect(src).toMatch(/onMarkShown=\{hide\}/);
    expect(src).toMatch(/setOptions\(\{ duration: WELCOME.nativeFadeMs, fade: true \}\)/);
  });
});

describe("Zahra wordmark", () => {
  test("Home header writes Zahra in Alex Brush", () => {
    const { fonts } = require("../src/theme/fonts");
    expect(fonts.brand).toBe("AlexBrush_400Regular");
    const home = fs.readFileSync(path.join(__dirname, "../src/screens/HomeScreen.js"), "utf8");
    expect(home).toMatch(/title: \{ fontFamily: fonts.brand/);
    const app = fs.readFileSync(path.join(__dirname, "../App.js"), "utf8");
    expect(app).toMatch(/AlexBrush_400Regular,/);
  });
});
