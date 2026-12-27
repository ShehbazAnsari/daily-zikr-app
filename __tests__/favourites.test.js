const fs = require("fs");
import { cleanFavQuran, initialState, sanitize, toggleFavQuran } from "../src/state/logic";
import { BEAD_FAMILY, BEAD_STYLES, PHOTO_SCENES, SCENES, SOON_BEADS, sceneById } from "../src/data/beads";
import { BEAD_IDS } from "../src/data/beadIds";
const read = (p) => fs.readFileSync(p, "utf8");

test("any para or surah can be a favourite, and comes back after the app is closed", () => {
  let s = initialState("2026-12-27");
  s = toggleFavQuran(toggleFavQuran(s, "p30"), "s36");
  expect(s.favQuran).toEqual(["s36", "p30"]);
  expect(sanitize(JSON.parse(JSON.stringify(s)), "2026-12-27").favQuran).toEqual(["s36", "p30"]);
  expect(toggleFavQuran(s, "s36").favQuran).toEqual(["p30"]);
  expect(cleanFavQuran(["p31", "s115", "p0", "x", 5, "s1", "s1"])).toEqual(["s1"]);
  expect(sanitize({ ...s, favQuran: undefined }, "2026-12-27").favQuran).toEqual([]); // saved before there were any
});

test("mothers read what they wish: no number to reach", () => {
  const s = read("src/screens/MothersScreen.js");
  expect(s).not.toMatch(/all five|\{n\} of \{m\} read|MOTHER_IDS\.length\) \*/);
});

test("every stone has a scene of its colour, and choosing a stone brings it", () => {
  [...BEAD_STYLES, ...SOON_BEADS].forEach((b) => ["day", "night"].forEach((k) => expect(PHOTO_SCENES[`${BEAD_FAMILY[b.id]}_${k}`]).toBeTruthy()));
  expect(read("src/screens/TasbeehScreen.js")).toContain("bead: id, scene: DEFAULT_SCENE");
  expect(sceneById("beads", undefined, { bead: "feroza", night: false }).id).toBe("blue_day");
  expect(sceneById("beads", undefined, { bead: "olivewood", night: true }).indoor).toBe(true); // no stars or birds under a roof
});

test("the next stones can be seen but not chosen; the look-alike scenes are no longer offered", () => {
  expect(SOON_BEADS.map((b) => b.id)).toEqual(["neelam", "rosegold", "oud"]);
  SOON_BEADS.forEach((b) => expect(BEAD_IDS).not.toContain(b.id));
  const offered = SCENES.filter((s) => !s.hidden).map((s) => s.id);
  ["dhuhr", "asr", "isha"].forEach((id) => expect(offered).not.toContain(id));
  expect(sceneById("isha").id).toBe("isha"); // one saved earlier still shows
});

test("an open topic of Sunnah & Duas goes back with a swipe on an iPhone too", () => {
  expect(read("src/screens/SunnahScreen.js")).toContain("onInner?.(inside)");
  expect(read("src/components/SwipeBack.js")).toContain('Platform.OS !== "ios" || inner');
});

test("the Mothers tab has two parts, and no name has a small letter after an &", () => {
  const s = read("src/screens/MothersScreen.js");
  const order = ["Add your due date", "styles.tracker,", "MOTHER_IDS.slice(0, shown)", "{MOTHERS_DUA.arabic}", '{t("Tools")}'].map((k) => s.indexOf(k, s.indexOf("<Parts value")));
  expect(order.every((x) => x > 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  expect(read("src/i18n/keys.js")).not.toMatch(/& [a-z]/);
});
