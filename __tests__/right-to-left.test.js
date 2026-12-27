import fs from "fs";
import path from "path";
import { setLang } from "../src/i18n";
import { clock12, fmtTime } from "../src/prayer";

const d = new Date(2026, 11, 28, 5, 52);
afterEach(() => setLang("en"));

test("in Urdu, Arabic and Persian a time stays in one piece among the letters", () => {
  setLang("en");
  expect(fmtTime(d)).toBe("5:52 AM");
  for (const l of ["ur", "ar", "fa"]) {
    setLang(l);
    expect(fmtTime(d)).toBe("\u200F\u200E5:52 AM\u200E\u200F");
    expect(clock12(d)).toBe("5:52 AM");
  }
});
test("the widgets read the plain time", () => {
  for (const f of ["widgetProps.js", "androidWidgets.js"]) expect(fs.readFileSync(path.join(__dirname, "../src", f), "utf8")).toContain("clock12(d).replace(");
});
