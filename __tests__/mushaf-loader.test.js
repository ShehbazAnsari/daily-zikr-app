const fs = require("fs");
const path = require("path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");

describe("Mushaf loader waits for the page picture", () => {
  const s = read("src/screens/MushafScreen.js");
  test("loader stays until the page reports it has loaded", () => {
    expect(s).toContain("waitFor !== null ? <OpeningCard");
    expect(s).toContain("onLoad={done}");
    expect(s).toContain("onError={done}");
    expect(s).toContain("onReady={onPageLoad}");
  });
  test("a jump to a page not yet drawn shows the loader again", () => {
    expect(s).toContain("if (!loaded.current.has(target)) setWaitFor(target);");
  });
  test("the loader never sticks forever", () => {
    expect(s).toMatch(/PAGE_WAIT_MAX_MS = \d+/);
    expect(s).toContain("setTimeout(() => setWaitFor(null), PAGE_WAIT_MAX_MS)");
  });
  test("no bare white sheet behind the scan", () => {
    expect(s).not.toContain('paper="#FFFFFF"');
  });
});
