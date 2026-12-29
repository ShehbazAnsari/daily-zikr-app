import fs from "fs";
import path from "path";
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
test("a swipe back uncovers the page it came from, never an empty screen", () => {
  const nav = read("navigation/AppNavigator.js");
  expect(nav).toMatch(/presentation: "transparentModal", contentStyle: \{ backgroundColor: "transparent" \}/);
  const swiped = [...nav.matchAll(/const (\w+) = ready\(withSwipeBack\(/g)].map((m) => m[1]);
  expect(swiped.length).toBeGreaterThan(9);
  for (const n of swiped) expect(nav).toMatch(new RegExp(`name="${n}" getId=\\{byParams\\} component=\\{${n}\\} options=\\{(below|\\{ \\.\\.\\.below)`));
  const swipe = read("src/components/SwipeBack.js");
  expect(swipe).toMatch(/onStart\(\(\) => \{ peeking\.value = 1; runOnJS\(peek\)\(true\)/); // there before the page has moved
  expect(swipe.match(/peeking\.value = 0/g)).toHaveLength(3); // let go, gone back, taken away
  expect(read("src/components/Under.js")).toContain("out && peeking.value === 0 ? 0 : 1"); // else not drawn at all
});
