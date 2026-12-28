import fs from "fs";
import path from "path";
const read = (f) => fs.readFileSync(path.join(__dirname, "../src", f), "utf8");
test("in Ramadan the Namaz page (times, Qibla, qaza) is still one tap away from the Home popup", () => {
  expect(read("screens/HomeScreen.js")).toMatch(/onTimes=\{\(\) => \{ setDayOpen\(false\); navigation\.navigate\("Prayer"\); \}\}/);
  expect(read("components/PrayerTracker.js")).toMatch(/onTimes \? \(\s+<PressableScale onPress=\{onTimes\}/);
});
