const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Share out the screen height between header, card, title row and tiles.
// big: in Ramadan and Eid a taller card (with Continue reading inside it)
// takes the reading card's place; the tiles give up the height so Home
// still never scrolls.
// tablet: a wider screen (shortest side 600+): the header, card and tiles
// may grow taller, so the page fills the screen instead of leaving a gap.
export function homeLayout(height, insets, big = false, tablet = false) {
  const tabSpace = 68 + Math.max(insets.bottom, 12) + 12; // floating tab bar + gap
  const avail = height - insets.top - tabSpace; // what Home can use
  const bandInner = Math.round(clamp(avail * (big ? 0.29 : 0.34), big ? 132 : 150, tablet ? 300 : 250)); // header below the status bar
  const f = clamp(bandInner / 236, 0.72, tablet ? 1.2 : 1.06); // text scale for header and card
  // The card sits just below the band's gold curve, never over it.
  const overlap = -Math.round(5 * f);
  const cardH = big ? Math.round(clamp(avail * 0.31, 160, tablet ? 250 : 214)) : Math.round(clamp(avail * 0.125, 64, tablet ? 110 : 96));
  const rowH = Math.round(clamp(avail * 0.07, 36, 58));
  const tilesArea = avail - (bandInner - overlap) - cardH - rowH - 6;
  const tileH = Math.floor(clamp((tilesArea - 12) / 2, 76, tablet ? 380 : 200));
  const tf = clamp(tileH / 146, 0.78, tablet ? 1.3 : 1.1); // text scale inside tiles
  const snug = f < 0.8; // the smallest phones: lines closer, so the date stays above the curve
  return { snug, bandH: insets.top + bandInner, f, overlap, cardH, rowH, tileH, tf, tabSpace, fits: 2 * tileH + 12 <= tilesArea + 1 };
}
