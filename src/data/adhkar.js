// Duas and adhkar from the Quran and well-known hadith collections.
// Quranic text is Uthmani script; translations are plain-English meanings.
// `count` = how many times to say it. `open` lets a card jump to a screen.

import { SUNNAH_DUAS, SUNNAH_SETS } from "./sunnah";

export const AYATUL_KURSI = {
  id: "kursi",
  title: "Ayat al-Kursi",
  arabic:
    "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ",
  translit: "Allahu la ilaha illa Huwal-Hayyul-Qayyum. La ta'khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa'u 'indahu illa bi idhnih. Ya'lamu ma bayna aydihim wa ma khalfahum. Wa la yuhituna bi shay'in min 'ilmihi illa bima sha'. Wasi'a kursiyyuhus-samawati wal-ard. Wa la ya'uduhu hifzuhuma. Wa Huwal-'Aliyyul-'Azim.",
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
    {
      id: "sleep-sunnah",
      title: "Before you lie down",
      arabic: "بِسْمِ ٱللَّهِ",
      translit: "Make wudu, dust off your bed, then lie on your right side.",
      meaning: "The Prophet ﷺ said: When you go to bed, make wudu as you do for prayer, then lie on your right side.",
      count: 1,
      source: "Bukhari, Muslim",
    },
    { ...AYATUL_KURSI, id: "sleep-kursi", count: 1, note: "Whoever recites it at bedtime has a guard from Allah through the night, and no devil comes near him until morning.", source: "Al-Baqarah 2:255 · Bukhari" },
    {
      id: "baqarah-end",
      title: "Last two ayahs of Al-Baqarah",
      arabic:
        "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ ﴿٢٨٥﴾ لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ ﴿٢٨٦﴾",
      translit: "Amanar-rasulu bima unzila ilayhi mir-rabbihi wal-mu'minun. Kullun amana billahi wa mala'ikatihi wa kutubihi wa rusulih. La nufarriqu bayna ahadim-mir-rusulih. Wa qalu sami'na wa ata'na, ghufranaka rabbana wa ilaykal-masir. La yukallifullahu nafsan illa wus'aha. Laha ma kasabat wa 'alayha maktasabat. Rabbana la tu'akhidhna in nasina aw akhta'na. Rabbana wa la tahmil 'alayna isran kama hamaltahu 'alal-ladhina min qablina. Rabbana wa la tuhammilna ma la taqata lana bih. Wa'fu 'anna, waghfir lana, warhamna. Anta mawlana fansurna 'alal-qawmil-kafirin.",
      meaning: "The Messenger believes in what was sent down to him from his Lord, and so do the believers… Our Lord, do not take us to task if we forget or make a mistake… Pardon us, forgive us and have mercy on us. You are our Protector, so help us against the disbelievers.",
      note: "Whoever recites these two ayahs at night, they will be enough for him.",
      count: 1,
      source: "Al-Baqarah 2:285–286 · Bukhari, Muslim",
    },
    { ...IKHLAS, id: "sleep-ikhlas", note: "Cup your hands, recite Al-Ikhlas, Al-Falaq and An-Nas, blow lightly into your hands and wipe over as much of your body as you can, starting with the head and face. Do this three times." , source: "Surah 112 · Bukhari" },
    { ...FALAQ, id: "sleep-falaq", source: "Surah 113 · Bukhari" },
    { ...NAS, id: "sleep-nas", source: "Surah 114 · Bukhari" },
    {
      id: "sleep-subhan",
      title: "SubhanAllah",
      arabic: "سُبْحَانَ ٱللَّهِ",
      translit: "SubhanAllah.",
      meaning: "Glory be to Allah.",
      note: "Tasbeeh Fatima: the Prophet ﷺ taught it to Fatimah and Ali for bedtime and said it is better for them than a servant.",
      count: 33,
      source: "Bukhari, Muslim",
    },
    { id: "sleep-hamd", title: "Alhamdulillah", arabic: "ٱلْحَمْدُ لِلَّهِ", translit: "Alhamdulillah.", meaning: "All praise is for Allah.", count: 33, source: "Bukhari, Muslim" },
    { id: "sleep-akbar", title: "Allahu Akbar", arabic: "ٱللَّهُ أَكْبَرُ", translit: "Allahu Akbar.", meaning: "Allah is the Greatest.", count: 34, source: "Bukhari, Muslim" },
    {
      id: "sleep-mulk",
      title: "Surah Al-Mulk",
      arabic: "تَبَٰرَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ ﴿١﴾",
      translit: "Tabarakal-ladhi biyadihil-mulku wa huwa 'ala kulli shay'in qadir…",
      meaning: "The Prophet ﷺ would not sleep until he had recited Surah Al-Mulk. It protects from the punishment of the grave.",
      count: 1,
      source: "Tirmidhi",
      open: { surah: "mulk" },
    },
    {
      id: "bismika-rabbi",
      title: "Laying down your side",
      arabic:
        "بِٱسْمِكَ رَبِّى وَضَعْتُ جَنْبِى، وَبِكَ أَرْفَعُهُۥ، فَإِنْ أَمْسَكْتَ نَفْسِى فَٱرْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَٱحْفَظْهَا بِمَا تَحْفَظُ بِهِۦ عِبَادَكَ ٱلصَّٰلِحِينَ",
      translit: "Bismika rabbi wada'tu janbi, wa bika arfa'uh. Fa in amsakta nafsi farhamha, wa in arsaltaha fahfazha bima tahfazu bihi 'ibadakas-salihin.",
      meaning: "In Your name, my Lord, I lay down my side, and by You I raise it. If You take my soul, have mercy on it, and if You send it back, protect it as You protect Your righteous servants.",
      count: 1,
      source: "Bukhari, Muslim",
    },
    {
      id: "qini-adhabak",
      title: "Hand under your right cheek",
      arabic: "ٱللَّهُمَّ قِنِى عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
      translit: "Allahumma qini 'adhabaka yawma tab'athu 'ibadak.",
      meaning: "O Allah, protect me from Your punishment on the Day You raise Your servants.",
      note: "The Prophet ﷺ would put his right hand under his cheek and say this three times.",
      count: 3,
      source: "Abu Dawud, Tirmidhi",
    },
    {
      id: "bismika",
      title: "Last words before sleep",
      arabic: "ٱللَّهُمَّ بِٱسْمِكَ أَمُوتُ وَأَحْيَا",
      translit: "Allahumma bismika amutu wa ahya.",
      meaning: "O Allah, in Your name I die and I live.",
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
    { id: "k-sleep", title: "Before sleeping", arabic: "ٱللَّهُمَّ بِٱسْمِكَ أَمُوتُ وَأَحْيَا", translit: "Allahumma bismika amutu wa ahya.", meaning: "O Allah, in Your name I die and I live.", count: 1, source: "Bukhari" },
    { id: "k-wake", title: "Waking up", arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَحْيَانَا بَعْدَ مَآ أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ", translit: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.", meaning: "All praise is for Allah, who gave us life after sleep, and to Him we return.", count: 1, source: "Bukhari" },
    { id: "k-toilet-in", title: "Going into the toilet", arabic: "ٱللَّهُمَّ إِنِّىٓ أَعُوذُ بِكَ مِنَ ٱلْخُبُثِ وَٱلْخَبَآئِثِ", translit: "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith.", meaning: "O Allah, I seek refuge in You from all evil and evil beings.", count: 1, source: "Bukhari, Muslim" },
    { id: "k-toilet-out", title: "Coming out of the toilet", arabic: "غُفْرَانَكَ، ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَذْهَبَ عَنِّى ٱلْأَذَىٰ وَعَافَانِى", translit: "Ghufranak. Alhamdu lillahil-ladhi adhhaba 'annil-adha wa 'afani.", meaning: "I ask for Your forgiveness. All praise is for Allah, who took away from me what harms and kept me well.", count: 1, source: "Abu Dawud, Ibn Majah" },
    { id: "k-home", title: "Leaving home", arabic: "بِسْمِ ٱللَّهِ، تَوَكَّلْتُ عَلَى ٱللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ", translit: "Bismillah, tawakkaltu 'alallah, wa la hawla wa la quwwata illa billah.", meaning: "In the name of Allah, I trust in Allah, and there is no power or strength except with Allah.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-ride", title: "Getting in a car or on a ride", arabic: "سُبْحَٰنَ ٱلَّذِى سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُۥ مُقْرِنِينَ ۝ وَإِنَّآ إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ", translit: "Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun.", meaning: "Glory be to Him who made this easy for us, which we could not have done ourselves, and to our Lord we will return.", count: 1, source: "Az-Zukhruf 43:13–14" },
    { id: "k-sneeze", title: "When you sneeze", arabic: "ٱلْحَمْدُ لِلَّهِ", translit: "Alhamdulillah. (Others reply: Yarhamukallah — may Allah have mercy on you.)", meaning: "All praise is for Allah.", count: 1, source: "Bukhari" },
    { id: "k-salam", title: "Greeting people", arabic: "ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُۥ", translit: "As-salamu 'alaykum wa rahmatullahi wa barakatuh.", meaning: "Peace be upon you, and the mercy of Allah and His blessings.", count: 1, source: "Abu Dawud, Tirmidhi" },
    { id: "k-parents", title: "For your parents", arabic: "رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًا", translit: "Rabbir-hamhuma kama rabbayani saghira.", meaning: "My Lord, have mercy on them as they raised me when I was small.", count: 1, source: "Al-Isra 17:24" },
    { id: "k-knowledge", title: "For knowledge", arabic: "رَّبِّ زِدْنِى عِلْمًا", translit: "Rabbi zidni 'ilma.", meaning: "My Lord, increase me in knowledge.", count: 1, source: "Ta-Ha 20:114" },
  ],
};

