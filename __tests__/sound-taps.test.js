// Every tap on the counter must be heard, for every sound, at any speed. The player here
// behaves like the phone's own: going back to the start takes a moment, a player that is
// at its end or still ringing makes no new sound, and on Android one that ended and was
// not stopped plays by itself when it is taken back.
import fs from "fs";
import path from "path";

const mockAll = [];
const mockSeek = { ms: 30 };
jest.mock("react-native", () => ({ Platform: { OS: "ios" }, Vibration: { vibrate: jest.fn() } }));
jest.mock("expo-haptics", () => ({}));
jest.mock("../src/webSound", () => ({ loadWebSound: () => {}, playWebSound: () => false }));
jest.mock("expo-audio", () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: () => {
    const p = { volume: 1, isLoaded: true, pos: 0, from: null, on: false, heard: [], stray: 0, len: mockAll.len };
    const now = () => Date.now();
    const at = () => (p.from === null ? p.pos : Math.min(p.len, p.pos + now() - p.from));
    p.play = () => {
      if (at() === 0 && p.from === null && p.volume > 0) p.heard.push(now());
      if (p.from === null) p.from = now();
      p.on = true;
    };
    p.pause = () => { p.pos = at(); p.from = null; p.on = false; };
    p.seekTo = (s) => new Promise((ok) => setTimeout(() => { p.pos = s; if (p.on) { p.from = now(); p.stray += 1; } else p.from = null; ok(); }, mockSeek.ms));
    p.remove = () => {};
    mockAll.push(p);
    return p;
  },
}));
const step = async (ms) => { for (let i = 0; i < ms; i += 5) await jest.advanceTimersByTimeAsync(5); };
const KINDS = ["misbaha", "wood", "stone", "steel", "crystal", "water", "bead", "soft"];

describe("every tap is heard", () => {
  let feel;
  beforeEach(() => { jest.useFakeTimers(); jest.resetModules(); mockAll.length = 0; feel = require("../src/feel"); });
  afterEach(() => jest.useRealTimers());

  it.each(KINDS.flatMap((k) => [[k, 300], [k, 150], [k, 100]]))("%s, a tap every %i ms", async (kind, every) => {
    mockAll.len = feel.RINGS[kind];
    feel.readySound(kind);
    await step(6000);
    const t0 = [];
    for (let i = 0; i < 99; i++) { t0.push(Date.now()); feel.playSound(kind); await step(every); }
    await step(1500);
    const heard = mockAll.flatMap((p) => p.heard).sort((a, b) => a - b);
    expect(heard).toHaveLength(99);
    expect(Math.max(...heard.map((h, i) => h - t0[i]))).toBe(0); // at once, not a moment later
    expect(mockAll.reduce((n, p) => n + p.stray, 0)).toBe(0); // and none by itself
  });
  it("faster than any finger: still not one is lost", async () => {
    mockAll.len = feel.RINGS.steel;
    feel.readySound("steel");
    await step(6000);
    for (let i = 0; i < 40; i++) { feel.playSound("steel"); await step(60); }
    await step(1500);
    expect(mockAll.flatMap((p) => p.heard)).toHaveLength(40);
  });
  it("the ringing times are those of the files", () => {
    KINDS.concat("chime").forEach((k) => {
      const dir = path.join(__dirname, "../assets/sounds");
      fs.readdirSync(dir).filter((f) => f.replace(/\d?\.wav$/, "") === k).forEach((f) => {
        const b = fs.readFileSync(path.join(dir, f));
        const ms = ((b.length - 44) / b.readUInt32LE(28)) * 1000;
        expect([f, Math.abs(ms - feel.RINGS[k]) < 40]).toEqual([f, true]);
      });
    });
  });
});
