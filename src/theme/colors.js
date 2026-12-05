// Colour system for the whole app.
// Every screen reads its colours from here so day / night stays consistent.

export const gold = {
  base: "#C9A24D",
  soft: "#E7D3A1",
  bright: "#E9C877",
  deep: "#8A6A2B",
};

// Main app (Home, Quran list, Settings)
export const palettes = {
  day: {
    mode: "day",
    bg: "#F7F3E8",
    band: "#0F3D33",
    card: "#FFFDF7",
    cardBorder: "#E6D3A3",
    ink: "#0F3D33",
    sub: "#6B6A5E",
    goldText: "#8A6A2B",
    track: "#EFE6D0",
    rule: "#E2CF9F",
    pattern: "#C9A24D",
    patternOpacity: 0.24,
    nav: "#0F3D33",
    navIdle: "#A9C7BC",
    statusBar: "light",
    // Home section tiles
    tiles: {
      yaseen: { bg: "#0F3D33", border: "#2F6656", title: "#F7F3E8", sub: "#A9C7BC", art: "#C9A24D" },
      mulk: { bg: "#173F4B", border: "#33626F", title: "#F7F3E8", sub: "#A9C3CB", art: "#C9A24D" },
      tasbeeh: { bg: "#0B2230", border: "#2A4A5C", title: "#F7F3E8", sub: "#B9CBD3", art: "#C9A24D", number: "#E7D3A1" },
      mothers: { bg: "#F6E3E1", border: "#EAC5C4", title: "#5A3E36", sub: "#8C5F62", art: "#B76E79", number: "#93505B" },
    },
  },
  night: {
    mode: "night",
    bg: "#0A1A17",
    band: "#06231D",
    card: "#12302A",
    cardBorder: "#2C5247",
    ink: "#F3ECD9",
    sub: "#A9BDB5",
    goldText: "#D8B866",
    track: "#1E3F37",
    rule: "#2C5247",
    pattern: "#C9A24D",
    patternOpacity: 0.16,
    nav: "#12302A",
    navIdle: "#8FB0A5",
    statusBar: "light",
    // At night every tile stays in the emerald family so nothing clashes
    // with the green background; each keeps its own accent.
    tiles: {
      yaseen: { bg: "#123A31", border: "#2F6656", title: "#F3ECD9", sub: "#A9C7BC", art: "#C9A24D" },
      mulk: { bg: "#0F3430", border: "#2E5C55", title: "#F3ECD9", sub: "#9FC3BC", art: "#C9A24D" },
      tasbeeh: { bg: "#16352E", border: "#3A6457", title: "#F3ECD9", sub: "#B3C8BF", art: "#E9C877", number: "#E9C877" },
      mothers: { bg: "#1A3029", border: "#5C4248", title: "#F3E3E0", sub: "#D7B3B8", art: "#D99AA4", number: "#E7B1BA" },
    },
  },
};

// Expecting mothers section: rose by day, soft cocoa by night
export const motherPalettes = {
  day: {
    bg: "#FAF1EC",
    arch: "#F3DCD8",
    card: "#FFFFFF",
    border: "#EED3D1",
    ink: "#5A3E36",
    sub: "#8C5F62",
    rose: "#B76E79",
    badge: "#F3DCD8",
    badgeInk: "#93505B",
    arabic: "#A9833A",
    nav: "#5A3E36",
    navIdle: "#E0BDB8",
    navActive: "#F5C9CF",
    statusBar: "dark",
  },
  night: {
    bg: "#1C1315",
    arch: "#2A1C20",
    card: "#2A1D21",
    border: "#4A3036",
    ink: "#F3E3E0",
    sub: "#CDA9AD",
    rose: "#D99AA4",
    badge: "#3A262B",
    badgeInk: "#F1C4CB",
    arabic: "#D8B866",
    nav: "#2A1D21",
    navIdle: "#C9A7AB",
    navActive: "#F5C9CF",
    statusBar: "light",
  },
};

// Tasbeeh: always a night-sky theme; night mode only deepens it
export const tasbeehPalettes = {
  day: { skyTop: "#14344A", skyBottom: "#081822", button: "#12324A", nav: "#0F2C3E" },
  night: { skyTop: "#0D2433", skyBottom: "#050F16", button: "#0F2A3D", nav: "#0B2231" },
};

// Every surah gets its own shade, taken from the colour of its mushaf pages
// (Maryam's pages are pink, Yusuf's aqua, Yaseen's mint and so on).
export const surahColors = {
  yaseen: { day: { tint: "#DBEBCF", accent: "#4F7D47", soft: "#EEF5E7" }, night: { tint: "#1B2E22", accent: "#9CC58F", soft: "#13221A" } },
  mulk: { day: { tint: "#F4ECD3", accent: "#9A7A2E", soft: "#FAF5E6" }, night: { tint: "#2E2817", accent: "#E0C47A", soft: "#1E1B10" } },
  fatiha: { day: { tint: "#F3EFD8", accent: "#9C8545", soft: "#FBF9EE" }, night: { tint: "#2B281B", accent: "#DCCB8E", soft: "#1C1A12" } },
  luqman: { day: { tint: "#DBE9D0", accent: "#5B7F4E", soft: "#EEF5E8" }, night: { tint: "#1C2D20", accent: "#A6C996", soft: "#132017" } },
  maryam: { day: { tint: "#FCD4E2", accent: "#B85C82", soft: "#FDEBF2" }, night: { tint: "#33202A", accent: "#F0A8C4", soft: "#22151C" } },
  yusuf: { day: { tint: "#D4F2F6", accent: "#2F8A96", soft: "#EAF9FB" }, night: { tint: "#162C31", accent: "#8DD6E0", soft: "#0F1F23" } },
  inshiqaq: { day: { tint: "#F5F1CF", accent: "#9A8C2E", soft: "#FBF9E6" }, night: { tint: "#2C2A16", accent: "#DED38A", soft: "#1D1C0F" } },
};