// Duas for parents, spouse and children, from the Quran.
ADHKAR.family = [
  {
    id: "parents-mercy",
    title: "Mercy for your parents",
    arabic: "رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    translit: "Rabbir-hamhuma kama rabbayani saghira.",
    meaning: "My Lord, have mercy on them both, as they raised me when I was small.",
    count: 3,
    source: "Al-Isra 17:24",
  },
  {
    id: "parents-forgive",
    title: "Forgiveness for your parents",
    arabic: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
    translit: "Rabbanagh-fir li wa li-walidayya wa lil-mu'minina yawma yaqumul-hisab.",
    meaning: "Our Lord, forgive me, my parents and the believers on the Day the account is taken.",
    count: 1,
    source: "Ibrahim 14:41",
  },
  {
    id: "home-forgive",
    title: "For everyone in your home",
    arabic: "رَّبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَن دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ",
    translit: "Rabbigh-fir li wa li-walidayya wa liman dakhala baytiya mu'minan wa lil-mu'minina wal-mu'minat.",
    meaning: "My Lord, forgive me, my parents, whoever enters my home as a believer, and all believing men and women.",
    count: 1,
    source: "Nuh 71:28",
  },
  {
    id: "grateful-children",
    title: "Gratitude, and good children",
    arabic: "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَصْلِحْ لِي فِي ذُرِّيَّتِي ۖ إِنِّي تُبْتُ إِلَيْكَ وَإِنِّي مِنَ الْمُسْلِمِينَ",
    translit: "Rabbi awzi'ni an ashkura ni'matakal-lati an'amta 'alayya wa 'ala walidayya wa an a'mala salihan tardahu wa aslih li fi dhurriyyati, inni tubtu ilayka wa inni minal-muslimin.",
    meaning: "My Lord, help me thank You for the blessings You gave me and my parents, and to do good that pleases You. Make my children righteous. I turn to You, and I am of those who submit.",
    count: 1,
    source: "Al-Ahqaf 46:15",
  },
  {
    id: "family-comfort",
    title: "Comfort of our eyes",
    arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
    translit: "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama.",
    meaning: "Our Lord, give us joy in our spouses and children, and make us an example for the righteous.",
    count: 1,
    source: "Al-Furqan 25:74",
  },
  {
    id: "family-prayer",
    title: "A family that prays",
    arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
    translit: "Rabbij-'alni muqimas-salati wa min dhurriyyati, Rabbana wa taqabbal du'a.",
    meaning: "My Lord, make me one who keeps up the prayer, and my children too. Our Lord, accept my prayer.",
    count: 1,
    source: "Ibrahim 14:40",
  },
  {
    id: "righteous-child",
    title: "For a righteous child",
    arabic: "رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ",
    translit: "Rabbi hab li minas-salihin.",
    meaning: "My Lord, grant me a child from among the righteous.",
    count: 1,
    source: "As-Saffat 37:100",
  },
];

