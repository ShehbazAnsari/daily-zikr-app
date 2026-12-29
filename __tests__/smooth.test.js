jest.mock("react-native", () => ({ Platform: { OS: "ios" }, FlatList: "FlatList", ScrollView: "ScrollView" }));
jest.mock("react-native-gesture-handler", () => ({ Gesture: {}, GestureDetector: "GestureDetector" }));
jest.mock("react-native-reanimated", () => ({ __esModule: true, default: { View: "View" }, Easing: { out: (f) => f, cubic: 0 } }));
const fs = require("fs");
const path = require("path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
import { shouldClose } from "../src/components/PullDown";
import { loadWebSound, playWebSound, webContext } from "../src/webSound";

describe("panels close with a pull from anywhere", () => {
  it("a long pull or a quick flick closes, a small slow one does not", () => {
    expect(shouldClose(120, 0)).toBe(true);
    expect(shouldClose(40, 900)).toBe(true);
    expect(shouldClose(45, 200)).toBe(false);
    expect(shouldClose(5, 3000)).toBe(false); // a tap that trembled
  });
  it("every list inside a panel is one the panel knows about", () => {
    ["BeadSheet", "FeelSheet", "ParaSheet", "QazaCard", "QuranIndex", "WeekReport"].forEach((f) => {
      const s = read(`src/components/${f}.js`);
      expect([f, /<(ScrollView|FlatList)[\s>]/.test(s)]).toEqual([f, false]);
      expect(s).toMatch(/<Sheet(Scroll|List)/);
    });
    ["PrayerScreen", "TasbeehScreen"].forEach((f) => {
      const s = read(`src/screens/${f}.js`);
      expect([f, /<ScrollView[\s>]/.test(s.slice(s.indexOf("<Sheet tone")))]).toEqual([f, false]);
    });
  });
});

describe("a tasbeeh tap draws only what changed", () => {
  const s = read("src/screens/TasbeehScreen.js");
  it("beads and glow move without a redraw, closed panels are not drawn", () => {
    expect(s).toContain("mala.current?.pull()");
    expect(s).not.toContain("setTick");
    expect(s).not.toContain("setRipples");
    ["OpenBeadSheet", "OpenZikrSheet", "OpenGoalSheet", "OpenFeelSheet"].forEach((k) => expect(s).toContain(`<${k}`));
  });
  it("hidden tabs, the navigation and the app's root stand still", () => {
    expect(read("navigation/AppNavigator.js")).toContain("<HoldWhileAway active={focused} near={chosen}>");
    ["navigation/AppNavigator.js", "src/components/TabBar.js"].forEach((f) => expect(read(f)).not.toContain("useApp()"));
    expect(read("App.js")).toContain("useLook()");
  });
});

describe("bead sounds in the browser", () => {
  it("are read once, then every tap plays from memory; a missing one falls back", async () => {
    let started = 0;
    webContext(() => ({ state: "running", destination: {}, decodeAudioData: (b, ok) => ok({ b }), createGain: () => ({ gain: {}, connect() {} }), createBufferSource: () => ({ connect() {}, start: () => started++ }) }));
    const get = jest.fn(async (u) => (u === "bad" ? Promise.reject(new Error("no")) : { arrayBuffer: async () => new ArrayBuffer(2) }));
    loadWebSound("a", get);
    loadWebSound("a", get);
    loadWebSound("bad", get);
    global.fetch = get;
    await new Promise((r) => setTimeout(r, 5));
    expect(get).toHaveBeenCalledTimes(2);
    for (let i = 0; i < 40; i++) expect(playWebSound("a")).toBe(true);
    expect(started).toBe(40);
    expect(playWebSound("bad")).toBe(false);
    expect(playWebSound("not loaded yet", 1)).toBe(false); // the usual player takes this tap
  });
});

describe("pages open and close at once", () => {
  const all = ["Adhkar", "Sunnah", "Names", "NamazGuide", "Zakat", "MotherTool", "Duas", "Mothers", "Home", "Quran", "Prayer", "Deeds", "Settings", "Ramadan"];
  it("nothing on a page fades in: the page itself slides, and what is on it is simply there", () => {
    all.forEach((f) => expect([f, /entering=/.test(read(`src/screens/${f}Screen.js`))]).toEqual([f, false]));
  });
  it("a press acts first, the phone's knock comes after", () => {
    const s = read("src/components/PressableScale.js");
    expect(s.indexOf("onPress(e)")).toBeLessThan(s.indexOf("Haptics.selectionAsync()"));
  });
});

test("a coloured picture never goes through the browser's filter: only Tinted may colour one", () => {
  const f = require("fs"); const p = require("path");
  const walk = (d) => f.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(p.join(d, e.name)) : [p.join(d, e.name)]));
  const bad = walk(p.join(__dirname, "../src")).filter((x) => x.endsWith(".js") && !x.endsWith("Tinted.js") && /<Image\b[^>]*tintColor/.test(f.readFileSync(x, "utf8")));
  expect(bad).toEqual([]);
});

describe("the tasbeeh sky lets the phone rest", () => {
  const src = (f) => require("fs").readFileSync(`${__dirname}/../${f}`, "utf8");
  it("what drifts slowly moves on in the same few frames; only birds passing by use every frame", () => {
    expect(Number(src("src/loops.js").match(/CALM = (\d+)/)[1])).toBeLessThanOrEqual(30);
    const sky = src("src/components/TasbeehSky.js");
    const show = sky.slice(sky.indexOf("export default memo(function TasbeehSky"), sky.indexOf("// The place the weather belongs to"));
    expect(show.match(/clock=\{clock\}/g)).toHaveLength(3); // rain and snow, the drawn scenes, the birds
    expect(show.match(/clock=\{calm\}/g).length).toBeGreaterThanOrEqual(3);
  });
});

it("a picture is never made faint itself, only the plain box around it", () => {
  const fs = require("fs");
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith(".js") ? [`${d}/${e.name}`] : []));
  const bad = walk(`${__dirname}/../src`).filter((f) => /<(Image|Tinted)\b[^>]*opacity/.test(fs.readFileSync(f, "utf8")));
  expect(bad).toEqual([]);
});

test("a panel pulled by its top closes even when its list opened further down", () => {
  const s = require("fs").readFileSync(require("path").join(__dirname, "../src/components/PullDown.js"), "utf8");
  expect(s).toContain("held.value = touched.value;");
  expect(s.match(/held\.value && scrollY\.value > 1/g)).toHaveLength(2); // only a pull that began on the list waits for it
});
