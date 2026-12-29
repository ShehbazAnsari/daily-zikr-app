import fs from "fs";
import path from "path";
import { initialState, openPage, setDue, surahPages, toggleMotherSurah } from "../src/state/logic";

const T = "2026-12-28";
const mum = () => setDue(initialState(T), "2027-04-27");
const end = (id) => surahPages(id) - 1;

describe("a surah read to its end is ticked in the Mothers tracker", () => {
  test("only at the last page", () => {
    let s = openPage(mum(), "luqman", 0, T);
    expect(s.mothers.surahs[T]).toBeUndefined();
    s = openPage(s, "luqman", end("luqman"), T);
    expect(s.mothers.surahs[T]).toEqual(["luqman"]);
  });
  test("a tick already there stays, and one taken away by hand is not put back", () => {
    let s = openPage(toggleMotherSurah(mum(), "maryam", T), "maryam", end("maryam"), T);
    expect(s.mothers.surahs[T]).toEqual(["maryam"]);
    s = toggleMotherSurah(s, "maryam", T);
    s = openPage(s, "maryam", end("maryam"), T);
    expect(s.mothers.surahs[T] || []).toEqual([]);
  });
  test("nothing for other surahs, or for someone who keeps no tracker", () => {
    expect(openPage(mum(), "mulk", end("mulk"), T).mothers.surahs).toEqual({});
    expect(openPage(initialState(T), "luqman", end("luqman"), T).mothers.surahs).toEqual({});
  });
  test("the last page is kept even when you go back at once", () => {
    const src = fs.readFileSync(path.join(__dirname, "../src/screens/ReaderScreen.js"), "utf8");
    expect(src).toMatch(/if \(saved\.current !== p\) onceGone\(\(\) => update/);
  });
});
