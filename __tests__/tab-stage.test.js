// Tabs open the same way in both directions, on a phone too.
import fs from "fs";
import path from "path";
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

const load = (os, has) => {
  jest.resetModules();
  jest.doMock("react-native", () => ({ Platform: { OS: os }, View: "View" }));
  jest.doMock("expo", () => ({ requireOptionalNativeModule: () => (has ? {} : null), requireNativeView: (n) => n }));
  return require("../src/components/tabStage");
};
test("Android uses its own box when it is there; elsewhere the usual one is enough", () => {
  expect(load("android", true)).toMatchObject({ Stage: "TabStage", lifts: true });
  expect(load("android", false)).toMatchObject({ Stage: "View", lifts: false });
  expect(load("ios", false)).toMatchObject({ Stage: "View", lifts: true });
});
test("the pages lie directly in that box, and the box is part of the app", () => {
  expect(read("src/components/TabPages.js")).toMatch(/<Stage [^>]*>\s*\{state\.routes\.map/);
  expect(read("modules/bead-sound/expo-module.config.json")).toContain("expo.modules.beadsound.TabStageModule");
});

// ExpoView is a LinearLayout: without these two it lays the tab pages out in a row, off the screen.
test("Android's box for the pages never moves them", () => {
  const code = read("modules/bead-sound/android/src/main/java/expo/modules/beadsound/TabStageModule.kt");
  expect(code).toMatch(/override fun onLayout\([^)]*\) = Unit/);
  expect(code).toMatch(/override fun onMeasure/);
});
