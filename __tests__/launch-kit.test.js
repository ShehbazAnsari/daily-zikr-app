const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
import { SUPPORT_EMAIL, PRIVACY_URL, mailtoLink } from "../src/contact";

const LOCALES = ["en-US", "hi-IN", "ur", "ar", "bn-BD", "id", "ms", "tr-TR", "fa", "fr-FR", "ru-RU", "sw", "es-ES", "de-DE", "ta-IN"];

describe("contact and privacy", () => {
  it("one support email everywhere", () => {
    expect(SUPPORT_EMAIL).toBe("shehbaz2499@gmail.com");
    expect(read("PRIVACY.md")).toContain(SUPPORT_EMAIL);
    expect(read("PRIVACY.md")).not.toContain("[YOUR EMAIL]");
    expect(read("store/PLAY_CONSOLE_GUIDE.md")).toContain(SUPPORT_EMAIL);
    expect(mailtoLink("Barakah")).toBe("mailto:shehbaz2499@gmail.com?subject=Barakah");
    expect(PRIVACY_URL).toBe("https://barakah-privacy.netlify.app");
    expect(read("store/PLAY_CONSOLE_GUIDE.md")).not.toContain("blob/master/PRIVACY.md");
  });
  it("Settings lets people write to us and read the policy", () => {
    const s = read("src/screens/SettingsScreen.js");
    expect(s).toContain("mailtoLink(");
    expect(s).toContain("Linking.openURL(PRIVACY_URL)");
  });
});

describe("Play listing in 15 languages", () => {
  it.each(LOCALES)("%s has every text within Play's limits", (loc) => {
    const f = (n) => read(`store/play/${loc}/${n}`).trim();
    expect(f("title.txt").length).toBeLessThanOrEqual(30);
    expect(f("short_description.txt").length).toBeLessThanOrEqual(80);
    const full = f("full_description.txt");
    expect(full.length).toBeGreaterThan(800);
    expect(full.length).toBeLessThanOrEqual(4000);
    expect(full).toContain("shehbaz2499@gmail.com");
    expect(f("changelogs/1.txt").length).toBeLessThanOrEqual(500);
  });
});
