// Arabic is written in Uthmani script with full harakat and shown in the
// Amiri Quran font. Quranic phrases are given with their ayah reference.

export const BISMILLAH = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

export const MOTHERS_DUA = {
  arabic: "رَبِّ هَبْ لِى مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ ٱلدُّعَآءِ",
  meaning: "My Lord, grant me from Yourself a good offspring. Indeed, You hear every prayer.",
  ref: "Al-Imran 3:38",
};

export const MASHAALLAH = "مَا شَآءَ ٱللَّهُ";

// Tasbeeh-e-Fatima: 33 + 33 + 34
export const FATIMA_PHASES = [
  { id: "subhanallah", label: "SubhanAllah", arabic: "سُبْحَانَ ٱللَّهِ", meaning: "Glory be to Allah", limit: 33 },
  { id: "alhamdulillah", label: "Alhamdulillah", arabic: "ٱلْحَمْدُ لِلَّهِ", meaning: "All praise is for Allah", limit: 33 },
  { id: "allahuakbar", label: "Allahu Akbar", arabic: "ٱللَّهُ أَكْبَرُ", meaning: "Allah is the Greatest", limit: 34 },
];

// Free counter: one round is 100 counts
export const FREE_TARGET = 100;

export const ZIKRS = [
  { id: "astaghfirullah", label: "Astaghfirullah", arabic: "أَسْتَغْفِرُ ٱللَّهَ", meaning: "I seek forgiveness from Allah" },
  { id: "subhanallah", label: "SubhanAllah", arabic: "سُبْحَانَ ٱللَّهِ", meaning: "Glory be to Allah" },
  { id: "alhamdulillah", label: "Alhamdulillah", arabic: "ٱلْحَمْدُ لِلَّهِ", meaning: "All praise is for Allah" },
  { id: "allahuakbar", label: "Allahu Akbar", arabic: "ٱللَّهُ أَكْبَرُ", meaning: "Allah is the Greatest" },
  { id: "tahlil", label: "La ilaha illallah", arabic: "لَآ إِلَٰهَ إِلَّا ٱللَّهُ", meaning: "There is no god but Allah" },
  { id: "bihamdihi", label: "SubhanAllahi wa bihamdihi", arabic: "سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِۦ", meaning: "Glory and praise be to Allah" },
  {
    id: "yunus",
    label: "La ilaha illa Anta Subhanaka",
    arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ",
    meaning: "There is no god but You; glory be to You. I have been among the wrongdoers. (Al-Anbiya 21:87)",
  },
  { id: "hasbunallah", label: "Hasbunallahu wa ni'mal wakeel", arabic: "حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ", meaning: "Allah is enough for us, and He is the best Guardian. (Al-Imran 3:173)" },
  { id: "hawqala", label: "La hawla wa la quwwata illa billah", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ", meaning: "There is no power and no strength except with Allah" },
  {
    id: "faqir",
    label: "Rabbi inni lima anzalta",
    arabic: "رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
    meaning: "My Lord, I am in need of whatever good You send down to me. (Al-Qasas 28:24)",
  },
  { id: "ilm", label: "Rabbi zidni ilma", arabic: "رَّبِّ زِدْنِى عِلْمًا", meaning: "My Lord, increase me in knowledge. (Ta-Ha 20:114)" },
  { id: "salawat", label: "Salawat", arabic: "ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ", meaning: "O Allah, send blessings upon Muhammad" },
];

export const isZikrId = (id) => ZIKRS.some((z) => z.id === id);
