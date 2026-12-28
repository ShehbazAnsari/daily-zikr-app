import fs from "fs";
import path from "path";
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
test("a swipe back uncovers the page it came from, never an empty screen", () => {
  const nav = read("navigation/AppNavigator.js");
  expect(nav).toMatch(/presentation: "transparentModal", contentStyle: \{ backgroundColor: "transparent" \}/);
  const swiped = [...nav.matchAll(/const (\w+) = withSwipeBack\(/g)].map((m) => m[1]);
  expect(swiped.length).toBeGreaterThan(9);
  for (const n of swiped) expect(nav).toMatch(new RegExp(`name="${n}" component=\\{${n}\\} options=\\{(below|\\{ \\.\\.\\.below)`));
  expect(read("src/components/SwipeBack.js")).toMatch(/runOnJS\(peek\)\(true\)/);
});
