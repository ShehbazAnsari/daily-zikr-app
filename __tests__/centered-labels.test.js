// Button and chip labels stay centred when a long translation wraps to two lines.
const fs = require("fs");
const path = require("path");

const files = [];
const walk = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (!/i18n|data/.test(p)) walk(p); } else if (/\.js$/.test(f)) files.push(p);
  }
};
walk(path.join(__dirname, "../src"));

describe("button labels are centred", () => {
  it("every segment, button, chip and language label style has textAlign center", () => {
    const bad = [];
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/^ {2}(segText|btnText|chipText|langText|seg\w*Text): \{([^\n]*)\},?$/gm)) {
        if (!/textAlign: "center"/.test(m[2])) bad.push(`${path.basename(f)}: ${m[1]}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it("segment buttons can grow for a two-line label instead of clipping it", () => {
    const bad = [];
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/^ {2}segBtn: \{([^\n]*)\},?$/gm)) {
        if (/[{ ]height: \d/.test(m[1])) bad.push(path.basename(f));
      }
    }
    expect(bad).toEqual([]);
  });
});
