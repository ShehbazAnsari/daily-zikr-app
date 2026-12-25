import fs from "fs";
import { DROPS, RAIN, dropAt, fatimaPart, nearGoal } from "../src/heartPath";
import { goalBird } from "../src/weather";

const load = (on) => {
  jest.resetModules();
  if (on) process.env.EXPO_PUBLIC_NEXT = "1"; else delete process.env.EXPO_PUBLIC_NEXT;
  return { beads: require("../src/data/beads"), ids: require("../src/data/beadIds"), logic: require("../src/state/logic") };
};
afterAll(() => { delete process.env.EXPO_PUBLIC_NEXT; });

describe("the heart and the rose wait for the next release", () => {
  test("until then nobody can choose them, not even from saved data", () => {
    const { beads, ids, logic } = load(false);
    expect(ids.SCENE_IDS).not.toContain("heart");
    expect(beads.SCENES.some((s) => s.next)).toBe(false);
    const saved = logic.initialState();
    saved.tasbeeh.scene = "heart";
    expect(logic.sanitize(saved).tasbeeh.scene).toBe("beads");
    expect(beads.sceneById("heart", undefined, { bead: "pearl", night: false })).toBeTruthy();
    expect(beads.SOON.map((n) => n.id)).toEqual(["heart", "rose", "falls", "rainfall", "snowfall"]);
    beads.SOON.forEach((n) => { expect(ids.SCENE_IDS).not.toContain(n.id); });
    // nor does the weather come by itself
    [undefined, "beads", "p_red"].forEach((id) => expect(beads.sceneById(id, undefined, { bead: "pearl", night: false }).weather).toBe("beads"));
  });
  test("with the switch on they are ordinary scenes, by day and by night", () => {
    const { beads, ids } = load(true);
    expect(ids.SCENE_IDS).toEqual(expect.arrayContaining(["heart", "rose"]));
    ["heart", "rose"].forEach((id) => [false, true].forEach((night) => {
      const s = beads.sceneById(id, undefined, { bead: "pearl", night });
      expect(s.next).toBe(id);
      expect(s.topDark).toBe(night);
      expect(s.weather).toBeUndefined();
    }));
  });
  test("every real scene can be chosen by itself, whatever the stone, by day and by night", () => {
    [false, true].forEach((on) => {
      const { beads, ids } = load(on);
      const own = beads.SCENES.filter((s) => s.family);
      expect(own.map((s) => s.family).sort()).toEqual([...new Set(Object.values(beads.BEAD_FAMILY))].sort());
      own.forEach((s) => {
        expect(ids.SCENE_IDS).toContain(s.id);
        expect(beads.sceneById(s.id, undefined, { bead: "jade", night: false }).id).toBe(`${s.family}_day`);
        expect(beads.sceneById(s.id, undefined, { bead: "jade", night: true }).id).toBe(`${s.family}_night`);
      });
      expect(beads.SCENES.map((s) => s.id).sort()).toEqual([...ids.SCENE_IDS].sort());
      expect(beads.SOON).toHaveLength(on ? 0 : 5);
    });
  });
  test("each of them has a demo of 7 to 12 seconds, over the whole screen, with a cross and the back key", () => {
    const { beads } = load(false);
    const src = fs.readFileSync("src/components/SceneDemo.js", "utf8");
    beads.SOON.forEach((s) => expect(src).toMatch(new RegExp(`\\n  ${s.id}: "`)));
    const [goal, start, step, rest] = ["GOAL", "START", "STEP", "REST"].map((k) => Number(src.match(new RegExp(`${k} = (\\d+)`))[1]));
    const secs = (start + step * goal + rest) / 1000;
    expect(secs).toBeGreaterThan(7);
    expect(secs).toBeLessThan(11);
    // every tap can be seen as one: a whole heartbeat fits between two
    expect(step).toBeGreaterThan(require("../src/heartPath").PUMP.reduce((n, [, ms]) => n + ms, 0));
    expect(src).not.toMatch(/PerchBird|setNear/); // no bird in the demo
    expect(src).toContain("birds={false}");
    expect(src).toContain("onRequestClose={onClose}");
    expect(src).toContain('accessibilityLabel={t("Close")}');
  });
  test("a bird comes at nine tenths of any goal", () => {
    [[33, 30], [100, 90], [300, 270], [10, 9], [1000, 900], [1, 1]].forEach(([goal, first]) => {
      for (let n = 0; n <= Math.min(goal, 1000); n++) expect([goal, n, nearGoal(n / goal, goal)]).toEqual([goal, n, n >= first]);
    });
    expect(nearGoal(1, 0)).toBe(false);
  });
  test("Tasbeeh-e-Fatima is one heart: it only grows, and the bird comes at 90", () => {
    const limits = [33, 33, 34];
    let all = 0;
    limits.forEach((limit, phase) => {
      for (let c = 0; c < limit; c++, all++) {
        const part = fatimaPart(phase, c, limits);
        expect(part).toBeCloseTo(all / 100, 9);
        expect(nearGoal(part, 100)).toBe(all >= 90);
      }
    });
    expect(all).toBe(100);
  });
  test("by night the bird is the white one, by day it is not", () => {
    expect(goalBird(true, 1)).toBe(0);
    expect([goalBird(false, 0), goalBird(false, 1), goalBird(false, 2)]).toEqual([1, 2, 1]);
  });
  test("a drop goes down from the cloud over the heart, without a jump, and is gone", () => {
    let last = dropAt(0.001, 0.6, 100, 200, 50, 0.5, 560);
    for (let u = 0.004; u < 1; u += 0.004) {
      const d = dropAt(u, 0.6, 100, 200, 50, 0.5, 560);
      expect(d.y).toBeGreaterThanOrEqual(last.y - 0.01);
      expect(Math.hypot(d.x - last.x, d.y - last.y)).toBeLessThan(12);
      last = d;
    }
    expect(dropAt(1, 0, 100, 200, 50, 0.5, 560).o).toBe(0);
    expect(DROPS.gap * 3).toBeGreaterThanOrEqual(DROPS.ms); // three drops are enough
    RAIN.streaks.flat().forEach(([x, y, , late]) => { expect(x >= 0 && x <= 1 && y < 1 && late < 1).toBe(true); });
  });
});

test("a tap's heartbeat and sway always come back to rest, within a second", () => {
  const { PUMP, SWAY } = require("../src/heartPath");
  for (const move of [PUMP, SWAY]) {
    expect(move[move.length - 1][0]).toBe(0);
    expect(move.reduce((n, [, ms]) => n + ms, 0)).toBeLessThan(1000);
  }
});
