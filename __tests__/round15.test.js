const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { BEAD_IDS, SCENE_IDS, DEFAULT_BEAD, DEFAULT_SCENE } from "../src/data/beadIds";
import { initialState, sanitize } from "../src/state/logic";

describe("Tasbeeh bead mala: every stone, its own tassel", () => {
  const beads = read("src/data/beads.js");
  it("offers all twelve stones, each with a bead and a tassel image", () => {
    expect(BEAD_IDS).toHaveLength(13); // twelve stones and "auto"
    BEAD_IDS.filter((id) => id !== "auto").forEach((id) => {
      ["b", "t"].forEach((k) => expect(fs.existsSync(`${__dirname}/../assets/beads/${k}_${id}.webp`)).toBe(true));
      expect(beads).toContain(`B("${id}", `);
    });
  });
  it("the tassels differ in shape, not only in colour", () => {
    const sizes = new Set([...beads.matchAll(/require\("[^"]+t_\w+\.webp"\), (\d+), (\d+),/g)].map((m) => `${m[1]}x${m[2]}`));
    expect(sizes.size).toBeGreaterThanOrEqual(3);
  });
  it("opens on the Auto stone with its own day/night scene, and keeps a saved choice", () => {
    expect(DEFAULT_BEAD).toBe("auto");
    expect(DEFAULT_SCENE).toBe("beads");
    expect(SCENE_IDS).toEqual(["beads", "p_white", "p_violet", "p_green", "p_red", "p_warm", "auto", "fajr", "dhuhr", "asr", "maghrib", "isha", "garden", "rain", "desert", "lanterns", "fireflies"]);
    const s = initialState("2026-12-18");
    const kept = sanitize({ ...s, tasbeeh: { ...s.tasbeeh, bead: "jade", scene: "isha" } }, "2026-12-18");
    expect(kept.tasbeeh.bead).toBe("jade");
    expect(kept.tasbeeh.scene).toBe("isha");
    const bad = sanitize({ ...s, tasbeeh: { ...s.tasbeeh, bead: "plastic", scene: "mars" } }, "2026-12-18");
    expect(bad.tasbeeh.bead).toBe("auto");
    expect(bad.tasbeeh.scene).toBe("beads");
  });
});

describe("Tasbeeh count is never under the thumb", () => {
  const mala = read("src/components/BeadMala.js");
  const num = (k) => Number(mala.match(new RegExp(`export const ${k} = (\\d+);`))[1]);
  it("the count sits top left, far from the thumb, and never on the tap button", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/styles\.zCount, \{ left: X\(22\), top: T\(236\)/);
    expect(src).toMatch(/top: B\(475\)/);
    expect(src).toContain("<GemButton size={disc} bead={bead} S={S} lang={lang} />");
    expect(read("src/screens/TasbeehScreen.js").match(/function GemButton[\s\S]*?\n}\n/)[0]).not.toMatch(/count/);
  });
  it("the Beads button opens the picker with every stone and scene", () => {
    const src = read("src/screens/TasbeehScreen.js");
    expect(src).toMatch(/onPress=\{\(\) => setBeadSheet\(true\)\}/);
    const sheet = read("src/components/BeadSheet.js");
    expect(sheet).toMatch(/BEAD_STYLES\.map/);
    expect(sheet).toMatch(/SCENES\.filter\(\(s\) => !s\.hidden\)\.map/);
  });
});

describe("Home Tasbeeh tile opens the General counter", () => {
  it("sets the counter mode and shows the chosen beads", () => {
    const home = read("src/screens/HomeScreen.js");
    expect(home).toMatch(/tasbeeh: \{ \.\.\.s\.tasbeeh, mode: "count" \} \}\)\); navigation\.navigate\("Tasbeeh"\)/);
    expect(home).toMatch(/<BeadTileArt \{\.\.\.a\} bead=\{tileBead\}/);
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

describe("Tasbeeh-e-Fatima keeps its streak", () => {
  it("shows the streak next to today's count", () => {
    expect(read("src/screens/TasbeehScreen.js")).toMatch(/visibleStreak\(state\)/);
  });
});
