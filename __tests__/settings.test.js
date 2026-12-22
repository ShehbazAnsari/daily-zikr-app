const fs = require("fs");
const path = require("path");
import { initialState, makeBackup, readBackup } from "../src/state/logic";
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const s = read("src/screens/SettingsScreen.js");

describe("Settings", () => {
  it("wears the app's photo header, and every reminder has its own icon in one style", () => {
    expect(s).toContain("<ScreenHeader");
    const pics = s.slice(s.indexOf("REMINDER_ICON = {"), s.indexOf("};", s.indexOf("REMINDER_ICON = {")));
    ["yaseen", "mulk", "waqiah", "tasbeeh", "friday", "ramadan", "quran", "weekly", "nudge"].forEach((k) => expect(pics).toMatch(new RegExp(`  ${k}: `)));
  });
  it("uses the app's own switch, which screen readers hear as a switch", () => {
    expect(s).not.toMatch(/<Switch/);
    const g = read("src/components/GoldSwitch.js");
    expect(g).toContain('accessibilityRole="switch"');
    expect(g).toContain("accessibilityState={{ checked: !!value");
  });
  it("each azan bell asks for the permission before turning on", () => {
    expect(s).toMatch(/const azan = async \(i, v\) => \{\s+if \(v && !\(await askPermission\(\)\)\)/);
  });
  it("a backup carries the name Zahra; older test backups still open", () => {
    const b = makeBackup(initialState());
    expect(b.startsWith("ZAHRA-BACKUP-1:")).toBe(true);
    expect(readBackup(b)).not.toBeNull();
    expect(readBackup(b.replace("ZAHRA", "BARAKAH"))).not.toBeNull();
    expect(s).not.toContain("BARAKAH");
  });
});
