jest.mock("../src/next", () => ({ ...jest.requireActual("../src/next"), NEXT_ON: true }));
import fs from "fs";
import { AMOUNT, COME, DOWN, STAGES, birdAt, darkSky, nextStage, openSky, perchWait } from "../src/weather";
import { BIRDS, SITS } from "../src/data/birdFrames";
import { SCENES, sceneById } from "../src/data/beads";
import { sanitize } from "../src/state/logic";

describe("the weather behind the tasbeeh", () => {
  it("rain falls only at the waterfall and snow only in the snow valley", () => {
    for (const s of STAGES) {
      if (s.sky === "rain") expect(s.place).toBe("fall");
      if (s.sky === "snow") expect(s.place).toBe("snow");
      expect(AMOUNT[s.sky]).toBeTruthy();
    }
    expect(new Set(STAGES.map((s) => s.place))).toEqual(new Set(["home", "fall", "snow"]));
  });
  it("the place changes only under cloud, and is still for a while before rain or snow", () => {
    STAGES.forEach((a, i) => {
      const b = STAGES[nextStage(i)];
      if (a.place !== b.place) expect([a.sky, b.sky]).toEqual(["cloud", "cloud"]);
      if (openSky(a.sky) && !openSky(b.sky)) expect(a.secs).toBeGreaterThanOrEqual(3);
    });
    expect(nextStage(STAGES.length - 1)).toBe(0);
    expect(STAGES[0]).toMatchObject({ sky: "clear", place: "home" });
  });
  it("words turn light only under rain clouds; birds and stars stay away from rain and snow", () => {
    expect(["clear", "cloud", "rain", "snow"].filter(darkSky)).toEqual(["rain"]);
    expect(["clear", "cloud", "rain", "snow"].filter(openSky)).toEqual(["clear", "cloud"]);
    for (let i = 0; i < 50; i++) expect(perchWait(true)).toBeLessThanOrEqual(7);
  });
  it("every moment of every bird shows a real cell; it lands on the tassel and leaves the screen", () => {
    for (const b of BIRDS) {
      expect(b.at).toHaveLength(b.n);
      expect(b.rows * 7).toBeGreaterThanOrEqual(b.n + SITS);
      expect(fs.existsSync(`${__dirname}/../assets/weather/bird_${b.id}.webp`)).toBe(true);
      for (const [mode, end] of [[1, COME + DOWN], [2, 16], [3, 2.6]]) {
        for (let t = 0; t <= end; t += 1 / 60) {
          const p = birdAt(mode, t, b);
          expect(Number.isInteger(p.m) && p.m >= 0 && p.m < b.n + SITS).toBe(true);
          for (const v of [p.x, p.y, p.ax, p.ay, p.rot]) expect(Number.isFinite(v)).toBe(true);
        }
      }
      const land = birdAt(1, COME + DOWN, b);
      expect([land.x, Math.abs(land.y)]).toEqual([0, 0]);
      expect(birdAt(3, 2.6, b).x * 0.29).toBeGreaterThan(260); // well past half of 390, and its own width
    }
  });
  it("it is the scene the app opens with; an older choice of another scene is kept", () => {
    const s = sanitize({}, "2026-12-24");
    expect(s.tasbeeh.scene).toBe("weather");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, scene: "beads", wx: undefined } }, "2026-12-24").tasbeeh.scene).toBe("weather");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, scene: "beads" } }, "2026-12-24").tasbeeh.scene).toBe("beads");
    expect(sanitize({ ...s, tasbeeh: { ...s.tasbeeh, scene: "garden", wx: undefined } }, "2026-12-24").tasbeeh.scene).toBe("garden");
    expect(SCENES[0].id).toBe("weather");
    expect(sceneById("weather", undefined, { bead: "jade", night: false })).toMatchObject({ id: "green_day", weather: "auto" });
    expect(sceneById("beads", undefined, { bead: "jade", night: false }).weather).toBe("beads");
  });
  it("the shooting star and the flock are still there", () => {
    const sky = fs.readFileSync(`${__dirname}/../src/components/TasbeehSky.js`, "utf8");
    expect(sky).toMatch(/<ShootingStar/);
    expect(sky).toMatch(/<Birds/);
  });
});
