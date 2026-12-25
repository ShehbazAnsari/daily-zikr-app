import fs from "fs";
import { DROPS, RAIN, dropAt } from "../src/heartPath";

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
  test("a build without the switch packs none of the pictures", () => {
    expect(fs.readFileSync("src/data/nextPieces.js", "utf8")).toMatch(/process\.env\.EXPO_PUBLIC_NEXT === "1" \? \{[\s\S]*\} : null;/);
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
