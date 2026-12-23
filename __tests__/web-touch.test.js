const fs = require("fs");
const path = require("path");
const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(path.join(d, f.name)) : [path.join(d, f.name)]));

it("no words in the app can be selected by a tap", () => {
  const css = fs.readFileSync("src/webTouch.js", "utf8");
  expect(css).toMatch(/\*\{-webkit-user-select:none/);
  expect(css).toMatch(/input,textarea[^{]*\{-webkit-user-select:text/);
  expect(fs.readFileSync("App.js", "utf8")).toContain('import "./src/webTouch"');
  for (const f of files("src").filter((x) => x.endsWith(".js") && !x.includes("i18n"))) expect([f, /<Text[^>]*\sselectable/.test(fs.readFileSync(f, "utf8"))]).toEqual([f, false]);
});

it("a field keeps its keyboard while the page moves by itself, and opens it on the first tap", () => {
  for (const f of files("src").filter((x) => x.endsWith(".js"))) expect([f, /keyboardDismissMode="on-drag"/.test(fs.readFileSync(f, "utf8"))]).toEqual([f, false]);
  expect(fs.readFileSync("src/keys.js", "utf8")).toContain('Platform.OS === "web" ? "none" : "on-drag"');
  expect(fs.readFileSync("src/webTouch.js", "utf8")).toContain("field.focus()");
});
