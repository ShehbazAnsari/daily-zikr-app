// What an older phone showed that the browser never did: the first taps silent
// after changing the sound, and no location on the first try.
import fs from "fs";
import path from "path";
import { findMe } from "../src/findMe";
import { colsFor } from "../src/sheetGrid";
import { BEAD_STYLES } from "../src/data/beads";
import { NAMAZ_STEPS } from "../src/data/namaz";

// A phone whose players make no sound the first time they are played, and need
// `load` ms before they can play at all.
const made = [];
const mockLoad = { ms: 300 };
const mockMade = made;
jest.mock("react-native", () => ({ Platform: { OS: "android" }, Vibration: { vibrate: jest.fn() } }), { virtual: false });
jest.mock("expo", () => ({ requireOptionalNativeModule: () => null })); // as in Expo Go: the usual players
jest.mock("expo-haptics", () => ({}));
jest.mock("../src/webSound", () => ({ loadWebSound: () => {}, playWebSound: () => false }));
jest.mock("expo-audio", () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: (src) => {
    const born = Date.now();
    const p = { volume: 1, plays: 0, heard: 0, removed: false,
      get isLoaded() { return Date.now() - born >= mockLoad.ms; },
      play() { if (p.removed) throw new Error("gone"); p.plays += 1; if (p.isLoaded && p.plays > 1 && p.volume > 0) p.heard += 1; },
      pause() {}, seekTo: () => Promise.resolve(), remove() { p.removed = true; } };
    mockMade.push(p);
    return p;
  },
}));

const tick = async (ms) => { for (let i = 0; i < ms; i += 20) await jest.advanceTimersByTimeAsync(20); };
const heard = () => made.reduce((n, p) => n + p.heard, 0);

describe("bead sounds on a slow phone", () => {
  let feel;
  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetModules();
    made.length = 0;
    feel = require("../src/feel");
  });
  afterEach(() => jest.useRealTimers());

  it("after the sound is made ready, the very first taps are all heard", async () => {
    feel.readySound("wood");
    await tick(2500);
    expect(heard()).toBe(0); // getting ready is never heard
    for (let i = 0; i < 5; i++) { feel.playSound("wood"); await tick(120); }
    expect(heard()).toBe(5);
  });
  it("in the sound panel, each sound is heard the moment it is picked", async () => {
    const all = ["misbaha", "wood", "stone", "water", "bead", "soft"];
    feel.readySamples(all);
    await tick(5000);
    for (const [i, k] of all.entries()) { feel.playSound(k); await tick(200); expect(heard()).toBe(i + 1); }
  });
  it("a sound picked and tapped straight away, while its other players get ready, never goes silent", async () => {
    feel.readySamples(["stone"]);
    await tick(1500);
    feel.playSound("stone"); feel.readySound("stone");
    for (let i = 0; i < 12; i++) { await tick(100); feel.playSound("stone"); }
    expect(heard()).toBe(13);
  });
  it("a tap that comes before anything is ready is heard a moment later, not lost", async () => {
    feel.readySound("water"); feel.playSound("water");
    await tick(1500);
    expect(heard()).toBe(1);
  });
  it("closing the panel gives back every player but the chosen one", async () => {
    feel.readySamples(["misbaha", "wood", "stone"]); feel.readySound("wood");
    await tick(5000);
    feel.keepOnly("wood");
    expect(made.filter((p) => !p.removed)).toHaveLength(5); // four beads and the chime
    feel.playSound("wood"); expect(heard()).toBe(1);
  });
  it("closing the panel while players are still loading breaks nothing", async () => {
    feel.readySamples(["misbaha", "wood", "stone"]);
    await tick(100); feel.keepOnly("off"); await tick(4000);
    feel.playSound("misbaha"); await tick(1500);
    expect(heard()).toBe(0 + made.filter((p) => !p.removed).reduce((n, p) => n + p.heard, 0));
  });
});

