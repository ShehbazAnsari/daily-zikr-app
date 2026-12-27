import { dueFromPeriod, pregnancyInfo } from "../src/pregnancy";
import { BAG_DEFAULTS, BOY_NAMES, GIRL_NAMES, PRACTICES } from "../src/data/mothers";
import { addLetter, cleanMothers, initialState, removeLetter, resumePage, openPage, surahPages, sanitize, setBag, setDue, toggleName, togglePractice } from "../src/state/logic";
import { AFFIRMATIONS } from "../src/data/mothers";

const D1 = "2026-12-06";
const T = 1_796_500_000_000;

describe("pregnancy weeks", () => {
  it("works out week, trimester and days left", () => {
    const due = dueFromPeriod("2026-07-01");
    expect(due).toBe("2027-04-07");
    const p = pregnancyInfo(due, new Date(2026, 11, 6));
    expect(p.week).toBe(23);
    expect(p.trimester.n).toBe(2);
    expect(p.left).toBe(122);
    expect(pregnancyInfo(due, new Date(2026, 6, 1)).week).toBe(1);
    expect(pregnancyInfo("2030-01-01", new Date(2026, 11, 6))).toBeNull();
    expect(pregnancyInfo(null)).toBeNull();
  });
});

describe("mothers tools state", () => {
  it("keeps letters to the baby, newest first", () => {
    let s = addLetter(initialState(D1), "  Dear little one  ", T);
    s = addLetter(s, "Second", T + 1000);
    expect(s.mothers.letters.map((l) => l.text)).toEqual(["Second", "Dear little one"]);
    expect(addLetter(s, "   ")).toBe(s);
    s = removeLetter(s, T);
    expect(s.mothers.letters).toHaveLength(1);
    expect(addLetter(s, "x".repeat(5000), T + 2).mothers.letters[0].text).toHaveLength(1000);
  });

  it("keeps practices for today, names and the bag", () => {
    let s = togglePractice(initialState(D1), "salah", D1);
    expect(s.mothers.practices.done).toEqual({ salah: true });
    s = togglePractice(s, "salah", D1);
    expect(s.mothers.practices.done).toEqual({});
    s = toggleName(s, "Maryam");
    expect(s.mothers.names).toEqual(["Maryam"]);
    expect(toggleName(s, "<x>")).toBe(s);
    s = setBag(s, [...BAG_DEFAULTS.slice(0, 2), { id: "c-abc", group: "Mother", text: "Pillow", done: true, custom: true }]);
    expect(s.mothers.bag).toHaveLength(3);
    s = setDue(s, "2027-04-07");
    expect(s.mothers.due).toBe("2027-04-07");
    expect(setDue(s, "soon").mothers.due).toBeNull();
  });

  it("checks saved mothers data", () => {
    const m = cleanMothers({ due: "x", letters: [{ at: 1, text: "old" }, { at: T, text: "hi" }, { at: T, text: "" }], bag: [{ id: "<", text: "a" }], names: ["Ali", "<b>"] }, D1);
    expect(m).toEqual({ due: null, surahs: {}, practices: { date: D1, done: {} }, bag: [], names: ["Ali"], letters: [{ at: T, text: "hi" }] });
    expect(sanitize({ ...initialState(D1), mothers: null }, D1).mothers).toEqual(initialState(D1).mothers);
  });

  it("has content for every tool", () => {
    expect(PRACTICES.length).toBeGreaterThan(5);
    expect(AFFIRMATIONS.length).toBeGreaterThan(8);
    expect(new Set(PRACTICES.map((p) => p.id)).size).toBe(PRACTICES.length);
    expect(BOY_NAMES.length).toBeGreaterThan(40);
    expect(GIRL_NAMES.length).toBeGreaterThan(40);
    for (const [n] of [...BOY_NAMES, ...GIRL_NAMES]) expect(n).toMatch(/^[A-Za-z' -]{2,30}$/);
  });
});

describe("where a surah opens", () => {
  it("continues on the saved page, but starts a finished surah again the next day", () => {
    const last = surahPages("yusuf") - 1;
    let s = openPage(initialState(D1), "yusuf", 4, D1);
    expect(resumePage(s, "yusuf", D1)).toBe(4);
    s = openPage(s, "yusuf", last, D1);
    expect(s.finished.yusuf).toBe(D1);
    expect(resumePage(s, "yusuf", D1)).toBe(last);
    expect(resumePage(s, "yusuf", "2026-12-07")).toBe(0);
    expect(sanitize({ ...s, finished: { yusuf: "bad", evil: D1 } }, D1).finished).toEqual({});
  });
});

test("Labour duas go from left to right: Previous on the left, Next on the right, with numbers", () => {
  const src = require("fs").readFileSync(`${__dirname}/../src/screens/MotherToolScreen.js`, "utf8");
  const calm = src.slice(src.indexOf("function Calm("), src.indexOf("// ---- Letters"));
  expect(calm.indexOf('t("Previous")')).toBeGreaterThan(0);
  expect(calm.indexOf('t("Previous")')).toBeLessThan(calm.indexOf('t("Next")'));
  expect(calm).toContain("{k + 1}");
  expect(calm).not.toContain("row-reverse");
});
