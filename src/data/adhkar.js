// Duas and adhkar from the Quran and well-known hadith collections.
// Quranic text is Uthmani script; translations are plain-English meanings.
// `count` = how many times to say it. `open` lets a card jump to a screen.

const AYATUL_KURSI = {
  id: "kursi",
  title: "Ayat al-Kursi",
  arabic:
    "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
  translit: "Allahu la ilaha illa Huwal-Hayyul-Qayyum…",
  meaning:
    "Allah — there is no god but Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. Everything in the heavens and the earth is His. Who can intercede with Him except by His permission? He knows what is before them and what is behind them, and they grasp nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and guarding them does not tire Him. He is the Most High, the Most Great.",
  count: 1,
  source: "Al-Baqarah 2:255",
};

const IKHLAS = {
  id: "ikhlas",
  title: "Surah Al-Ikhlas",
  arabic: "قُلْ هُوَ ٱللَّهُ أَحَدٌ ﴿١﴾ ٱللَّهُ ٱلصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ ﴿٤﴾",
  translit: "Qul huwa Allahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakun lahu kufuwan ahad.",
  meaning: "Say: He is Allah, the One. Allah, the Eternal, whom all need. He has no child and was not born. And there is none like Him.",
  count: 3,
  source: "Surah 112 · Abu Dawud, Tirmidhi",
};

const FALAQ = {
  id: "falaq",
  title: "Surah Al-Falaq",
  arabic:
    "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾",
  translit: "Qul a'udhu bi rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-'uqad. Wa min sharri hasidin idha hasad.",
  meaning: "Say: I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of the night when it settles, from the evil of those who blow on knots, and from the evil of the envious when he envies.",
  count: 3,
  source: "Surah 113 · Abu Dawud, Tirmidhi",
};

const NAS = {
  id: "nas",
  title: "Surah An-Nas",
  arabic:
    "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ﴿١﴾ مَلِكِ ٱلنَّاسِ ﴿٢﴾ إِلَٰهِ ٱلنَّاسِ ﴿٣﴾ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ﴿٤﴾ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ﴿٥﴾ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ ﴿٦﴾",
  translit: "Qul a'udhu bi rabbin-nas. Malikin-nas. Ilahin-nas. Min sharril-waswasil-khannas. Alladhi yuwaswisu fi sudurin-nas. Minal-jinnati wan-nas.",
  meaning: "Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the whisperer who slinks away, who whispers in people's hearts, from among jinn and people.",
  count: 3,
  source: "Surah 114 · Abu Dawud, Tirmidhi",
};

const SAYYID_ISTIGHFAR = {
  id: "sayyid",
  title: "The best way to ask forgiveness",
  arabic:
    "ٱللَّهُمَّ أَنْتَ رَبِّى لَآ إِلَٰهَ إِلَّآ أَنْتَ، خَلَقْتَنِى وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا ٱسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوٓءُ لَكَ بِنِعْمَتِكَ عَلَىَّ، وَأَبُوٓءُ بِذَنْبِى، فَٱغْفِرْ لِى، فَإِنَّهُۥ لَا يَغْفِرُ ٱلذُّنُوبَ إِلَّآ أَنْتَ",
  translit:
    "Allahumma Anta rabbi, la ilaha illa Anta, khalaqtani wa ana 'abduk, wa ana 'ala 'ahdika wa wa'dika mastata't, a'udhu bika min sharri ma sana't, abu'u laka bi ni'matika 'alayya, wa abu'u bi dhanbi, faghfir li, fa innahu la yaghfirudh-dhunuba illa Ant.",
  meaning:
    "O Allah, You are my Lord; there is no god but You. You created me and I am Your servant. I keep Your covenant and promise as much as I can. I seek refuge in You from the evil I have done. I admit Your blessings upon me and I admit my sins, so forgive me, for none forgives sins except You.",
  count: 1,
  source: "Bukhari",
};

const BISMILLAH_PROTECT = {
  id: "bismillah-protect",
  title: "Protection from all harm",
  arabic: "بِسْمِ ٱللَّهِ ٱلَّذِى لَا يَضُرُّ مَعَ ٱسْمِهِۦ شَىْءٌ فِى ٱلْأَرْضِ وَلَا فِى ٱلسَّمَآءِ وَهُوَ ٱلسَّمِيعُ ٱلْعَلِيمُ",
  translit: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i, wa Huwas-Sami'ul-'Alim.",
  meaning: "In the name of Allah, with whose name nothing on earth or in the sky can cause harm, and He is the All-Hearing, the All-Knowing.",
  count: 3,
  source: "Abu Dawud, Tirmidhi",
};

