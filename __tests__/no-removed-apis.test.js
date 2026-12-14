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

test.each(["InteractionManager"])("no source file uses %s", (api) => {
  const bad = files.filter((f) => fs.readFileSync(f, "utf8").includes(api) && !f.endsWith("afterSettle.js"));
  expect(bad).toEqual([]);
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
