import { initialState, sanitize, addQazaDays, prayQaza, setQazaLeft, qazaLeft, qazaDays, cleanQazaSalah, QAZA_MAX, visibleStreak } from "../src/state/logic";

const day = "2026-12-07";
describe("Qaza namaz", () => {
  it("starts empty", () => {
    expect(initialState(day).qazaSalah).toEqual({ left: [0, 0, 0, 0, 0, 0], made: 0 });
  });
  it("missed time: years 365 days, months 30", () => {
    expect(qazaDays({ years: 1, months: 2, days: 3 })).toBe(365 + 60 + 3);
    expect(qazaDays({})).toBe(0);
  });
  it("adds one of each prayer per day, Witr included", () => {
    const s = addQazaDays(initialState(day), 10);
    expect(s.qazaSalah.left).toEqual([10, 10, 10, 10, 10, 10]);
    expect(qazaLeft(s)).toBe(60);
  });
  it("praying one counts down and counts up made, and keeps the streak alive", () => {
    let s = addQazaDays(initialState(day), 2);
    s = prayQaza(s, 0, day);
    expect(s.qazaSalah.left[0]).toBe(1);
    expect(s.qazaSalah.made).toBe(1);
    expect(visibleStreak(s, day)).toBe(1);
  });
  it("never goes below zero", () => {
    const s = prayQaza(initialState(day), 3, day);
    expect(s.qazaSalah).toEqual({ left: [0, 0, 0, 0, 0, 0], made: 0 });
    expect(setQazaLeft(initialState(day), 2, -5).qazaSalah.left[2]).toBe(0);
  });
  it("caps silly numbers and ignores bad indexes", () => {
    expect(setQazaLeft(initialState(day), 1, 10 ** 9).qazaSalah.left[1]).toBe(QAZA_MAX);
    expect(setQazaLeft(initialState(day), 9, 5)).toEqual(initialState(day));
    expect(addQazaDays(initialState(day), "5").qazaSalah.left[0]).toBe(0);
  });
  it("survives a reload and the day change; bad data is cleaned", () => {
    let s = prayQaza(addQazaDays(initialState(day), 30), 4, day);
    const back = sanitize(JSON.parse(JSON.stringify(s)), "2026-12-08");
    expect(back.qazaSalah).toEqual(s.qazaSalah);
    expect(cleanQazaSalah({ left: [1, "2", -3, 1.5, null], made: "x" })).toEqual({ left: [1, 0, 0, 0, 0, 0], made: 0 });
    expect(cleanQazaSalah(null)).toEqual({ left: [0, 0, 0, 0, 0, 0], made: 0 });
  });
  it("does not touch the fasts qaza", () => {
    const s = addQazaDays(initialState(day), 3);
    expect(s.qaza).toEqual(initialState(day).qaza);
  });
});
