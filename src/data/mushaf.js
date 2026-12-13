// Generated: the full Quran (13-line Indo-Pak script with colour-coded tajweed).
// 849 pages (the pictures are in mushafSource.js). pageNo(i) is the number printed on the page.
// SURAH_START[n - 1] and JUZ_START[n - 1] are the page index where surah n / juz n begins
// (found from the surah headers and the juz names printed at the top of each page).

export const MUSHAF_TOTAL = 849;

// The first two pages are the colour guide to the tajweed rules; Al-Fatiha is on the third.
export const GUIDE_PAGES = 2;
export const pageNo = (i) => i + 2;
export const SURAH_START = [2, 3, 68, 106, 147, 177, 209, 246, 260, 288, 308, 328, 346, 355, 364, 372, 393, 408, 425, 435, 449, 462, 477, 487, 501, 511, 525, 537, 552, 562, 571, 577, 581, 595, 603, 611, 618, 628, 635, 647, 659, 668, 677, 686, 691, 697, 704, 710, 716, 721, 725, 729, 732, 736, 740, 745, 750, 757, 761, 766, 770, 773, 775, 777, 780, 783, 787, 790, 794, 797, 800, 803, 806, 808, 811, 813, 816, 819, 820, 822, 824, 825, 826, 828, 829, 830, 831, 832, 833, 835, 836, 837, 838, 838, 839, 839, 840, 840, 841, 842, 843, 843, 844, 844, 844, 845, 845, 846, 846, 846, 847, 847, 847, 848];
export const JUZ_START = [2, 29, 57, 85, 113, 141, 169, 197, 225, 253, 281, 309, 337, 365, 393, 421, 449, 477, 505, 533, 559, 587, 613, 641, 667, 697, 727, 757, 787, 819];

// 1 when the surah's header is at the very top of its first page (nothing of the surah before it on that page).
export const SURAH_AT_TOP = [0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0];

const lastAtOrBefore = (arr, i) => {
  let k = 0;
  for (let j = 0; j < arr.length; j++) if (arr[j] <= i) k = j;
  return k;
};
// The surah and juz a page belongs to (the one in force at the top of the page; on the guide pages, the first).
export const surahAt = (i) => lastAtOrBefore(SURAH_START, i) + 1;
export const juzAt = (i) => lastAtOrBefore(JUZ_START, i) + 1;
// Where a first reading starts: Al-Fatiha, after the colour guide.
export const FIRST_READ_PAGE = 2;
export const isGuidePage = (i) => i < GUIDE_PAGES;

// Every surah on a page, in order: the one running at the top, then any that begin on it.
export function surahsOn(i) {
  if (i < GUIDE_PAGES) return [];
  const out = [];
  for (let n = 1; n <= 114; n++) {
    const st = SURAH_START[n - 1];
    const end = n < 114 ? SURAH_START[n] - (SURAH_AT_TOP[n] ? 1 : 0) : MUSHAF_TOTAL - 1;
    if (st <= i && i <= end) out.push(n);
  }
  return out.length ? out : [surahAt(i)];
}
// Pages of a juz: first and last page index.
export const juzRange = (n) => [JUZ_START[n - 1], n < 30 ? JUZ_START[n] - 1 : MUSHAF_TOTAL - 1];