export const ADHKAR_SETS = {
  morning: { title: "Morning adhkar", sub: "After Fajr until the sun is high", arabic: "أَذْكَارُ ٱلصَّبَاحِ" },
  evening: { title: "Evening adhkar", sub: "After Asr until night", arabic: "أَذْكَارُ ٱلْمَسَاءِ" },
  sleep: { title: "Before sleep", sub: "Sunnah of the Prophet ﷺ at bedtime", arabic: "أَذْكَارُ ٱلنَّوْمِ" },
  kids: { title: "Duas for kids", sub: "Short duas for every day", arabic: "أَدْعِيَةٌ لِلْأَطْفَالِ" },
  family: { title: "Parents & Family", sub: "Duas for parents, spouse and children", arabic: "أَدْعِيَةٌ لِلْأُسْرَةِ" },
  friday: { title: "Jumu'ah", sub: "Sunnah of Friday", arabic: "يَوْمُ ٱلْجُمُعَةِ" },
};

// Hard days: anxiety, sadness, debt (karz), rizq and fear of enemies.
ADHKAR.relief = [
  {
    id: "relief-hamm",
    title: "From worry, grief and debt",
    arabic: "ٱللَّهُمَّ إِنِّىٓ أَعُوذُ بِكَ مِنَ ٱلْهَمِّ وَٱلْحَزَنِ، وَٱلْعَجْزِ وَٱلْكَسَلِ، وَٱلْبُخْلِ وَٱلْجُبْنِ، وَضَلَعِ ٱلدَّيْنِ، وَغَلَبَةِ ٱلرِّجَالِ",
    translit: "Allahumma inni a'udhu bika minal-hammi wal-hazan, wal-'ajzi wal-kasal, wal-bukhli wal-jubn, wa dala'id-dayni wa ghalabatir-rijal.",
    meaning: "O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from stinginess and cowardice, from the weight of debt and from being overpowered by people.",
    note: "The Prophet ﷺ said this dua often.",
    count: 1,
    source: "Bukhari 6363",
  },
  {
    id: "relief-karb",
    title: "When distress is heavy",
    arabic: "لَا إِلَٰهَ إِلَّا ٱللَّهُ ٱلْعَظِيمُ ٱلْحَلِيمُ، لَا إِلَٰهَ إِلَّا ٱللَّهُ رَبُّ ٱلْعَرْشِ ٱلْعَظِيمِ، لَا إِلَٰهَ إِلَّا ٱللَّهُ رَبُّ ٱلسَّمَٰوَٰتِ وَرَبُّ ٱلْأَرْضِ وَرَبُّ ٱلْعَرْشِ ٱلْكَرِيمِ",
    translit: "La ilaha illallahul-'Azimul-Halim, la ilaha illallahu Rabbul-'Arshil-'Azim, la ilaha illallahu Rabbus-samawati wa Rabbul-ardi wa Rabbul-'Arshil-Karim.",
    meaning: "There is no god but Allah, the Great, the Forbearing. There is no god but Allah, Lord of the Mighty Throne. There is no god but Allah, Lord of the heavens, Lord of the earth and Lord of the Noble Throne.",
    note: "The Prophet ﷺ said this at times of distress.",
    count: 1,
    source: "Bukhari 6346 · Muslim 2730",
  },
  {
    id: "relief-yunus",
    title: "Dua of Prophet Yunus",
    arabic: "لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ",
    translit: "La ilaha illa Anta, subhanaka, inni kuntu minaz-zalimin.",
    meaning: "There is no god but You; glory be to You. I have done wrong.",
    note: "He called with it from inside the whale. No Muslim calls with it for anything, except that Allah answers him.",
    count: 1,
    source: "Al-Anbiya 21:87 · Tirmidhi 3505",
  },
  {
    id: "relief-qalb",
    title: "For a heavy heart and anxiety",
    arabic: "ٱللَّهُمَّ إِنِّى عَبْدُكَ، ٱبْنُ عَبْدِكَ، ٱبْنُ أَمَتِكَ، نَاصِيَتِى بِيَدِكَ، مَاضٍ فِىَّ حُكْمُكَ، عَدْلٌ فِىَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ ٱسْمٍ هُوَ لَكَ، سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِى كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ ٱسْتَأْثَرْتَ بِهِ فِى عِلْمِ ٱلْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ ٱلْقُرْآنَ رَبِيعَ قَلْبِى، وَنُورَ صَدْرِى، وَجَلَاءَ حُزْنِى، وَذَهَابَ هَمِّى",
    translit: "Allahumma inni 'abduka, ibnu 'abdika, ibnu amatika, nasiyati biyadik, madin fiyya hukmuk, 'adlun fiyya qada'uk, as'aluka bikulli-smin huwa lak, sammayta bihi nafsak, aw anzaltahu fi kitabik, aw 'allamtahu ahadan min khalqik, awista'tharta bihi fi 'ilmil-ghaybi 'indak, an taj'alal-Qur'ana rabi'a qalbi, wa nura sadri, wa jala'a huzni, wa dhahaba hammi.",
    meaning: "O Allah, I am Your servant, son of Your servant and Your maidservant. My forelock is in Your hand, Your command over me is done and Your decree for me is just. I ask You by every name that is Yours… to make the Quran the spring of my heart, the light of my chest, the remover of my sadness and the end of my worry.",
    note: "Whoever says it, Allah removes his worry and grief and gives him joy in its place. A woman says: amatuka, bintu 'abdika, bintu amatika.",
    count: 1,
    source: "Ahmad 3712",
  },
  {
    id: "relief-rahma",
    title: "Do not leave me to myself",
    arabic: "ٱللَّهُمَّ رَحْمَتَكَ أَرْجُو، فَلَا تَكِلْنِىٓ إِلَىٰ نَفْسِى طَرْفَةَ عَيْنٍ، وَأَصْلِحْ لِى شَأْنِى كُلَّهُ، لَآ إِلَٰهَ إِلَّآ أَنتَ",
    translit: "Allahumma rahmataka arju, fala takilni ila nafsi tarfata 'ayn, wa aslih li sha'ni kullah, la ilaha illa Ant.",
    meaning: "O Allah, it is Your mercy I hope for. Do not leave me to myself even for the blink of an eye, and set right all my affairs. There is no god but You.",
    note: "A dua for the one in distress.",
    count: 1,
    source: "Abu Dawud 5090",
  },
  {
    id: "relief-dayn",
    title: "For paying off debt (karz)",
    arabic: "ٱللَّهُمَّ ٱكْفِنِى بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِى بِفَضْلِكَ عَمَّنْ سِوَاكَ",
    translit: "Allahummak-fini bihalalika 'an haramik, wa aghnini bifadlika 'amman siwak.",
    meaning: "O Allah, let what You have made lawful be enough for me, keeping me from what You have forbidden, and by Your grace make me free of need of anyone but You.",
    note: "Even if you had a debt as big as a mountain, Allah would pay it for you.",
    count: 1,
    source: "Tirmidhi 3563",
  },
  {
    id: "relief-hasbuna",
    title: "Allah is enough for me",
    arabic: "حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ",
    translit: "Hasbunallahu wa ni'mal-wakil.",
    meaning: "Allah is enough for us, and He is the best to rely on.",
    note: "Ibrahim said it when he was thrown into the fire, and Muhammad ﷺ when people were gathered against him.",
    count: 1,
    source: "Al-Imran 3:173 · Bukhari 4563",
  },
  {
    id: "relief-hayyu",
    title: "Calling Allah for help",
    arabic: "يَا حَىُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ",
    translit: "Ya Hayyu ya Qayyum, birahmatika astaghith.",
    meaning: "O Ever-Living, O Sustainer of all, I call for help through Your mercy.",
    note: "When something troubled the Prophet ﷺ, he would say this.",
    count: 1,
    source: "Tirmidhi 3524",
  },
  {
    id: "relief-yusr",
    title: "With hardship comes ease",
    arabic: "فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٥﴾ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٦﴾",
    translit: "Fa inna ma'al-'usri yusra. Inna ma'al-'usri yusra.",
    meaning: "So surely with hardship comes ease. Surely with hardship comes ease.",
    note: "If the sadness stays heavy for long, keep making dua, and also talk to someone you trust or a doctor. Seeking help is part of trusting Allah.",
    count: 1,
    source: "Ash-Sharh 94:5–6",
  },
  {
    id: "relief-rizq",
    title: "For good and halal rizq",
    arabic: "ٱللَّهُمَّ إِنِّىٓ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
    translit: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.",
    meaning: "O Allah, I ask You for knowledge that benefits, provision that is good and pure, and deeds that are accepted.",
    note: "The Prophet ﷺ said this after the salam of Fajr.",
    count: 1,
    source: "Ibn Majah 925",
  },
  {
    id: "relief-faqir",
    title: "When you need work or a way out",
    arabic: "رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍ فَقِيرٌ",
    translit: "Rabbi inni lima anzalta ilayya min khairin faqir.",
    meaning: "My Lord, I am truly in need of whatever good You send down to me.",
    note: "Musa (AS) made this dua when he was alone in a strange land, tired and with nothing, and Allah opened a way for him.",
    count: 1,
    source: "Al-Qasas 28:24",
  },
  {
    id: "relief-nuhur",
    title: "When you fear people or an enemy",
    arabic: "ٱللَّهُمَّ إِنَّا نَجْعَلُكَ فِى نُحُورِهِمْ، وَنَعُوذُ بِكَ مِنْ شُرُورِهِمْ",
    translit: "Allahumma inna naj'aluka fi nuhurihim, wa na'udhu bika min shururihim.",
    meaning: "O Allah, we put You before them, and we seek refuge in You from their evil.",
    note: "The Prophet ﷺ said this when he feared a group of people.",
    count: 1,
    source: "Abu Dawud 1537",
  },
  {
    id: "relief-ikfinihim",
    title: "Protect me from them",
    arabic: "ٱللَّهُمَّ ٱكْفِنِيهِمْ بِمَا شِئْتَ",
    translit: "Allahummak-finihim bima shi't.",
    meaning: "O Allah, protect me from them in whatever way You will.",
    note: "A young believer said this when people tried to harm him, and Allah saved him.",
    count: 1,
    source: "Muslim 3005",
  },
];
// The duas are grouped by what the person is going through: anxiety,
// sadness and depression, loan and debt, rizq, and fear of enemies.
const RELIEF_GROUPS = [
  ["Anxiety & Stress", ["relief-karb", "relief-yunus", "relief-rahma", "relief-hayyu"]],
  ["Sadness & Depression", ["relief-qalb", "relief-yusr"]],
  ["Loan & Debt", ["relief-dayn", "relief-hamm"]],
  ["Rizq (provision)", ["relief-rizq", "relief-faqir"]],
  ["Fear of enemies", ["relief-hasbuna", "relief-nuhur", "relief-ikfinihim"]],
];
{
  const byId = Object.fromEntries(ADHKAR.relief.map((d) => [d.id, d]));
  ADHKAR.relief = RELIEF_GROUPS.flatMap(([group, ids]) => ids.map((id) => ({ ...byId[id], group })));
}
ADHKAR_SETS.relief = { title: "Anxiety, Debt & Rizq", sub: "Anxiety · Depression · Loan & Debt · Rizq · Fear of enemies", arabic: "ٱلْهَمُّ وَٱلْحَزَنُ وَٱلدَّيْنُ" };

