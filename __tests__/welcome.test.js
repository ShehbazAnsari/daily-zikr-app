// The native splash and the app's own welcome screen must match exactly,
// so the launch reads as one smooth screen.
const path = require("path");
const fs = require("fs");
import { WELCOME, welcomeDone } from "../src/welcome";
const app = require("../app.json").expo;
const splash = app.plugins.find((p) => Array.isArray(p) && p[0] === "expo-splash-screen")[1];

describe("welcome screen", () => {
  test("native splash uses the welcome's plum, light and dark", () => {
    expect(splash.backgroundColor).toBe(WELCOME.bg);
    expect(splash.dark.backgroundColor).toBe(WELCOME.bg);
  });

  test("native splash draws the medallion at the welcome's size, from the same file", () => {
    expect(splash.imageWidth).toBe(WELCOME.markWidth);
    expect(splash.dark.image).toBe(splash.image);
    const src = fs.readFileSync(path.join(__dirname, "../src/components/Welcome.js"), "utf8");
    expect(src).toContain(`require("../../${splash.image.replace("./", "")}")`);
  });

  test("splash image is square, so it sits in the Android 12 circle", () => {
    const b = fs.readFileSync(path.join(__dirname, "..", splash.image));
    expect(b.readUInt32BE(16)).toBe(b.readUInt32BE(20));
  });

  test("stays until ready, and at least the minimum time", () => {
    expect(welcomeDone({ ready: false, elapsed: 5000 })).toBe(false);
    expect(welcomeDone({ ready: true, elapsed: 0 })).toBe(false);
    expect(welcomeDone({ ready: true, elapsed: WELCOME.minMs })).toBe(true);
  });

  test("fades are short enough to feel smooth, not slow", () => {
    expect(WELCOME.nativeFadeMs).toBeLessThanOrEqual(500);
    expect(WELCOME.outMs).toBeLessThanOrEqual(600);
    expect(WELCOME.minMs).toBeLessThanOrEqual(2000);
  });

  test("App hides the native splash once the welcome's medallion is shown", () => {
    const src = fs.readFileSync(path.join(__dirname, "../App.js"), "utf8");
    expect(src).toMatch(/onMarkShown=\{hide\}/);
    expect(src).toMatch(/setOptions\(\{ duration: WELCOME.nativeFadeMs, fade: true \}\)/);
  });
});
