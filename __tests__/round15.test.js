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
