const fs = require("fs");
const path = require("path");
const home = fs.readFileSync(path.join(__dirname, "../src/screens/HomeScreen.js"), "utf8");

describe("Round 24: Home continue reading card", () => {
  test("carries the open-mushaf picture", () => {
    expect(home).toMatch(/<CardPhoto photo=\{tilePhoto\("qcont", night\)\}/);
  });
  test("the 'Quran Majeed · Continue reading' line stays on one line", () => {
    expect(home).toMatch(/<FitText style=\{\[styles\.overline[^>]*numberOfLines=\{1\}[^>]*>\{reading\.over\}<\/FitText>/);
  });
});
