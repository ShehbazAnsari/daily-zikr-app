// Rules that keep small UI bugs from coming back.
import fs from "fs";
import path from "path";

const SRC = path.join(__dirname, "../src");
const files = fs
  .readdirSync(path.join(SRC, "screens"))
  .map((f) => path.join(SRC, "screens", f))
  .concat(fs.readdirSync(path.join(SRC, "components")).map((f) => path.join(SRC, "components", f)))
  .filter((f) => f.endsWith(".js"));

describe("text boxes", () => {
  // Safari on iPhone zooms the whole page into any text box smaller than
  // 16px, which made the city search jump. Every TextInput's font is 16+.
  it.each(files.filter((f) => fs.readFileSync(f, "utf8").includes("<TextInput")).map((f) => [path.basename(f), f]))("%s", (_n, f) => {
    const src = fs.readFileSync(f, "utf8");
    const boxes = [...src.matchAll(/<TextInput[\s\S]*?\/>/g)].map((m) => m[0]);
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      const names = [...box.matchAll(/\b(?:styles|sheetStyles|sheet)\.(\w+)/g)].map((m) => m[1]);
      expect(names.length).toBeGreaterThan(0);
      const sizes = names
        .map((n) => {
          const def = src.match(new RegExp(`\\n\\s*${n}: \\{([^}]*)\\}`));
          const fs_ = def && def[1].match(/fontSize: (\d+(?:\.\d+)?)/);
          return fs_ ? Number(fs_[1]) : null;
        })
        .filter((x) => x !== null);
      const inline = box.match(/fontSize: (\d+(?:\.\d+)?)/);
      const size = inline ? Number(inline[1]) : Math.max(...sizes);
      expect(`${path.basename(f)} ${names.join(",")}: ${size}`).toBe(`${path.basename(f)} ${names.join(",")}: ${Math.max(size, 16)}`);
    }
  });
});
