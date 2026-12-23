const fs = require("fs");
const { makeFingers, AFTER_TOUCH_MS } = require("../src/fingers");
const ev = (changed, touches = changed) => ({ changedTouches: changed.map((identifier) => ({ identifier })), touches: touches.map((identifier) => ({ identifier })) });

describe("every finger counts once, when it lands", () => {
  let t; let f;
  beforeEach(() => { t = 1000; f = makeFingers(() => t); });

  it("one finger, again and again", () => {
    let n = 0;
    for (let i = 0; i < 2000; i++) { n += f.down(ev([0])).length; t += 20; f.up(ev([0], [])); t += 20; }
    expect(n).toBe(2000);
  });
  it("two thumbs that overlap both count", () => {
    let n = 0;
    for (let i = 0; i < 1000; i++) { n += f.down(ev([0])).length; n += f.down(ev([1], [0, 1])).length; f.up(ev([0], [1])); f.up(ev([1], [])); }
    expect(n).toBe(2000);
  });
  it("the same landing told twice counts once", () => {
    expect(f.down(ev([3])).length + f.down(ev([3])).length).toBe(1);
    expect(f.down(ev([3, 4], [3, 4])).length).toBe(1);
  });
  it("a lift that was never heard of does not block the next tap", () => {
    f.down(ev([0]));
    expect(f.down(ev([1], [1]))).toHaveLength(1);
    expect(f.down(ev([0], [0, 1]))).toHaveLength(1);
  });
  it("the button press after a touch is not a second count, a screen reader's press is one", () => {
    expect(f.press()).toBe(true);
    f.down(ev([0])); t += 3000; expect(f.press()).toBe(false);
    f.up(ev([0], [])); t += 300; expect(f.press()).toBe(false);
    t += AFTER_TOUCH_MS; expect(f.press()).toBe(true);
  });
});

it("the circle and the screen behind it both use it", () => {
  const s = fs.readFileSync("src/screens/TasbeehScreen.js", "utf8");
  expect(s.match(/\{\.\.\.touch\}\n\s*onPress=\{onPress\}/g)).toHaveLength(2);
});
