// Generated list of surahs and their mushaf page images.
// Pages are WebP, ordered first to last (the reader shows them right-to-left like a mushaf).

export const SURAHS = {
  yaseen: {
    id: "yaseen",
    name: "Surah Yaseen",
    arabic: "يسٓ",
    number: "٣٦",
    note: "Morning recitation",
    group: "daily",
    pages: [
      require("../../assets/pages/yaseen/01.webp"),
      require("../../assets/pages/yaseen/02.webp"),
      require("../../assets/pages/yaseen/03.webp"),
      require("../../assets/pages/yaseen/04.webp"),
      require("../../assets/pages/yaseen/05.webp"),
      require("../../assets/pages/yaseen/06.webp"),
      require("../../assets/pages/yaseen/07.webp"),
      require("../../assets/pages/yaseen/08.webp"),
    ],
  },
  mulk: {
    id: "mulk",
    name: "Surah Mulk",
    arabic: "الملك",
    number: "٦٧",
    note: "Before sleep",
    group: "daily",
    pages: [
      require("../../assets/pages/mulk/01.webp"),
      require("../../assets/pages/mulk/02.webp"),
      require("../../assets/pages/mulk/03.webp"),
      require("../../assets/pages/mulk/04.webp"),
    ],
  },
  fatiha: {
    id: "fatiha",
    name: "Surah Al-Fatiha",
    arabic: "الفاتحة",
    number: "١",
    note: "General blessings and protection",
    group: "mothers",
    pages: [
      require("../../assets/pages/fatiha/01.webp"),
    ],
  },
  luqman: {
    id: "luqman",
    name: "Surah Luqman",
    arabic: "لقمان",
    number: "٣١",
    note: "Wisdom and good upbringing",
    group: "mothers",
    pages: [
      require("../../assets/pages/luqman/01.webp"),
      require("../../assets/pages/luqman/02.webp"),
      require("../../assets/pages/luqman/03.webp"),
      require("../../assets/pages/luqman/04.webp"),
      require("../../assets/pages/luqman/05.webp"),
      require("../../assets/pages/luqman/06.webp"),
      require("../../assets/pages/luqman/07.webp"),
    ],
  },
  maryam: {
    id: "maryam",
    name: "Surah Maryam",
    arabic: "مريم",
    number: "١٩",
    note: "Traditionally recited for an easy birth",
    group: "mothers",
    pages: [
      require("../../assets/pages/maryam/01.webp"),
      require("../../assets/pages/maryam/02.webp"),
      require("../../assets/pages/maryam/03.webp"),
      require("../../assets/pages/maryam/04.webp"),
      require("../../assets/pages/maryam/05.webp"),
      require("../../assets/pages/maryam/06.webp"),
      require("../../assets/pages/maryam/07.webp"),
      require("../../assets/pages/maryam/08.webp"),
      require("../../assets/pages/maryam/09.webp"),
      require("../../assets/pages/maryam/10.webp"),
      require("../../assets/pages/maryam/11.webp"),
    ],
  },
  yusuf: {
    id: "yusuf",
    name: "Surah Yusuf",
    arabic: "يوسف",
    number: "١٢",
    note: "Traditionally recited for good character",
    group: "mothers",
    pages: [
      require("../../assets/pages/yusuf/01.webp"),
      require("../../assets/pages/yusuf/02.webp"),
      require("../../assets/pages/yusuf/03.webp"),
      require("../../assets/pages/yusuf/04.webp"),
      require("../../assets/pages/yusuf/05.webp"),
      require("../../assets/pages/yusuf/06.webp"),
      require("../../assets/pages/yusuf/07.webp"),
      require("../../assets/pages/yusuf/08.webp"),
      require("../../assets/pages/yusuf/09.webp"),
      require("../../assets/pages/yusuf/10.webp"),
      require("../../assets/pages/yusuf/11.webp"),
      require("../../assets/pages/yusuf/12.webp"),
      require("../../assets/pages/yusuf/13.webp"),
      require("../../assets/pages/yusuf/14.webp"),
      require("../../assets/pages/yusuf/15.webp"),
      require("../../assets/pages/yusuf/16.webp"),
      require("../../assets/pages/yusuf/17.webp"),
      require("../../assets/pages/yusuf/18.webp"),
      require("../../assets/pages/yusuf/19.webp"),
    ],
  },
  inshiqaq: {
    id: "inshiqaq",
    name: "Surah Al-Inshiqaq",
    arabic: "الانشقاق",
    number: "٨٤",
    note: "Traditionally recited for ease in labour",
    group: "mothers",
    pages: [
      require("../../assets/pages/inshiqaq/01.webp"),
      require("../../assets/pages/inshiqaq/02.webp"),
    ],
  },
};

export const DAILY_IDS = ["yaseen", "mulk"];
export const MOTHER_IDS = ["fatiha", "luqman", "maryam", "yusuf", "inshiqaq"];
export const ALL_IDS = [...DAILY_IDS, ...MOTHER_IDS];

export const isSurahId = (id) => Object.prototype.hasOwnProperty.call(SURAHS, id);

// Short facts shown while a surah opens.
export const SURAH_INFO = {
  yaseen: {
    meaning: "Ya Sin (two Arabic letters)",
    ayahs: 83,
    place: "Makki",
    about: "Opens with the letters Ya-Sin. It speaks of the Prophet's ﷺ message, the people of a town who rejected their messengers, Allah's signs in nature, and life after death.",
  },
  mulk: {
    meaning: "The Sovereignty",
    ayahs: 30,
    place: "Makki",
    about: "All power belongs to Allah, who created death and life to test who does best. The Prophet ﷺ said a surah of thirty verses will intercede for its reader until he is forgiven (Abu Dawud, Tirmidhi).",
  },
  fatiha: {
    meaning: "The Opening",
    ayahs: 7,
    place: "Makki",
    about: "The first surah of the Quran and recited in every rak'ah of prayer: praise of Allah, asking Him alone for help, and a prayer for the straight path.",
  },
  luqman: {
    meaning: "Luqman the Wise",
    ayahs: 34,
    place: "Makki",
    about: "Named after Luqman, a wise man. It holds his gentle advice to his son: worship Allah alone, honour your parents, pray, be patient and walk humbly.",
  },
  maryam: {
    meaning: "Maryam (Mary)",
    ayahs: 98,
    place: "Makki",
    about: "Named after Maryam, mother of Prophet Isa (Jesus). It tells of the birth of Yahya to Zakariyya in old age and the birth of Isa to Maryam, and of Allah's mercy.",
  },
  yusuf: {
    meaning: "Yusuf (Joseph)",
    ayahs: 111,
    place: "Makki",
    about: "The whole story of Prophet Yusuf, which the Quran calls the best of stories (12:3): his dream, his brothers, patience in hardship, and forgiveness in the end.",
  },
  inshiqaq: {
    meaning: "The Splitting Open",
    ayahs: 25,
    place: "Makki",
    about: "Describes the sky splitting open on the Last Day, and how each person will receive their record: in the right hand with joy, or from behind the back.",
  },
};
