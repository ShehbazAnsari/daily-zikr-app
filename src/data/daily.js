// "Ayah of the day": short ayahs, one a day, the same for everyone on a date. Only from the
// Quran: a dua from a hadith never goes under this name.
import { ADHKAR } from "./adhkar";
import { AFFIRMATIONS } from "./mothers";

const MORE = [
  { arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", meaning: "So remember Me; I will remember you. Be grateful to Me and do not deny Me.", ref: "Al-Baqarah 2:152" },
  { arabic: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ", meaning: "When My servants ask you about Me: I am near. I answer the prayer of the one who calls on Me.", ref: "Al-Baqarah 2:186" },
  { arabic: "لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا", meaning: "Do not despair of the mercy of Allah. Allah forgives all sins.", ref: "Az-Zumar 39:53" },
  { arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", meaning: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the Fire.", ref: "Al-Baqarah 2:201" },
  { arabic: "رَّبِّ زِدْنِي عِلْمًا", meaning: "My Lord, increase me in knowledge.", ref: "Taha 20:114" },
  { arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً ۚ إِنَّكَ أَنتَ الْوَهَّابُ", meaning: "Our Lord, do not let our hearts stray after You have guided us. Grant us mercy from You; You are the Giver.", ref: "Al-Imran 3:8" },
  { arabic: "رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ", meaning: "Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will be among the losers.", ref: "Al-A'raf 7:23" },
  { arabic: "رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ", meaning: "My Lord, I am in need of whatever good You send down to me.", ref: "Al-Qasas 28:24" },
  { arabic: "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي", meaning: "My Lord, open my heart for me and make my task easy for me.", ref: "Taha 20:25–26" },
  { arabic: "رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا", meaning: "Our Lord, grant us mercy from You and guide us rightly in our affairs.", ref: "Al-Kahf 18:10" },
  { arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ", meaning: "Whoever relies on Allah, He is enough for him.", ref: "At-Talaq 65:3" },
  { arabic: "وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ", meaning: "Seek help through patience and prayer.", ref: "Al-Baqarah 2:45" },
  { arabic: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ", meaning: "If you are grateful, I will surely give you more.", ref: "Ibrahim 14:7" },
  { arabic: "وَنَحْنُ أَقْرَبُ إِلَيْهِ مِنْ حَبْلِ الْوَرِيدِ", meaning: "We are closer to him than his jugular vein.", ref: "Qaf 50:16" },
];

const isAyah = (a) => /\d+:\d+/.test(a.ref); // surah:ayah

export const DAILY = [
  ...MORE,
  ...AFFIRMATIONS.filter((a) => !a.ref.startsWith("Name")),
  ...ADHKAR.family.map((d) => ({ arabic: d.arabic, meaning: d.meaning, ref: d.source })),
].filter(isAyah);

export function dailyItem(date = new Date()) {
  const start = Date.UTC(2026, 0, 1);
  const day = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000);
  return DAILY[((day % DAILY.length) + DAILY.length) % DAILY.length];
}
