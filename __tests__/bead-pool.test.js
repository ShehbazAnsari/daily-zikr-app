// Android's own small player for the bead sounds: every tap is one "play", at once.
const mockPlayed = [];
const mockPool = { load: jest.fn((f) => f.startsWith("assets_sounds_")), play: jest.fn((f, v) => { mockPlayed.push([f, v]); return true; }) };
const mockHas = { pool: true };
const mockMade = { n: 0 };
jest.mock("react-native", () => ({ Platform: { OS: "android" }, Vibration: { vibrate: jest.fn() }, Image: { resolveAssetSource: () => ({ uri: "assets_sounds_x" }) } }));
jest.mock("expo", () => ({ requireOptionalNativeModule: () => (mockHas.pool ? mockPool : null) }));
jest.mock("expo-haptics", () => ({}));
jest.mock("../src/webSound", () => ({ loadWebSound: () => {}, playWebSound: () => false }));
jest.mock("expo-audio", () => ({ setAudioModeAsync: () => Promise.resolve(), createAudioPlayer: () => { mockMade.n += 1; return { isLoaded: true, play() {}, pause() {}, seekTo: async () => {}, remove() {} }; } }));

beforeEach(() => { jest.resetModules(); mockPlayed.length = 0; mockMade.n = 0; });
test("200 taps in a row, 200 sounds, and no big player is made", () => {
  const feel = require("../src/feel");
  feel.readySound("misbaha");
  for (let i = 0; i < 200; i++) feel.tapFeel({ sound: "misbaha", haptic: "light" });
  expect(mockPlayed).toHaveLength(200);
  expect(mockPlayed.every(([, v]) => v > 0)).toBe(true);
  expect(mockMade.n).toBe(0);
});
test("sound off stays silent; without the small player the usual one does it", () => {
  let feel = require("../src/feel");
  feel.tapFeel({ sound: "off", haptic: "off" });
  expect(mockPlayed).toHaveLength(0);
  jest.resetModules();
  mockHas.pool = false;
  feel = require("../src/feel");
  feel.readySound("misbaha");
  expect(mockMade.n).toBeGreaterThan(0);
  mockHas.pool = true;
});
