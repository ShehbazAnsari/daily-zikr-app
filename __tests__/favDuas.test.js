import { initialState, sanitize, toggleFavDua, isFavDua, favDuaItems, cleanFavDuas, MAX_FAV_DUAS } from "../src/state/logic";
import { ADHKAR } from "../src/data/adhkar";

const day = "2026-12-07";
describe("My duas", () => {
  it("saves and removes a dua", () => {
    let s = toggleFavDua(initialState(day), "morning", "kursi");
    expect(isFavDua(s, "morning", "kursi")).toBe(true);
    s = toggleFavDua(s, "morning", "kursi");
    expect(s.favDuas).toEqual([]);
  });
  it("newest first, and the same dua from two sets shows once", () => {
    let s = initialState(day);
    s = toggleFavDua(s, "morning", "kursi");
    s = toggleFavDua(s, "evening", "kursi");
    s = toggleFavDua(s, "kids", ADHKAR.kids[0].id);
    const items = favDuaItems(s);
    expect(items.map((x) => x.d.id)).toEqual([ADHKAR.kids[0].id, "kursi"]);
    expect(items[1].set).toBe("evening");
  });
  it("ignores duas that do not exist", () => {
    const s = toggleFavDua(initialState(day), "morning", "nope");
    expect(s.favDuas).toEqual([]);
    expect(toggleFavDua(s, "__proto__", "x").favDuas).toEqual([]);
  });
  it("survives a reload, and bad saved data is cleaned", () => {
    const s = toggleFavDua(initialState(day), "evening", "kursi");
    expect(sanitize(JSON.parse(JSON.stringify(s)), day).favDuas).toEqual(["evening:kursi"]);
    expect(cleanFavDuas(["evening:kursi", "evening:kursi", 5, "x:y", null])).toEqual(["evening:kursi"]);
    expect(cleanFavDuas("lol")).toEqual([]);
    expect(sanitize({ ...s, favDuas: undefined }, day).favDuas).toEqual([]);
  });
  it("keeps at most the limit", () => {
    const all = Object.entries(ADHKAR).flatMap(([set, l]) => l.map((d) => `${set}:${d.id}`));
    expect(cleanFavDuas([...all, ...all]).length).toBeLessThanOrEqual(MAX_FAV_DUAS);
  });
});
