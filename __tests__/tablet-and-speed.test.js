const fs = require("fs");
const read = (p) => fs.readFileSync(`${__dirname}/../${p}`, "utf8");
import { nextFrame } from "../src/components/useQuickPick";

describe("tablet layout and quick taps", () => {
  it("language chips are sized from the grid's measured width, so tablets get 3 to a row too", () => {
    const s = read("src/screens/SettingsScreen.js");
    expect(s).toMatch(/onLayout=\{\(e\) => setGridW\(e\.nativeEvent\.layout\.width\)\}/);
    expect(s).toMatch(/Math\.floor\(\(gridW - 16\) \/ 3\)/);
  });

  it("screens out of view do not redraw on every tap", () => {
    const s = read("navigation/AppNavigator.js");
    expect(s).not.toMatch(/freezeOnBlur: true/); // it takes a page apart and builds it again on return
    expect(s).toContain("<HoldWhileAway active={focused} near={chosen}>");
    expect(s).toMatch(/useMemo\(/);
  });

  it("language, appearance and text size light up first and change the app a frame later", () => {
    const s = read("src/screens/SettingsScreen.js");
    ["chooseLang(k)", "chooseTheme(k)", "chooseScale(v)"].forEach((c) => expect(s).toContain(c));
    expect(s).not.toMatch(/onPress=\{\(\) => update\(\(s\) => setLanguage/);
  });

  it("nextFrame runs the change after the current frame, not during the tap", () => {
    jest.useFakeTimers();
    const fn = jest.fn();
    nextFrame(fn);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(40);
    expect(fn).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