const RADITU = {
  id: "raditu",
  title: "Pleased with Allah, Islam and the Prophet ﷺ",
  arabic: "رَضِيتُ بِٱللَّهِ رَبًّا، وَبِٱلْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا",
  translit: "Raditu billahi rabba, wa bil-islami dina, wa bi Muhammadin ﷺ nabiyya.",
  meaning: "I am pleased with Allah as my Lord, with Islam as my way of life, and with Muhammad ﷺ as my Prophet.",
  count: 3,
  source: "Abu Dawud, Tirmidhi",
};

const HASBIYALLAH = {
  id: "hasbiyallah",
  title: "Allah is enough for me",
  arabic: "حَسْبِىَ ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ",
  translit: "Hasbiyallahu la ilaha illa Huwa, 'alayhi tawakkaltu, wa Huwa rabbul-'arshil-'azim.",
  meaning: "Allah is enough for me; there is no god but Him. In Him I put my trust, and He is the Lord of the Mighty Throne.",
  count: 7,
  source: "At-Tawbah 9:129 · Abu Dawud",
};

const SUBHANALLAH_100 = {
  id: "subhan-100",
  title: "Glory and praise",
  arabic: "سُبْحَانَ ٱللَّهِ وَبِحَمْدِهِۦ",
  translit: "SubhanAllahi wa bihamdihi.",
  meaning: "Glory be to Allah, and all praise is His.",
  count: 100,
  source: "Muslim",
};

