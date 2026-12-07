const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Share out the screen height between header, card, title row and tiles.
// big: Ramadan and Eid swap the reading card for a taller one; the tiles
// give up the height so Home still never scrolls.
export function homeLayout(height, insets, big = false) {
  const tabSpace = 68 + Math.max(insets.bottom, 12) + 12; // floating tab bar + gap
  const avail = height - insets.top - tabSpace; // what Home can use
  const bandInner = Math.round(clamp(avail * 0.34, 150, 250)); // header below the status bar
  const f = clamp(bandInner / 236, 0.72, 1.06); // text scale for header and card
  const overlap = Math.round(36 * f);
  const cardH = big ? Math.round(clamp(avail * 0.26, 132, 200)) : Math.round(clamp(avail * 0.125, 64, 96));
  // In Ramadan the title row becomes a tappable Continue-reading bar.
  const rowH = big ? Math.round(clamp(avail * 0.08, 50, 60)) : Math.round(clamp(avail * 0.07, 36, 58));
  const tilesArea = avail - (bandInner - overlap) - cardH - rowH - 6;
  const tileH = Math.floor(clamp((tilesArea - 12) / 2, 76, 200));
  const tf = clamp(tileH / 146, 0.78, 1.1); // text scale inside tiles
  return { bandH: insets.top + bandInner, f, overlap, cardH, rowH, tileH, tf, tabSpace, fits: 2 * tileH + 12 <= tilesArea + 1 };
}