describe("location on the first try", () => {
  const spot = { coords: { latitude: 19.07, longitude: 72.87 } };
  const phone = (o = {}) => ({
    Accuracy: { Low: 2, Balanced: 3, High: 4 },
    getForegroundPermissionsAsync: async () => ({ status: "undetermined" }),
    requestForegroundPermissionsAsync: async () => ({ status: "granted" }),
    hasServicesEnabledAsync: async () => true,
    enableNetworkProviderAsync: async () => {},
    getLastKnownPositionAsync: async () => null,
    getCurrentPositionAsync: async () => spot,
    watchPositionAsync: async () => ({ remove() {} }),
    ...o,
  });
  const quick = { timeout: 300, gap: 5 };
  it("keeps asking when the phone says it has no location yet", async () => {
    let n = 0;
    const L = phone({ getCurrentPositionAsync: async () => { n += 1; if (n < 3) throw new Error("Current location is unavailable"); return spot; } });
    expect(await findMe(L, quick)).toEqual({ lat: 19.07, lon: 72.87 });
    expect(n).toBe(3);
  });
  it("takes the answer from listening when asking hangs, and stops listening", async () => {
    let off = 0;
    const L = phone({ getCurrentPositionAsync: () => new Promise(() => {}), watchPositionAsync: async (o, cb) => { setTimeout(() => cb(spot), 30); return { remove() { off += 1; } }; } });
    expect(await findMe(L, quick)).toEqual({ lat: 19.07, lon: 72.87 });
    expect(off).toBe(1);
  });
  it("uses a recent known spot at once", async () => {
    const cur = jest.fn();
    expect(await findMe(phone({ getLastKnownPositionAsync: async () => spot, getCurrentPositionAsync: cur }), quick)).toEqual({ lat: 19.07, lon: 72.87 });
    expect(cur).not.toHaveBeenCalled();
  });
  it("offers to turn location on, and says so when it stays off", async () => {
    let on = false;
    expect(await findMe(phone({ hasServicesEnabledAsync: async () => on, enableNetworkProviderAsync: async () => { on = true; } }), quick)).toEqual({ lat: 19.07, lon: 72.87 });
    expect(await findMe(phone({ hasServicesEnabledAsync: async () => false, enableNetworkProviderAsync: async () => { throw new Error("no"); } }), quick)).toEqual({ why: "off" });
  });
  it("refused, or nothing at all, ends with a reason and never hangs", async () => {
    expect(await findMe(phone({ requestForegroundPermissionsAsync: async () => ({ status: "denied" }) }), quick)).toEqual({ why: "denied" });
    expect(await findMe(phone({ getCurrentPositionAsync: async () => { throw new Error("x"); } }), quick)).toEqual({ why: "none" });
  });
});

describe("the background and the headers", () => {
  it("are pictures: no page-wide drawing is painted again each time a page opens", () => {
    const s = fs.readFileSync(path.join(__dirname, "..", "src/components/Pattern.js"), "utf8");
    const page = s.slice(s.indexOf("function Flowers"), s.indexOf("function Lattice"));
    expect(page).not.toContain("<Svg");
    const band = s.split("export function HeaderBand")[1];
    expect(band).not.toMatch(/SvgPattern|RadialGradient/);
    expect(band).toContain("height={height + 4 - top}"); // only the curve at the foot
  });
});

describe("the first tap after the app opens", () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  it("tabs are drawn in pieces that give way to a finger, and show their own colours until then", () => {
    const nav = read("navigation/AppNavigator.js");
    expect(nav).toContain("startTransition(() => setReady(true))");
    expect(nav).toContain("if (!ready) return <TabShell name={props.route.name} />");
    expect(nav).toContain("asTab(HomeScreen, true)");
    expect(read("src/components/SwipeBack.js")).toContain("startTransition(() => setReady(true))");
  });
  it("one and the same touch moves the highlight and opens the tab", () => {
    const bar = read("src/components/TabBar.js");
    expect(bar).toMatch(/slide\.value = withSpring\(i, SPRING\);\s*runOnJS\(onPress\)\(i, true\);/);
    expect(bar).toMatch(/lifted\.current < ECHO_MS\) return;/);
  });
  it("the highlight answers on the UI thread and never takes the touch", () => {
    const bar = read("src/components/TabBar.js");
    expect(bar).toMatch(/Gesture\.Manual\(\)/);
    expect(bar).not.toMatch(/manager\.activate/);
    expect(bar).toMatch(/opened\(route\.name\);\s*navigation\.navigate/);
  });
});

describe("two tabs instead of a long page", () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  it("sound, beads and namaz each have their two tabs", () => {
    ["src/components/FeelSheet.js", "src/components/BeadSheet.js", "src/screens/NamazGuideScreen.js"].forEach((f) => expect(read(f)).toMatch(/<Tabs /));
  });
  it("the guide splits where the after-prayer part begins, and loses no step", () => {
    const cut = NAMAZ_STEPS.findIndex((x) => x.section);
    expect(cut).toBeGreaterThan(5);
    expect(NAMAZ_STEPS.filter((x) => x.section)).toHaveLength(1);
    expect(NAMAZ_STEPS.length - cut).toBeGreaterThan(2);
  });
  it("on every phone the stones take three rows at most", () => {
    [280, 320, 350, 390, 580].forEach((w) => expect(Math.ceil((BEAD_STYLES.length + 1) / colsFor(w))).toBeLessThanOrEqual(3));
  });
});