export const ADHKAR = {
  morning: [
    AYATUL_KURSI,
    IKHLAS,
    FALAQ,
    NAS,
    {
      id: "bika-morning",
      title: "Starting the morning with Allah",
      arabic: "ٱللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ ٱلنُّشُورُ",
      translit: "Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.",
      meaning: "O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the rising.",
      count: 1,
      source: "Tirmidhi",
    },
    SAYYID_ISTIGHFAR,
    BISMILLAH_PROTECT,
    RADITU,
    HASBIYALLAH,
    SUBHANALLAH_100,
  ],
  evening: [
    AYATUL_KURSI,
    IKHLAS,
    FALAQ,
    NAS,
    {
      id: "bika-evening",
      title: "Starting the evening with Allah",
      arabic: "ٱللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ ٱلْمَصِيرُ",
      translit: "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.",
      meaning: "O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the return.",
      count: 1,
      source: "Tirmidhi",
    },
    SAYYID_ISTIGHFAR,
    BISMILLAH_PROTECT,
    RADITU,
    {
      id: "kalimat",
      title: "Refuge in Allah's perfect words",
      arabic: "أَعُوذُ بِكَلِمَاتِ ٱللَّهِ ٱلتَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      translit: "A'udhu bi kalimatillahit-tammati min sharri ma khalaq.",
      meaning: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
      count: 3,
      source: "Muslim",
    },
    HASBIYALLAH,
    SUBHANALLAH_100,
  ],
  sleep: [
    { ...AYATUL_KURSI, note: "Whoever recites it at bedtime has a guard from Allah through the night." , source: "Al-Baqarah 2:255 · Bukhari" },
    {
      id: "three-quls",
      title: "The last three surahs",
      arabic: "قُلْ هُوَ ٱللَّهُ أَحَدٌ · قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ · قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ",
      translit: "Al-Ikhlas, Al-Falaq and An-Nas.",
      meaning: "Cup your hands, recite the three surahs, blow lightly into your hands and wipe over your body, starting with the head and face. Do this three times.",
      count: 3,
      source: "Bukhari",
    },
    {
      id: "sleep-tasbeeh",
      title: "Tasbeeh before sleep",
      arabic: "سُبْحَانَ ٱللَّهِ ٣٣ · ٱلْحَمْدُ لِلَّهِ ٣٣ · ٱللَّهُ أَكْبَرُ ٣٤",
      translit: "SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34.",
      meaning: "The Prophet ﷺ taught this to Fatimah and Ali for bedtime, saying it is better for them than a servant.",
      count: 1,
      source: "Bukhari, Muslim",
      open: { tab: "Tasbeeh" },
    },
    {
      id: "sleep-mulk",
      title: "Surah Al-Mulk",
      arabic: "تَبَٰرَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ",
      translit: "Tabarakal-ladhi biyadihil-mulk…",
      meaning: "The Prophet ﷺ would not sleep until he had recited Surah Al-Mulk.",
      count: 1,
      source: "Tirmidhi",
      open: { surah: "mulk" },
    },
    {
      id: "bismika",
      title: "Lying down to sleep",
      arabic: "بِٱسْمِكَ ٱللَّهُمَّ أَمُوتُ وَأَحْيَا",
      translit: "Bismika Allahumma amutu wa ahya.",
      meaning: "In Your name, O Allah, I die and I live.",
      count: 1,
      source: "Bukhari",
    },
    {
      id: "waking",
      title: "On waking up",
      arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَحْيَانَا بَعْدَ مَآ أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ",
      translit: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.",
      meaning: "All praise is for Allah, who gave us life after causing us to die, and to Him is the rising.",
      count: 1,
      source: "Bukhari",
    },
  ],
  kids: [
    { id: "k-eat", title: "Before eating", arabic: "بِسْمِ ٱللَّهِ", translit: "Bismillah.", meaning: "In the name of Allah.", count: 1, source: "Bukhari, Muslim" },
    { id: "k-forgot", title: "If you forgot Bismillah", arabic: "بِسْمِ ٱللَّهِ أَوَّلَهُۥ وَآخِرَهُۥ", translit: "Bismillahi awwalahu wa akhirahu.", meaning: "In the name of Allah, at its start and at its end.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-after-eat", title: "After eating", arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَطْعَمَنِى هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِّنِّى وَلَا قُوَّةٍ", translit: "Alhamdu lillahil-ladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah.", meaning: "All praise is for Allah, who fed me this and gave it to me without any power or strength from me.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-sleep", title: "Before sleeping", arabic: "بِٱسْمِكَ ٱللَّهُمَّ أَمُوتُ وَأَحْيَا", translit: "Bismika Allahumma amutu wa ahya.", meaning: "In Your name, O Allah, I die and I live.", count: 1, source: "Bukhari" },
    { id: "k-wake", title: "Waking up", arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَحْيَانَا بَعْدَ مَآ أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ", translit: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.", meaning: "All praise is for Allah, who gave us life after sleep, and to Him we return.", count: 1, source: "Bukhari" },
    { id: "k-toilet-in", title: "Going into the toilet", arabic: "ٱللَّهُمَّ إِنِّىٓ أَعُوذُ بِكَ مِنَ ٱلْخُبُثِ وَٱلْخَبَآئِثِ", translit: "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith.", meaning: "O Allah, I seek refuge in You from all evil and evil beings.", count: 1, source: "Bukhari, Muslim" },
    { id: "k-toilet-out", title: "Coming out of the toilet", arabic: "غُفْرَانَكَ", translit: "Ghufranak.", meaning: "I ask for Your forgiveness.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-home", title: "Leaving home", arabic: "بِسْمِ ٱللَّهِ، تَوَكَّلْتُ عَلَى ٱللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ", translit: "Bismillah, tawakkaltu 'alallah, wa la hawla wa la quwwata illa billah.", meaning: "In the name of Allah, I trust in Allah, and there is no power or strength except with Allah.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-ride", title: "Getting in a car or on a ride", arabic: "سُبْحَٰنَ ٱلَّذِى سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُۥ مُقْرِنِينَ ۝ وَإِنَّآ إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ", translit: "Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.", meaning: "Glory be to Him who made this easy for us, which we could not have done ourselves, and to our Lord we will return.", count: 1, source: "Az-Zukhruf 43:13–14" },
    { id: "k-sneeze", title: "When you sneeze", arabic: "ٱلْحَمْدُ لِلَّهِ", translit: "Alhamdulillah. (Others reply: Yarhamukallah — may Allah have mercy on you.)", meaning: "All praise is for Allah.", count: 1, source: "Bukhari" },
    { id: "k-salam", title: "Greeting people", arabic: "ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُۥ", translit: "As-salamu 'alaykum wa rahmatullahi wa barakatuh.", meaning: "Peace be upon you, and the mercy of Allah and His blessings.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-parents", title: "For your parents", arabic: "رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًا", translit: "Rabbir-hamhuma kama rabbayani saghira.", meaning: "My Lord, have mercy on them as they raised me when I was small.", count: 1, source: "Al-Isra 17:24" },
    { id: "k-knowledge", title: "For knowledge", arabic: "رَّبِّ زِدْنِى عِلْمًا", translit: "Rabbi zidni 'ilma.", meaning: "My Lord, increase me in knowledge.", count: 1, source: "Ta-Ha 20:114" },
  ],
};

export const ADHKAR_SETS = {
  morning: { title: "Morning adhkar", sub: "After Fajr until the sun is high", arabic: "أَذْكَارُ ٱلصَّبَاحِ" },
  evening: { title: "Evening adhkar", sub: "After Asr until night", arabic: "أَذْكَارُ ٱلْمَسَاءِ" },
  sleep: { title: "Before sleep", sub: "Sunnah of the Prophet ﷺ at bedtime", arabic: "أَذْكَارُ ٱلنَّوْمِ" },
  kids: { title: "Duas for kids", sub: "Short duas for every day", arabic: "أَدْعِيَةٌ لِلْأَطْفَالِ" },
};
