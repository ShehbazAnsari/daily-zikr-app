import { dueFromPeriod, pregnancyInfo } from "../src/pregnancy";
import { BAG_DEFAULTS, BOY_NAMES, GIRL_NAMES, PRACTICES } from "../src/data/mothers";
import { cleanMothers, clearContractions, initialState, kick, sanitize, setBag, setDue, stopKicks, toggleContraction, toggleName, togglePractice } from "../src/state/logic";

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
  it("counts kicks in sessions and times contractions", () => {
    let s = kick(initialState(D1), T);
    s = kick(s, T + 1000);
    expect(s.mothers.kicks[0]).toEqual({ start: T, end: null, count: 2 });
    s = stopKicks(s, T + 60_000);
    s = kick(s, T + 120_000);
    expect(s.mothers.kicks.map((k) => k.count)).toEqual([1, 2]);
    s = toggleContraction(s, T);
    s = toggleContraction(s, T + 45_000);
    expect(s.mothers.contractions).toEqual([{ start: T, end: T + 45_000 }]);
    expect(clearContractions(s).mothers.contractions).toEqual([]);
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
    const m = cleanMothers({ due: "x", kicks: [{ start: 1, end: null, count: 2 }, { start: T, end: null, count: 3 }], contractions: "no", bag: [{ id: "<", text: "a" }], names: ["Ali", "<b>"] }, D1);
    expect(m).toEqual({ due: null, practices: { date: D1, done: {} }, kicks: [{ start: T, end: null, count: 3 }], contractions: [], bag: [], names: ["Ali"] });
    expect(sanitize({ ...initialState(D1), mothers: null }, D1).mothers).toEqual(initialState(D1).mothers);
  });

  it("has content for every tool", () => {
    expect(PRACTICES.length).toBeGreaterThan(5);
    expect(new Set(PRACTICES.map((p) => p.id)).size).toBe(PRACTICES.length);
    expect(BOY_NAMES.length).toBeGreaterThan(40);
    expect(GIRL_NAMES.length).toBeGreaterThan(40);
    for (const [n] of [...BOY_NAMES, ...GIRL_NAMES]) expect(n).toMatch(/^[A-Za-z' -]{2,30}$/);
  });
});
