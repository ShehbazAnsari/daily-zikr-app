// The list of announced Hijri months, and what the date does with it.
const mockStore = new Map();
jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: { getItem: async (k) => (mockStore.has(k) ? mockStore.get(k) : null), setItem: async (k, v) => void mockStore.set(k, v) },
}));
import fs from "fs";
import { cleanMoon, FIRST_MOON, forgetAsked, MOON_COUNTRIES, MOON_EVERY, MOON_URL, newestMoon, savedMoon } from "../src/moonList";
import { monthStarts, moonVersion, setMoon, toHijri } from "../src/hijri";
import { ramadanDates } from "../src/ramadan";

const h = (y, m, d) => { const x = toHijri(new Date(y, m - 1, d, 12)); return [x.day, x.month, x.year]; };
const answer = (body, ok = true) => { global.fetch = jest.fn(async () => ({ ok, text: async () => (typeof body === "string" ? body : JSON.stringify(body)) })); };
beforeEach(() => { mockStore.clear(); forgetAsked(); setMoon("", {}); });
afterAll(() => { delete global.fetch; setMoon("", {}); });

describe("the list on the website", () => {
  const raw = JSON.parse(fs.readFileSync("website/moon.json", "utf8"));
  it("is whole: every line is a real date, close to the calculation, and used", () => {
    expect(raw.v).toBe(1);
    for (const c of Object.keys(raw).filter((k) => k !== "v")) {
      expect(MOON_COUNTRIES).toContain(c);
      expect(Object.keys(cleanMoon(raw)[c])).toEqual(Object.keys(raw[c]));
      setMoon(c, cleanMoon(raw));
      for (const [k, v] of Object.entries(raw[c])) {
        const [y, m, d] = v.split("-").map(Number);
        const [hy, hm] = k.split("-").map(Number);
        expect([c, k, h(y, m, d)]).toEqual([c, k, [1, hm, hy]]);
      }
    }
    expect(FIRST_MOON).toEqual(cleanMoon(raw));
  });
});

describe("an announced month moves the date", () => {
  // By calculation 1 Sha'ban 1448 in India is 10 January 2027.
  it.each([["2027-01-09", [1, 8, 1448]], ["2027-01-10", [30, 7, 1448]]])("start %s", (start, on9) => {
    setMoon("IN", { IN: { "1448-07": "2026-12-11", "1448-08": start } });
    expect(h(2026, 12, 23)).toEqual([13, 7, 1448]);
    expect(h(2027, 1, 9)).toEqual(on9);
    const [, , d] = start.split("-").map(Number);
    expect(h(2027, 1, d)).toEqual([1, 8, 1448]);
    expect(h(2027, 1, d + 1)).toEqual([2, 8, 1448]);
  });
  it("other countries do not follow India's line", () => {
    const list = { IN: { "1448-08": "2027-01-10" }, PK: {} };
    list.IN["1448-08"] = "2027-01-09";
    setMoon("IN", list);
    expect(h(2027, 1, 9)).toEqual([1, 8, 1448]);
    setMoon("PK", list);
    expect(h(2027, 1, 9)).toEqual([30, 7, 1448]);
    setMoon("SA", list);
    expect(h(2027, 1, 9)).toEqual([1, 8, 1448]);
  });
  it("every month still has 29 or 30 days, whatever is announced", () => {
    const calc = monthStarts("IN");
    for (let i = 0; i < 60; i++) {
      const at = 96 + i;
      for (const off of [-1, 0, 1]) {
        const jd = calc[at] + off;
        const day = new Date((jd - 2440588) * 86400000).toISOString().slice(0, 10);
        const key = `${1440 + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}`;
        const got = monthStarts("IN", { IN: { "1448-07": "2026-12-11", [key]: day } });
        got.slice(1).forEach((v, k) => expect([29, 30]).toContain(v - got[k]));
      }
    }
  });
  it("a wrong line (more than two days off) is ignored", () => {
    setMoon("IN", { IN: { "1448-08": "2027-01-20" } });
    expect(h(2027, 1, 10)).toEqual([1, 8, 1448]);
  });
  it("Ramadan's own days follow, not a remembered start", () => {
    const at = new Date(2027, 1, 1);
    setMoon("IN", {});
    const before = ramadanDates(1448, 0, at)[0].date;
    const v = moonVersion();
    setMoon("IN", { IN: { "1448-09": "2027-02-10" } });
    expect(moonVersion()).toBeGreaterThan(v);
    expect([before, ramadanDates(1448, 0, at)[0].date]).toEqual(["2027-02-09", "2027-02-10"]);
  });
});

describe("reading the list", () => {
  const good = { v: 1, IN: { "1448-08": "2027-01-10" } };
  it("is asked for safely, sends nothing, and is kept on the phone", async () => {
    answer(good);
    expect((await newestMoon(1e12)).IN).toEqual(good.IN);
    expect(global.fetch.mock.calls[0][0]).toBe(MOON_URL);
    expect(MOON_URL).toMatch(/^https:\/\/[^?]+$/);
    expect(global.fetch.mock.calls[0][1]).toMatchObject({ credentials: "omit" });
    expect(global.fetch.mock.calls[0][1].body).toBeUndefined();
    expect((await savedMoon()).IN).toEqual(good.IN);
  });
  it("not more often than every six hours", async () => {
    answer(good);
    await newestMoon(1e12);
    expect(await newestMoon(1e12 + MOON_EVERY - 1)).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(1);
    await newestMoon(1e12 + MOON_EVERY);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });
  it("no internet: nothing breaks, the saved list stays, and it asks again next time", async () => {
    answer(good);
    await newestMoon(1e12);
    global.fetch = jest.fn(async () => { throw new Error("offline"); });
    expect(await newestMoon(2e12)).toBeNull();
    expect(await newestMoon(2e12 + 1000)).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect((await savedMoon()).IN).toEqual(good.IN);
  });
  it.each([["<html>not found</html>"], ["[]"], ["null"], ["{\"v\":2}"], ["x".repeat(30000)]])("a wrong answer changes nothing", async (body) => {
    answer(body);
    expect(await newestMoon(1e12)).toBeNull();
    expect(await savedMoon()).toBeNull();
  });
  it("drops anything that is not a month start", () => {
    expect(cleanMoon({ v: 1, IN: { "1448-13": "2027-01-10", "1448-08": "2027-02-31", "1448-09": 5, __proto__: { x: 1 }, "1448-10": "2027-03-10" }, XX: { "1448-08": "2027-01-10" } })).toEqual({ IN: { "1448-10": "2027-03-10" } });
  });
});
