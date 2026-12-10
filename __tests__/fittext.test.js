// Tiles never cut text with "…": clamped text goes through FitText, which
// shrinks a little instead (natively, and step by step in the web preview).
import fs from "fs";
import path from "path";
import { fitScale } from "../src/fit";

describe("FitText", () => {
  test("steps down while the text overflows, never below the minimum", () => {
    expect(fitScale(1, true, 0.72)).toBe(0.96);
    expect(fitScale(0.74, true, 0.72)).toBe(0.72);
    expect(fitScale(0.72, true, 0.72)).toBe(0.72);
    expect(fitScale(0.9, false, 0.72)).toBe(0.9);
  });

  test("no plain clamped Text is left that can be cut with an ellipsis", () => {
    const files = [];
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) && files.push(path.join(d, e.name)));
    walk(path.join(__dirname, "../src"));
    const offenders = [];
    files.forEach((f) => {
      if (f.endsWith("FitText.js") || f.endsWith("ShareCards.js")) return;
      fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
        if (/<Text\b[^>]*numberOfLines=\{\d\}/.test(line) && !/adjustsFontSizeToFit/.test(line)) offenders.push(`${path.basename(f)}:${i + 1}`);
      });
    });
    expect(offenders).toEqual([]);
  });
});