// Friday (Jumu'ah).
ADHKAR.friday = [
  {
    id: "kahf",
    title: "Surah Al-Kahf",
    arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَنزَلَ عَلَىٰ عَبْدِهِ ٱلْكِتَٰبَ وَلَمْ يَجْعَل لَّهُۥ عِوَجَا",
    translit: "Alhamdu lillahil-ladhi anzala 'ala 'abdihil-kitaba wa lam yaj'al lahu 'iwaja…",
    meaning: "Whoever reads Surah Al-Kahf on Friday, a light will shine for him between the two Fridays. Read it from your mushaf today.",
    count: 1,
    source: "Al-Kahf 18:1 · Hakim, Bayhaqi",
    open: { surah: "kahf" },
  },
  {
    id: "salawat",
    title: "Send blessings on the Prophet ﷺ",
    arabic: "ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰٓ آلِ مُحَمَّدٍ",
    translit: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad.",
    meaning: "“Send many blessings on me on Friday, for your blessings are shown to me.” Use the Tasbeeh tab to count.",
    count: 100,
    source: "Abu Dawud 1047",
    open: { tab: "Tasbeeh", zikr: "salawat" },
  },
  {
    id: "friday-hour",
    title: "The hour of acceptance",
    arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    translit: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar.",
    meaning: "There is an hour on Friday when Allah gives whatever a Muslim asks. Many look for it in the last hour before Maghrib. Make dua.",
    count: 1,
    source: "Bukhari 935 · Abu Dawud 1048",
  },
  {
    id: "ghusl",
    title: "Ghusl, best clothes, early to the masjid",
    meaning: "Bathe, wear clean clothes and perfume (for men), and go early for Jumu'ah prayer.",
    count: 1,
    source: "Bukhari 883",
  },
];

// Everyday sunnah duas (eating, travel, sleep…), one set per topic.
Object.assign(ADHKAR, SUNNAH_DUAS);
Object.assign(ADHKAR_SETS, SUNNAH_SETS);
