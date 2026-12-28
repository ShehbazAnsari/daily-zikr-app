// Finding a surah the way people write it: yaseen, yasin or Ya Sin; rehman or
// Rahman; muzammil or Muzzammil; with or without "surah"; or in Arabic letters.
import { SURAH_LIST } from "./data/quran";
import { t } from "./i18n";
import { surahLabel } from "./i18n/names";

export const fold = (s) => s.toLowerCase()
  .replace(/^\s*(surah|surat|sura|soorah)\s+/, "")
  .replace(/[-'’‘`.\s]/g, "")
  .replace(/ee|ii|ey/g, "i").replace(/oo|ou/g, "u").replace(/aa/g, "a").replace(/eh/g, "ah")
  .replace(/([a-z])\1+/g, "$1");
// Arabic without its vowel marks, and Urdu's letters as Arabic's.
export const plainArabic = (s) => s.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\s]/g, "")
  .replace(/[آأإٱ]/g, "ا").replace(/[یى]/g, "ي").replace(/ک/g, "ك").replace(/[ہھۃة]/g, "ه");

const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u093c\u09bc\s'-]/g, "").replace(/^(सूरह|सूरा|সূরা|சூரா|ஸூரா|сура)/, "");

const INDEX = SURAH_LIST.map((x) => ({ x, name: fold(x.name), arabic: plainArabic(x.arabic) }));

export function findSurahs(query) {
  const q = query.trim();
  if (!q) return SURAH_LIST;
  if (/^\d+$/.test(q)) return SURAH_LIST.filter((x) => String(x.n) === q);
  if (/[\u0600-\u06ff]/.test(q)) {
    const a = plainArabic(q.replace(/^\s*(سورۃ|سورة|سورت|سورہ)\s*/, ""));
    const hit = INDEX.filter((i) => i.arabic.includes(a)).map((i) => i.x);
    if (hit.length || !a) return hit;
  }
  // In the letters of the chosen language: "बक़रा", with or without its dots and "सूरह".
  const own = plain(q);
  if (own && !/[a-z]/.test(own)) {
    const hit = SURAH_LIST.filter((x) => plain(surahLabel(x.n)).includes(own));
    if (hit.length) return hit;
  }
  const f = fold(q);
  const low = q.toLowerCase();
  const by = (test) => INDEX.filter(test).map((i) => i.x);
  // Names that begin with it come first ("al" or "an" before them set aside), then names that hold it, then meanings.
  const bare = (n) => n.replace(/^(al|an|ar|as|ash|at|ad|az)/, "");
  // "zzz" folds to one letter: that is not a name.
  const all = f && (f.length > 1 || low.length === 1) ? [...by((i) => i.name.startsWith(f) || bare(i.name).startsWith(f)), ...by((i) => i.name.includes(f))] : [];
  return [...new Set([...all, ...by((i) => i.x.meaning.toLowerCase().includes(low) || t(i.x.meaning).toLowerCase().includes(low))])];
}
