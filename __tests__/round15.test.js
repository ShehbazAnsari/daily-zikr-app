const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { BEAD, BEAD_PAD, beadReach } from "../src/tasbeehGeom";

describe("Tasbeeh beads are never cut off", () => {
  it("the lit bead and its glow stay inside the bead canvas", () => {
    // The ring is 1 wide; its canvas reaches 0.5 + pad from the centre.
    expect(beadReach()).toBeLessThanOrEqual(0.5 + BEAD_PAD);
    expect(BEAD.orbit + BEAD.on).toBeGreaterThan(0.5); // why the pad is needed
  });
  it("the beads are drawn on the padded canvas", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/width=\{ring \+ pad \* 2\} height=\{ring \+ pad \* 2\}/);
    expect(src).toMatch(/left: -pad, top: -pad/);
    expect(src).toMatch(/const c = ring \/ 2 \+ pad/);
    expect(src).not.toMatch(/ring \* 0\.485/);
  });
});

describe("Quran tab switches are instant and smooth", () => {
  const src = read("src/screens/QuranScreen.js");
  it("rows are memoised and share one open handler", () => {
    const lists = read("src/components/QuranLists.js");
    expect(lists).toMatch(/export const ParaRow = React\.memo\(/);
    expect(lists).toMatch(/export const SurahRow = React\.memo\(/);
    expect(src).toMatch(/onOpen=\{openPage\}/);
    expect(src).toMatch(/useMemo\(\(\) => listTones\(night\)/);
  });
  it("lists are built once and only shown or hidden on a switch", () => {
    expect(src).not.toMatch(/FIRST_ROWS|allRows/);
    expect(src).toMatch(/function Shown/);
    expect(src).toMatch(/hidden: \{ display: "none" \}/);
    expect(src).toMatch(/afterSettle\(/);
  });
  it("the segment pill glides on the UI thread", () => {
    expect(src).toMatch(/segPill/);
    expect(src).toMatch(/withTiming\(idx/);
  });
});

describe("Tasbeeh-e-Fatima gemstone mala", () => {
  const { MALA } = require("../src/tasbeehGeom");
  const src = read("src/screens/TasbeehScreen.js");
  const mala = read("src/components/FatimaMala.js");
  const fs2 = require("fs");
  it("has 33 real gemstone beads, one stone per phase, plus the imam bead", () => {
    expect(MALA.beads).toBe(33);
    ["feroza", "pearl", "aqeeq", "imam"].forEach((n) => expect(fs2.existsSync(`${__dirname}/../assets/beads/${n}.png`)).toBe(true));
    expect(mala).toMatch(/feroza\.png[\s\S]*pearl\.png[\s\S]*aqeeq\.png/);
  });
  it("appears only in Tasbeeh-e-Fatima; the other counters keep their beads", () => {
    expect(src).toMatch(/\{fatima \? <FatimaMala /);
    expect(src).toMatch(/\{fatima \? null : <Svg width=\{ring \+ pad \* 2\}/);
  });
  it("beads fit between the tap circle and the ring's edge, close together", () => {
    const BTN = 0.8;
    expect(MALA.orbit - MALA.bead / 2).toBeGreaterThan(BTN / 2);
    const spacing = MALA.orbit * (((360 - MALA.gap) / MALA.beads) * Math.PI) / 180;
    expect(MALA.bead).toBeLessThanOrEqual(spacing);
    expect(MALA.bead).toBeGreaterThan(spacing * 0.85);
  });
  it("the tassel hangs at the upper left and ends inside the ring's box, clear of the words above", () => {
    expect(MALA.imamAt).toBe(-135);
    const reach = MALA.orbit + MALA.imam; // from the centre, along -135 degrees
    const up = reach * Math.sin(Math.PI / 4);
    expect(up).toBeLessThanOrEqual(0.52); // the ring box's top is 0.5 above the centre
  });
  it("shows the streak next to today's count", () => {
    expect(src).toMatch(/visibleStreak\(state\)/);
  });
});

describe("Counter: string of beads", () => {
  const { STRING } = require("../src/tasbeehGeom");
  const read2 = (p) => require("fs").readFileSync(`${__dirname}/../${p}`, "utf8");
  // columnSlots is pure; re-implemented import-free check of its rule
  const slots = (count) => {
    const split = Math.floor(STRING.slots * STRING.split);
    return Array.from({ length: STRING.slots }, (_, k) => { const n = count - (k - split - 1); return { k, n, lit: k > split && n >= 1 }; });
  };
  it("shows no counted beads at zero, and the newest just below the middle", () => {
    expect(slots(0).some((s) => s.lit)).toBe(false);
    const split = Math.floor(STRING.slots * STRING.split);
    const s3 = slots(3);
    expect(s3.filter((s) => s.lit).map((s) => s.n)).toEqual([3, 2, 1]);
    expect(s3[split + 1]).toMatchObject({ n: 3, lit: true });
  });
  it("lives only in the simple counter, beside a smaller circle", () => {
    const src = read2("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/\{plainMode \? <BeadColumn count=\{count\}/);
    expect(src).toMatch(/const ring = plainMode \? Math\.floor\(fullRing \* STRING\.ring\) : fullRing/);
    expect(read2("src/components/BeadColumn.js")).toMatch(/export function columnSlots[\s\S]*k > split && n >= 1/);
  });
  it("the row fits the screen: circle plus beads stay inside the full ring width plus a little", () => {
    expect(STRING.ring + STRING.bead).toBeLessThanOrEqual(0.95);
  });
});
