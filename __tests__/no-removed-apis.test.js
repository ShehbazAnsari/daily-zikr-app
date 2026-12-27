// React Native 0.88 removed some old APIs: on a phone they crash the app at
// launch, while the web preview still has them. Nothing may use them.
const fs = require("fs");
const path = require("path");
import { afterSettle } from "../src/afterSettle";

const files = [];
const walk = (d) => fs.readdirSync(d).forEach((f) => {
  const p = path.join(d, f);
  if (fs.statSync(p).isDirectory()) walk(p);
  else if (p.endsWith(".js")) files.push(p);
});
walk(path.join(__dirname, "..", "src"));
files.push(path.join(__dirname, "..", "App.js"));

test.each(["InteractionManager", "StyleSheet.absoluteFillObject"])("no source file uses %s", (api) => {
  const bad = files.filter((f) => fs.readFileSync(f, "utf8").includes(api) && !f.endsWith("afterSettle.js"));
  expect(bad).toEqual([]);
});

// The browser build has more in it than a phone: anything it alone knows draws wrongly on phones only.
test("StyleSheet is used only as phones know it", () => {
  const native = fs.readFileSync(path.join(__dirname, "../node_modules/react-native/Libraries/StyleSheet/StyleSheetExports.js"), "utf8");
  const real = native.slice(native.indexOf("export default"));
  files.forEach((f) => (fs.readFileSync(f, "utf8").match(/StyleSheet\.(\w+)/g) || []).forEach((m) => expect([path.basename(f), m, new RegExp(`\\b${m.split(".")[1]}\\b`).test(real)]).toEqual([path.basename(f), m, true])));
});

describe("afterSettle", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  it("runs once after the frame and the pause", () => {
    const fn = jest.fn();
    afterSettle(fn, 100);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("can be cancelled", () => {
    const fn = jest.fn();
    afterSettle(fn, 100).cancel();
    jest.advanceTimersByTime(500);
    expect(fn).not.toHaveBeenCalled();
  });
});
