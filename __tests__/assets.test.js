// The app's images: the new Barakah logo is wired in, every image ships for a
// reason, and the Android build carries only the two phone architectures.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const app = require(path.join(root, "app.json")).expo;
const plugin = (name) => app.plugins.find((p) => Array.isArray(p) && p[0] === name)[1];
const exists = (p) => fs.existsSync(path.join(root, p));
const pngSize = (p) => {
  const b = fs.readFileSync(path.join(root, p));
  return [b.readUInt32BE(16), b.readUInt32BE(20), b[25]];
};

describe("logo and app size", () => {
  test("icon, adaptive icon, splash and favicon files exist", () => {
    [app.icon, app.android.adaptiveIcon.foregroundImage, plugin("expo-splash-screen").image, app.web.favicon]
      .forEach((p) => expect(exists(p)).toBe(true));
  });

  test("store icon is 1024 square with no transparency", () => {
    const [w, h, colour] = pngSize(app.icon);
    expect([w, h]).toEqual([1024, 1024]);
    expect(colour).toBe(2); // RGB, App Store refuses alpha
  });

  test("adaptive icon sits on the emerald background", () => {
    expect(app.android.adaptiveIcon.backgroundColor).toBe("#0F4536");
    const [w, h] = pngSize(app.android.adaptiveIcon.foregroundImage);
    expect(w).toBe(h);
    expect(exists(app.android.adaptiveIcon.backgroundImage)).toBe(true);
  });

  test("logo source writes Zahra in Arabic inside the star, ringed by 99 beads", () => {
    const src = fs.readFileSync(path.join(root, "design/logo.py"), "utf8");
    expect(src).toContain("زَهْرَاء");
    expect(src).not.toContain("بَرَكَة");
    expect(src).toMatch(/range\(99\)/);
    expect(src).toMatch(/def star8/);
    expect(src).toContain("ZAHRA");
    expect(src).not.toContain("BARAKAH");
  });

  test("logo files stay light", () => {
    ["assets/adaptive-icon.png", "assets/adaptive-back.png", "assets/splash-icon.png", "assets/favicon.png"].forEach((p) =>
      expect(fs.statSync(path.join(root, p)).size).toBeLessThan(512 * 1024)
    );
    // The full icon carries fine gold work; phones get small copies of it.
    expect(fs.statSync(path.join(root, "assets/icon.png")).size).toBeLessThan(700 * 1024);
  });

  test("Android builds only for 32 and 64-bit ARM phones", () => {
    expect(plugin("expo-build-properties").android.buildArchs).toEqual(["armeabi-v7a", "arm64-v8a"]);
  });

  test("no unused image left in assets", () => {
    const src = [];
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) && src.push(fs.readFileSync(path.join(d, e.name), "utf8")));
    walk(path.join(root, "src"));
    const code = src.join("\n") + fs.readFileSync(path.join(root, "app.json"), "utf8");
    const files = [];
    const list = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) =>
      e.isDirectory() ? list(path.join(d, e.name)) : files.push(path.relative(path.join(root, "assets"), path.join(d, e.name))));
    list(path.join(root, "assets"));
    const unused = files.filter((f) => !code.includes(f.split(path.sep).join("/")));
    expect(unused).toEqual([]);
  });

  test("Quran pages stay compact", () => {
    let total = 0;
    const list = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) =>
      e.isDirectory() ? list(path.join(d, e.name)) : (total += fs.statSync(path.join(d, e.name)).size));
    list(path.join(root, "assets/pages"));
    expect(total).toBeLessThan(18 * 1024 * 1024);
  });
});

test("only the font weights the app uses are packed", () => {
  const app = require("fs").readFileSync(require("path").join(__dirname, "../App.js"), "utf8");
  expect(app).not.toMatch(/from "@expo-google-fonts\/[a-z-]+";/);
  expect(app.match(/from "@expo-google-fonts\//g)).toHaveLength(8);
});
