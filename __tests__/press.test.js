import fs from "fs";
import path from "path";
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));

test("a tap counts though the finger trembled; one that went elsewhere does not", () => {
  jest.doMock("react-native", () => ({ Platform: { OS: "android" }, Pressable: "Pressable" }));
  const { stillMeant, LET_GO } = require("../src/components/Press");
  const up = (pageX, pageY) => ({ nativeEvent: { pageX, pageY } });
  expect(stillMeant({ x: 100, y: 700 }, up(112, 690))).toBe(true);
  expect(stillMeant({ x: 100, y: 700 }, up(100, 700 - LET_GO - 1))).toBe(false);
  expect(stillMeant(null, up(5, 5))).toBe(true);
  expect(stillMeant({ x: 1, y: 1 }, { nativeEvent: {} })).toBe(true); // a screen reader's click
  expect(stillMeant({ x: 1, y: 1 }, undefined)).toBe(true);
});
test("every button of the app is that one: React Native's own can lose a tap while things move", () => {
  for (const f of [...walk("src"), ...walk("navigation"), "App.js"].filter((x) => x.endsWith(".js") && !x.endsWith("components/Press.js"))) {
    const m = read(f).match(/import \{([^}]*)\} from "react-native";/);
    expect([f, /\b(Pressable|Touchable\w*|Button)\b/.test(m ? m[1] : "")]).toEqual([f, false]);
  }
  expect(JSON.parse(read("package.json")).reanimated.staticFeatureFlags.ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS).toBe(true);
});
test("pictures of rain and snow are there only while it rains or snows", () => {
  const w = read("src/components/Weather.js");
  expect(w.match(/\{raining \? <Rain /g)).toHaveLength(2);
  expect(w.match(/\{snowing \? <Snow /g)).toHaveLength(2);
  expect(w.match(/<(Rain|Snow) src/g)).toHaveLength(4);
});
