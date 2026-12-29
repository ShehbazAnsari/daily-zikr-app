import fs from "fs";
import path from "path";

// ExpoView is a LinearLayout: without these two it lays the tab pages out in a row, off the screen.
test("Android's box for the pages never moves them", () => {
  const code = fs.readFileSync(path.join(__dirname, "../modules/bead-sound/android/src/main/java/expo/modules/beadsound/TabStageModule.kt"), "utf8");
  expect(code).toMatch(/override fun onLayout\([^)]*\) = Unit/);
  expect(code).toMatch(/override fun onMeasure/);
});
