import { initialState, sanitize, setFeel, cleanFeel, tap } from "../src/state/logic";

const day = "2026-12-07";
describe("Tasbeeh sound and vibration", () => {
  it("defaults to a light vibration and no sound", () => {
    expect(initialState(day).feel).toEqual({ haptic: "light", sound: "off" });
  });
  it("changes one setting at a time and keeps the other", () => {
    let s = setFeel(initialState(day), { sound: "bead" });
    expect(s.feel).toEqual({ haptic: "light", sound: "bead" });
    s = setFeel(s, { haptic: "off" });
    expect(s.feel).toEqual({ haptic: "off", sound: "bead" });
  });
  it("rejects unknown values", () => {
    expect(setFeel(initialState(day), { haptic: "max", sound: "drum" }).feel).toEqual({ haptic: "light", sound: "off" });
    expect(cleanFeel(null)).toEqual({ haptic: "light", sound: "off" });
  });
  it("survives a reload, and an old save without it gets the default", () => {
    const s = setFeel(initialState(day), { haptic: "strong", sound: "soft" });
    expect(sanitize(JSON.parse(JSON.stringify(s)), day).feel).toEqual({ haptic: "strong", sound: "soft" });
    const old = JSON.parse(JSON.stringify(initialState(day)));
    delete old.feel;
    expect(sanitize(old, day).feel).toEqual({ haptic: "light", sound: "off" });
  });
  it("does not change counting", () => {
    const a = tap(initialState(day), day).state;
    const b = tap(setFeel(initialState(day), { haptic: "off", sound: "bead" }), day).state;
    expect(b.tasbeeh).toEqual(a.tasbeeh);
  });
});
