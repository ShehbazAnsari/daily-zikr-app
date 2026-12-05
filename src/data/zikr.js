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

// Zikr counter: the user picks a zikr and a round size.
// Goal choices; 0 means "no limit". Any custom number up to MAX_GOAL is also allowed.
export const GOALS = [33, 100, 200, 500, 1000, 0];
export const MAX_GOAL = 100000;
export const FREE_TARGET = 100; // default goal
export const BEADS = 33; // beads on one loop of the tasbeeh
export const MAX_CUSTOM = 30; // personal duas a user can add

// `title` is a short plain-English name shown in the list,
// `label` how it is said, `meaning` the full translation.
export const ZIKRS = [
  { id: "astaghfirullah", title: "Ask for forgiveness", label: "Astaghfirullah wa atubu ilayh", arabic: "أَسْتَغْفِرُ ٱللَّهَ وَأَتُوبُ إِلَيْهِ", meaning: "I ask Allah to forgive me and I turn back to Him." },
  { id: "subhanallah", title: "Glorify Allah", label: "SubhanAllah", arabic: "سُبْحَانَ ٱللَّهِ", meaning: "Glory be to Allah." },
  { id: "alhamdulillah", title: "Thank Allah", label: "Alhamdulillah", arabic: "ٱلْحَمْدُ لِلَّهِ", meaning: "All praise and thanks are for Allah." },
  { id: "allahuakbar", title: "Allah is the Greatest", label: "Allahu Akbar", arabic: "ٱللَّهُ أَكْبَرُ", meaning: "Allah is the Greatest." },
  { id: "tahlil", title: "Declare one God", label: "La ilaha illallah", arabic: "لَآ إِلَٰهَ إِلَّا ٱللَّهُ", meaning: "There is no god but Allah." },
  { id: "bihamdihi", title: "Glory and praise", label: "SubhanAllahi wa bihamdihi, SubhanAllahil Azim", arabic: "سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِۦ سُبْحَانَ ٱللَّهِ ٱلْعَظِيمِ", meaning: "Glory and praise be to Allah; glory be to Allah, the Most Great." },
  { id: "baqiyat", title: "The four best words", label: "SubhanAllah, Alhamdulillah, La ilaha illallah, Allahu Akbar", arabic: "سُبْحَانَ ٱللَّهِ وَٱلْحَمْدُ لِلَّهِ وَلَآ إِلَٰهَ إِلَّا ٱللَّهُ وَٱللَّهُ أَكْبَرُ", meaning: "Glory be to Allah, all praise is for Allah, there is no god but Allah, and Allah is the Greatest." },
  { id: "salawat", title: "Send blessings on the Prophet ﷺ", label: "Allahumma salli ala Muhammad", arabic: "ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ", meaning: "O Allah, send Your blessings upon Muhammad." },
  { id: "hawqala", title: "Strength comes from Allah", label: "La hawla wa la quwwata illa billah", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ", meaning: "There is no power and no strength except with Allah." },
  { id: "hasbunallah", title: "Trust in Allah", label: "Hasbunallahu wa ni'mal wakeel", arabic: "حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ", meaning: "Allah is enough for us, and He is the best to rely on. (Al-Imran 3:173)" },
  { id: "yunus", title: "Dua of Prophet Yunus (in hardship)", label: "La ilaha illa Anta, Subhanaka, inni kuntu minaz-zalimeen", arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ", meaning: "There is no god but You; glory be to You. I have done wrong. (Al-Anbiya 21:87)" },
  { id: "hayyu", title: "Calling Allah for help", label: "Ya Hayyu Ya Qayyum, bi rahmatika astagheeth", arabic: "يَا حَىُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ", meaning: "O Ever-Living, O Sustainer of all, I call for help through Your mercy." },
  { id: "atina", title: "Good in this life and the next", label: "Rabbana atina fid-dunya hasanah", arabic: "رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْءَاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ", meaning: "Our Lord, give us good in this world and good in the Hereafter, and save us from the Fire. (Al-Baqarah 2:201)" },
  { id: "faqir", title: "Asking Allah for any good", label: "Rabbi inni lima anzalta ilayya min khayrin faqir", arabic: "رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ", meaning: "My Lord, I truly need whatever good You send down to me. (Al-Qasas 28:24)" },
  { id: "ilm", title: "For knowledge", label: "Rabbi zidni ilma", arabic: "رَّبِّ زِدْنِى عِلْمًا", meaning: "My Lord, increase me in knowledge. (Ta-Ha 20:114)" },
  { id: "ighfirli", title: "Short dua for forgiveness", label: "Rabbighfir li", arabic: "رَبِّ ٱغْفِرْ لِى", meaning: "My Lord, forgive me." },
];

export const isZikrId = (id) => ZIKRS.some((z) => z.id === id);

// Built-in list plus the user's own duas.
export const allZikrs = (custom = []) => [...custom, ...ZIKRS];
export const findZikr = (id, custom = []) => allZikrs(custom).find((z) => z.id === id) || ZIKRS[0];
