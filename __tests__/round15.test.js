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
