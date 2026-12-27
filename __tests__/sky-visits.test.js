import fs from "fs";
import { FLOCK, birdWait, isMorning, nextFlock, nextStar, SKY, starWait, wingAt } from "../src/skyVisits";

const many = (f, n = 500) => Array.from({ length: n }, () => f());
describe("what passes across the tasbeeh sky", () => {
  it("a shooting star comes soon at first, then only now and then", () => {
    many(() => starWait(true)).forEach((s) => { expect(s).toBeGreaterThanOrEqual(2.5); expect(s).toBeLessThanOrEqual(5); });
    many(() => starWait(false)).forEach((s) => { expect(s).toBeGreaterThanOrEqual(14); expect(s).toBeLessThanOrEqual(32); });
  });
  it("it starts in the sky, falls, and stays above the beads", () => {
    many(nextStar).forEach((s) => {
      const down = (s.far * 390 * Math.sin((s.angle * Math.PI) / 180)) / 844;
      expect(s.y + down).toBeLessThan(SKY[1]);
      expect(s.y).toBeGreaterThan(SKY[0]);
      expect(s.dir === 1 ? s.x < 0.5 : s.x > 0.5).toBe(true);
      expect(s.tail).toBeLessThanOrEqual(0.5);
    });
  });
  it("birds: more of them, and oftener, in the morning", () => {
    expect([4, 5, 10, 11, 17].map(isMorning)).toEqual([false, true, true, false, false]);
    expect(Math.max(...many(() => birdWait(false, 8)))).toBeLessThan(Math.min(...many(() => birdWait(false, 15))));
    const n = (h) => many(() => nextFlock(h).n);
    expect(Math.min(...n(8))).toBe(3);
    expect(Math.max(...n(8))).toBe(FLOCK);
    expect([Math.min(...n(15)), Math.max(...n(15))]).toEqual([2, 4]);
  });
  it("the flock stays in the sky, and as many birds fly as were counted", () => {
    many(() => nextFlock(8)).forEach((k) => {
      expect(k.birds).toHaveLength(FLOCK);
      expect(k.birds.filter((b) => b.on)).toHaveLength(k.n);
      expect(Math.min(k.y, k.y + k.rise)).toBeGreaterThan(SKY[0]);
      expect(Math.max(k.y, k.y + k.rise)).toBeLessThan(SKY[1]);
    });
  });
  it("wings go up and down, and rest while gliding", () => {
    const b = { beat: 2.5, from: 0.2 };
    const w = Array.from({ length: 4000 }, (_, i) => wingAt(i / 100, b));
    expect(Math.max(...w)).toBeGreaterThan(0.95);
    expect(Math.min(...w)).toBeLessThan(-0.95);
    expect(w.filter((x) => Math.abs(x - 0.28) < 0.01).length).toBeGreaterThan(300);
  });
  it("never redraws the screen, stops away from the tab, and honours less motion", () => {
    const s = fs.readFileSync("src/components/SkyVisitors.js", "utf8");
    expect(s).not.toContain("useState");
    expect(s.match(/if \(!seen\) return undefined/g)).toHaveLength(2);
    expect(fs.readFileSync("src/components/TasbeehSky.js", "utf8")).toContain("{still || scene.indoor || (weather && !openSky(weather.sky)) ? null : (scene.photo ? scene.night");
  });
});

describe("the open sky over a real scene", () => {
  const { GLIDERS, SPARKLES, gliderAt, SKY: S } = require("../src/skyVisits");
  it("the two far birds stay in the open sky, all day long", () => {
    GLIDERS.forEach((g) => { for (let t = 0; t < 3600; t += 7) { const p = gliderAt(t, g); expect(p.y).toBeGreaterThan(S[0]); expect(p.y).toBeLessThan(S[1]); expect(p.x).toBeGreaterThan(0.3); expect(p.x).toBeLessThan(1); } });
  });
  it("the stars too, between the bars at the top and the beads", () => {
    SPARKLES.forEach(([x, y]) => { expect(x > 0 && x < 1).toBe(true); expect(y).toBeGreaterThan(S[0]); expect(y).toBeLessThan(0.36); });
  });
});
