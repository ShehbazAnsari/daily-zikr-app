import { homeLayout } from "../src/screens/homeLayout";

// Real phone sizes (points) with their safe areas. Home must fit without scrolling.
const PHONES = [
  ["iPhone SE", 667, { top: 20, bottom: 0 }],
  ["iPhone 13 / 14", 844, { top: 47, bottom: 34 }],
  ["iPhone 13 mini", 812, { top: 50, bottom: 34 }],
  ["iPhone 15 Pro Max", 932, { top: 59, bottom: 34 }],
  ["Small Android", 640, { top: 24, bottom: 0 }],
  ["Pixel 7", 915, { top: 32, bottom: 24 }],
  ["Galaxy S21", 800, { top: 28, bottom: 16 }],
  ["iPhone 13 in Safari", 664, { top: 0, bottom: 0 }],
  ["iPad mini", 1133, { top: 24, bottom: 20 }],
];

describe("Home fits one screen", () => {
  it.each(PHONES)("%s", (_name, height, insets) => {
    const L = homeLayout(height, insets);
    expect(L.fits).toBe(true);
    const used = L.bandH - L.overlap + L.cardH + L.rowH + 2 * L.tileH + 12 + L.tabSpace;
    expect(used).toBeLessThanOrEqual(height);
    expect(L.tileH).toBeGreaterThanOrEqual(96);
  });
});

describe("Home on tablets", () => {
  const insets = { top: 24, bottom: 16 };
  for (const [w, h] of [[800, 1280], [834, 1194], [1024, 1366], [1280, 800]]) {
    it(`${w}x${h}: fills the screen without scrolling`, () => {
      const L = homeLayout(h, insets, false, true);
      expect(L.fits).toBe(true);
      const used = L.bandH - L.overlap + L.cardH + L.rowH + 2 * L.tileH + 12 + L.tabSpace;
      expect(h - used).toBeLessThan(140); // little or no empty gap
    });
  }
});
