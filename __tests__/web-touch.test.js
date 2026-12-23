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
