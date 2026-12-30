// Sunnahs and duas for everyday acts: eating, guests, sleep, the toilet,
// clothes, travel, home, masjid, wudu, sneezing and salam. Every dua and
// sunnah names its hadith or ayah so a scholar can check it.
// Written from scripts/sunnah_src.py, which keeps English, Hindi and Urdu together.

// Each topic's duas are an adhkar set (counts and "My duas" work for them).
export const SUNNAH_DUAS = {
  sunnah_eat: [
    {
      id: "eat-start",
      title: "Before eating",
      arabic: "بِسْمِ ٱللَّهِ",
      translit: "Bismillah",
      meaning: "In the name of Allah.",
      count: 1,
      source: "Bukhari 5376",
    },
    {
      id: "eat-forgot",
      title: "If you forgot Bismillah",
      arabic: "بِسْمِ ٱللَّهِ أَوَّلَهُ وَآخِرَهُ",
      translit: "Bismillahi awwalahu wa akhirahu",
      meaning: "In the name of Allah, at its beginning and at its end.",
      count: 1,
      source: "Abu Dawud 3767 · Tirmidhi 1858",
    },
    {
      id: "eat-end",
      title: "After eating",
      arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِي أَطْعَمَنِي هَٰذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
      translit:
        "Alhamdu lillahil-ladhi at'amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwah",
      meaning:
        "All praise is for Allah who fed me this and provided it for me, without any power or strength of my own.",
      count: 1,
      source: "Abu Dawud 4023 · Tirmidhi 3458",
      note: "Whoever says this after eating, his past minor sins are forgiven.",
    },
    {
      id: "eat-praise",
      title: "Another praise after the meal",
      arabic:
        "ٱلْحَمْدُ لِلَّهِ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ، غَيْرَ مَكْفِيٍّ وَلَا مُوَدَّعٍ وَلَا مُسْتَغْنًى عَنْهُ رَبَّنَا",
      translit:
        "Alhamdu lillahi hamdan kathiran tayyiban mubarakan fih, ghayra makfiyyin wa la muwadda'in wa la mustaghnan 'anhu rabbana",
      meaning:
        "Praise be to Allah, much good and blessed praise; a praise that never ends, is never left, and we can never do without, our Lord.",
      count: 1,
      source: "Bukhari 5458",
    },
  ],
  sunnah_dawat: [
    {
      id: "dawat-host",
      title: "Dua for the host",
      arabic: "ٱللَّهُمَّ بَارِكْ لَهُمْ فِيمَا رَزَقْتَهُمْ، وَٱغْفِرْ لَهُمْ وَٱرْحَمْهُمْ",
      translit:
        "Allahumma barik lahum fima razaqtahum, waghfir lahum warhamhum",
      meaning:
        "O Allah, bless them in what You have provided for them, forgive them and have mercy on them.",
      count: 1,
      source: "Muslim 2042",
    },
    {
      id: "dawat-feed",
      title: "For whoever fed you",
      arabic: "ٱللَّهُمَّ أَطْعِمْ مَنْ أَطْعَمَنِي، وَٱسْقِ مَنْ سَقَانِي",
      translit: "Allahumma at'im man at'amani, wasqi man saqani",
      meaning:
        "O Allah, feed the one who fed me, and give drink to the one who gave me drink.",
      count: 1,
      source: "Muslim 2055",
    },
    {
      id: "dawat-iftar",
      title: "After iftar at someone's home",
      arabic: "أَفْطَرَ عِنْدَكُمُ ٱلصَّائِمُونَ، وَأَكَلَ طَعَامَكُمُ ٱلْأَبْرَارُ، وَصَلَّتْ عَلَيْكُمُ ٱلْمَلَائِكَةُ",
      translit:
        "Aftara 'indakumus-sa'imun, wa akala ta'amakumul-abrar, wa sallat 'alaykumul-mala'ikah",
      meaning:
        "May fasting people break their fast with you, the righteous eat your food, and the angels pray for you.",
      count: 1,
      source: "Abu Dawud 3854",
    },
  ],
  sunnah_sleep: [
    {
      id: "sleep-name",
      title: "When lying down",
      arabic: "ٱللَّهُمَّ بِٱسْمِكَ أَمُوتُ وَأَحْيَا",
      translit: "Allahumma bismika amutu wa ahya",
      meaning: "O Allah, in Your name I die and I live.",
      count: 1,
      source: "Bukhari 6325",
    },
    {
      id: "sleep-guard",
      title: "Hand under the right cheek",
      arabic: "ٱللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ",
      translit: "Allahumma qini 'adhabaka yawma tab'athu 'ibadak",
      meaning:
        "O Allah, protect me from Your punishment on the Day You raise Your servants.",
      count: 3,
      source: "Abu Dawud 5045 · Tirmidhi 3398",
    },
    {
      id: "sleep-wake",
      title: "On waking up",
      arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ",
      translit:
        "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur",
      meaning:
        "All praise is for Allah who gave us life after He made us die, and to Him is the return.",
      count: 1,
      source: "Bukhari 6324",
    },
  ],
  sunnah_toilet: [
    {
      id: "toilet-in",
      title: "Before entering",
      arabic: "بِسْمِ ٱللَّهِ، ٱللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ ٱلْخُبُثِ وَٱلْخَبَائِثِ",
      translit:
        "Bismillah. Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith",
      meaning:
        "In the name of Allah. O Allah, I seek refuge in You from the evil ones, male and female.",
      count: 1,
      source: "Bukhari 142 · Tirmidhi 606",
    },
    {
      id: "toilet-out",
      title: "After coming out",
      arabic: "غُفْرَانَكَ، ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَذْهَبَ عَنِّى ٱلْأَذَىٰ وَعَافَانِى",
      translit: "Ghufranak. Alhamdu lillahil-ladhi adhhaba 'annil-adha wa 'afani",
      meaning: "I ask for Your forgiveness. All praise is for Allah, who took away from me what harms and kept me well.",
      count: 1,
      source: "Abu Dawud 30 · Ibn Majah 301",
    },
  ],
  sunnah_clothes: [
    {
      id: "clothes-on",
      title: "Putting on clothes",
      arabic: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِي كَسَانِي هَٰذَا ٱلثَّوْبَ وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ",
      translit:
        "Alhamdu lillahil-ladhi kasani hadhath-thawba wa razaqanihi min ghayri hawlin minni wa la quwwah",
      meaning:
        "All praise is for Allah who clothed me with this and provided it for me, without any power or strength of my own.",
      count: 1,
      source: "Abu Dawud 4023",
    },
    {
      id: "clothes-new",
      title: "New clothes",
      arabic:
        "ٱللَّهُمَّ لَكَ ٱلْحَمْدُ أَنْتَ كَسَوْتَنِيهِ، أَسْأَلُكَ مِنْ خَيْرِهِ وَخَيْرِ مَا صُنِعَ لَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّهِ وَشَرِّ مَا صُنِعَ لَهُ",
      translit:
        "Allahumma lakal-hamdu anta kasawtanih, as'aluka min khayrihi wa khayri ma suni'a lah, wa a'udhu bika min sharrihi wa sharri ma suni'a lah",
      meaning:
        "O Allah, all praise is Yours; You clothed me with it. I ask You for its good and the good it was made for, and seek refuge in You from its harm and the harm it was made for.",
      count: 1,
      source: "Abu Dawud 4020 · Tirmidhi 1767",
    },
    {
      id: "clothes-friend",
      title: "To someone in new clothes",
      arabic: "تُبْلِي وَيُخْلِفُ ٱللَّهُ تَعَالَىٰ",
      translit: "Tubli wa yukhliful-lahu ta'ala",
      meaning: "May you wear it out, and may Allah give you another.",
      count: 1,
      source: "Abu Dawud 4020",
    },
    {
      id: "clothes-off",
      title: "Taking off clothes",
      arabic: "بِسْمِ ٱللَّهِ",
      translit: "Bismillah",
      meaning:
        "In the name of Allah. It is a screen between the jinn and your body.",
      count: 1,
      source: "Tirmidhi 606",
    },
  ],
  sunnah_travel: [
    {
      id: "travel-ride",
      title: "Getting on a vehicle",
      arabic:
        "بِسْمِ ٱللَّهِ، ٱلْحَمْدُ لِلَّهِ، سُبْحَانَ ٱلَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ، ٱلْحَمْدُ لِلَّهِ، ٱلْحَمْدُ لِلَّهِ، ٱلْحَمْدُ لِلَّهِ، ٱللَّهُ أَكْبَرُ، ٱللَّهُ أَكْبَرُ، ٱللَّهُ أَكْبَرُ، سُبْحَانَكَ إِنِّي ظَلَمْتُ نَفْسِي فَٱغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ ٱلذُّنُوبَ إِلَّا أَنْتَ",
      translit:
        "Bismillah, alhamdu lillah, subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun. Alhamdu lillah (3x), Allahu akbar (3x). Subhanaka inni zalamtu nafsi faghfir li, fa innahu la yaghfirudh-dhunuba illa ant",
      meaning:
        "In the name of Allah, praise be to Allah. Glory be to Him who made this of service to us when we could not have done it ourselves; and to our Lord we shall return. Praise be to Allah (three times). Allah is the Greatest (three times). Glory be to You. I have wronged myself, so forgive me, for none forgives sins but You.",
      count: 1,
      source: "Abu Dawud 2602 · Tirmidhi 3446",
    },
    {
      id: "travel-journey",
      title: "Dua of the journey",
      arabic:
        "ٱللَّهُ أَكْبَرُ، ٱللَّهُ أَكْبَرُ، ٱللَّهُ أَكْبَرُ، سُبْحَانَ ٱلَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ، ٱللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَٰذَا ٱلْبِرَّ وَٱلتَّقْوَىٰ، وَمِنَ ٱلْعَمَلِ مَا تَرْضَىٰ، ٱللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَٰذَا وَٱطْوِ عَنَّا بُعْدَهُ، ٱللَّهُمَّ أَنْتَ ٱلصَّاحِبُ فِي ٱلسَّفَرِ، وَٱلْخَلِيفَةُ فِي ٱلْأَهْلِ، ٱللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ ٱلسَّفَرِ، وَكَآبَةِ ٱلْمَنْظَرِ، وَسُوءِ ٱلْمُنْقَلَبِ فِي ٱلْمَالِ وَٱلْأَهْلِ",
      translit:
        "Allahu akbar (3x). Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila rabbina lamunqalibun. Allahumma inna nas'aluka fi safarina hadhal-birra wat-taqwa, wa minal-'amali ma tarda. Allahumma hawwin 'alayna safarana hadha watwi 'anna bu'dah. Allahumma antas-sahibu fis-safar, wal-khalifatu fil-ahl. Allahumma inni a'udhu bika min wa'tha'is-safar, wa ka'abatil-manzar, wa su'il-munqalabi fil-mali wal-ahl",
      meaning:
        "Allah is the Greatest (three times). Glory be to Him who made this of service to us… O Allah, we ask You on this journey for goodness and piety, and deeds that please You. O Allah, make this journey easy and shorten its distance for us. O Allah, You are our Companion on the journey and the One who looks after our family. O Allah, I seek refuge in You from the hardship of travel, from a sad sight, and from finding harm in our wealth and family on return.",
      count: 1,
      source: "Muslim 1342",
    },
    {
      id: "travel-stop",
      title: "When you stop at a place",
      arabic: "أَعُوذُ بِكَلِمَاتِ ٱللَّهِ ٱلتَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
      translit: "A'udhu bi kalimatil-lahit-tammati min sharri ma khalaq",
      meaning:
        "I seek refuge in the perfect words of Allah from the evil of what He created. Nothing will harm you until you leave that place.",
      count: 1,
      source: "Muslim 2708",
    },
    {
      id: "travel-farewell",
      title: "Saying goodbye to a traveller",
      arabic: "أَسْتَوْدِعُ ٱللَّهَ دِينَكَ وَأَمَانَتَكَ وَخَوَاتِيمَ عَمَلِكَ",
      translit: "Astawdi'ullaha dinaka wa amanataka wa khawatima 'amalik",
      meaning:
        "I leave your faith, your trust and the last of your deeds in Allah's care.",
      count: 1,
      source: "Abu Dawud 2600 · Tirmidhi 3443",
    },
    {
      id: "travel-return",
      title: "Coming home",
      arabic: "آيِبُونَ، تَائِبُونَ، عَابِدُونَ، لِرَبِّنَا حَامِدُونَ",
      translit: "Ayibuna, ta'ibuna, 'abiduna, li rabbina hamidun",
      meaning: "We return, repenting, worshipping, and praising our Lord.",
      count: 1,
      source: "Muslim 1342",
    },
  ],
  sunnah_home: [
    {
      id: "home-out",
      title: "Leaving home",
      arabic: "بِسْمِ ٱللَّهِ، تَوَكَّلْتُ عَلَى ٱللَّهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّهِ",
      translit:
        "Bismillah, tawakkaltu 'alallah, la hawla wa la quwwata illa billah",
      meaning:
        "In the name of Allah. I put my trust in Allah. There is no power and no strength except with Allah.",
      count: 1,
      source: "Abu Dawud 5095 · Tirmidhi 3426",
      note: "You are guided, protected and kept safe, and Shaytan turns away.",
    },
    {
      id: "home-in",
      title: "Entering home",
      arabic: "ٱللَّهُمَّ إِنِّىٓ أَسْأَلُكَ خَيْرَ ٱلْمَوْلِجِ وَخَيْرَ ٱلْمَخْرَجِ، بِسْمِ ٱللَّهِ وَلَجْنَا، وَبِسْمِ ٱللَّهِ خَرَجْنَا، وَعَلَى ٱللَّهِ رَبِّنَا تَوَكَّلْنَا",
      translit:
        "Allahumma inni as'aluka khayral-mawliji wa khayral-makhraji, bismillahi walajna, wa bismillahi kharajna, wa 'alallahi rabbina tawakkalna",
      meaning:
        "O Allah, I ask You for good in coming in and good in going out. In the name of Allah we enter, in the name of Allah we leave, and in Allah, our Lord, we trust. Then greet your family.",
      count: 1,
      source: "Abu Dawud 5096",
    },
  ],
  sunnah_masjid: [
    {
      id: "masjid-in",
      title: "Entering the masjid",
      arabic: "ٱللَّهُمَّ ٱفْتَحْ لِي أَبْوَابَ رَحْمَتِكَ",
      translit: "Allahummaf-tah li abwaba rahmatik",
      meaning: "O Allah, open for me the doors of Your mercy.",
      count: 1,
      source: "Muslim 713",
    },
    {
      id: "masjid-out",
      title: "Leaving the masjid",
      arabic: "ٱللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
      translit: "Allahumma inni as'aluka min fadlik",
      meaning: "O Allah, I ask You for Your bounty.",
      count: 1,
      source: "Muslim 713",
    },
  ],
  sunnah_wudu: [
    {
      id: "wudu-start",
      title: "Before wudu",
      arabic: "بِسْمِ ٱللَّهِ",
      translit: "Bismillah",
      meaning: "In the name of Allah.",
      count: 1,
      source: "Abu Dawud 101",
    },
    {
      id: "wudu-end",
      title: "After wudu",
      arabic:
        "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا ٱللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
      translit:
        "Ash-hadu an la ilaha illallahu wahdahu la sharika lah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh",
      meaning:
        "I bear witness that there is no god but Allah alone, with no partner, and that Muhammad is His servant and Messenger.",
      count: 1,
      source: "Muslim 234",
      note: "All eight gates of Paradise are opened for him; he may enter by whichever he wishes.",
    },
    {
      id: "wudu-clean",
      title: "And then",
      arabic: "ٱللَّهُمَّ ٱجْعَلْنِي مِنَ ٱلتَّوَّابِينَ وَٱجْعَلْنِي مِنَ ٱلْمُتَطَهِّرِينَ",
      translit: "Allahummaj-'alni minat-tawwabina waj-'alni minal-mutatahhirin",
      meaning:
        "O Allah, make me among those who repent and among those who purify themselves.",
      count: 1,
      source: "Tirmidhi 55",
    },
  ],
  sunnah_sneeze: [
    {
      id: "sneeze-say",
      title: "When you sneeze",
      arabic: "ٱلْحَمْدُ لِلَّهِ",
      translit: "Alhamdulillah",
      meaning: "All praise is for Allah.",
      count: 1,
      source: "Bukhari 6224",
    },
    {
      id: "sneeze-reply",
      title: "The one who hears says",
      arabic: "يَرْحَمُكَ ٱللَّهُ",
      translit: "Yarhamukallah",
      meaning: "May Allah have mercy on you.",
      count: 1,
      source: "Bukhari 6224",
    },
    {
      id: "sneeze-answer",
      title: "Then the sneezer answers",
      arabic: "يَهْدِيكُمُ ٱللَّهُ وَيُصْلِحُ بَالَكُمْ",
      translit: "Yahdikumullahu wa yuslihu balakum",
      meaning: "May Allah guide you and set your affairs right.",
      count: 1,
      source: "Bukhari 6224",
    },
  ],
  sunnah_salam: [
    {
      id: "salam-give",
      title: "Greeting",
      arabic: "ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُ",
      translit: "As-salamu 'alaykum wa rahmatullahi wa barakatuh",
      meaning: "Peace be upon you, and the mercy of Allah and His blessings.",
      count: 1,
      source: "Abu Dawud 5195 · Tirmidhi 2689",
      note: "The full greeting earns thirty rewards.",
    },
    {
      id: "salam-reply",
      title: "Answering",
      arabic: "وَعَلَيْكُمُ ٱلسَّلَامُ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُ",
      translit: "Wa 'alaykumus-salamu wa rahmatullahi wa barakatuh",
      meaning:
        "And upon you be peace, and the mercy of Allah and His blessings.",
      count: 1,
      source: "An-Nisa 4:86",
    },
    {
      id: "salam-majlis",
      title: "Ending a gathering",
      arabic: "سُبْحَانَكَ ٱللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ",
      translit:
        "Subhanakallahumma wa bihamdik, ash-hadu an la ilaha illa ant, astaghfiruka wa atubu ilayk",
      meaning:
        "Glory be to You, O Allah, and praise. I bear witness that there is no god but You. I ask Your forgiveness and turn to You.",
      count: 1,
      source: "Tirmidhi 3433",
      note: "It covers whatever was said wrongly in that sitting.",
    },
  ],
};

export const SUNNAH_SETS = {
  sunnah_eat: {
    title: "Eating & Drinking",
    sub: "Bismillah, the right hand, and thanks after",
    arabic: "آدَابُ ٱلطَّعَامِ",
  },
  sunnah_dawat: {
    title: "Dawat & Guests",
    sub: "Duas for your host, and the manners of a guest",
    arabic: "ٱلدَّعْوَةُ",
  },
  sunnah_sleep: {
    title: "Sleeping & Waking",
    sub: "Wudu, the right side, and the duas of night and morning",
    arabic: "آدَابُ ٱلنَّوْمِ",
  },
  sunnah_toilet: {
    title: "Toilet & Istinja",
    sub: "Going in, coming out, and staying clean",
    arabic: "آدَابُ ٱلْخَلَاءِ",
  },
  sunnah_clothes: {
    title: "Clothes",
    sub: "Putting on, new clothes, and taking off",
    arabic: "آدَابُ ٱللِّبَاسِ",
  },
  sunnah_travel: {
    title: "Travel",
    sub: "Leaving, riding, stopping and coming home",
    arabic: "آدَابُ ٱلسَّفَرِ",
  },
  sunnah_home: {
    title: "Leaving & Entering home",
    sub: "Duas at the door, and salam to your family",
    arabic: "آدَابُ ٱلْبَيْتِ",
  },
  sunnah_masjid: {
    title: "Masjid",
    sub: "Going in, coming out, and the manners inside",
    arabic: "آدَابُ ٱلْمَسْجِدِ",
  },
  sunnah_wudu: {
    title: "Wudu",
    sub: "Bismillah before, the shahadah after",
    arabic: "آدَابُ ٱلْوُضُوءِ",
  },
  sunnah_sneeze: {
    title: "Sneezing & Yawning",
    sub: "What to say, and how to answer",
    arabic: "آدَابُ ٱلْعُطَاسِ",
  },
  sunnah_salam: {
    title: "Salam & Gatherings",
    sub: "Greeting, answering, and closing a sitting",
    arabic: "آدَابُ ٱلسَّلَامِ",
  },
};

export const SUNNAH_TOPICS = [
  {
    key: "eat",
    set: "sunnah_eat",
    title: "Eating & Drinking",
    sub: "Bismillah, the right hand, and thanks after",
    arabic: "آدَابُ ٱلطَّعَامِ",
    sunnahs: [
      {
        text: "Say Bismillah, eat with your right hand, and eat from what is in front of you.",
        source: "Bukhari 5376",
      },
      {
        text: "Never criticise food. Eat it if you like it, leave it if you don't.",
        source: "Bukhari 5409",
      },
      {
        text: "Eat together and mention Allah's name; the food is blessed.",
        source: "Abu Dawud 3764",
      },
      {
        text: "Do not eat while reclining.",
        source: "Bukhari 5398",
      },
      {
        text: "If a morsel falls, pick it up, clean it and eat it. Lick your fingers and clean the plate; you don't know where the blessing is.",
        source: "Muslim 2033",
      },
      {
        text: "A third of the stomach for food, a third for drink, a third for breath.",
        source: "Tirmidhi 2380",
      },
      {
        text: "Drink sitting down.",
        source: "Muslim 2024",
      },
      {
        text: "Drink in three breaths, breathing away from the cup.",
        source: "Muslim 2028",
      },
      {
        text: "When serving, start with the person on your right.",
        source: "Bukhari 2352",
      },
      {
        text: "Wash your hands after eating.",
        source: "Abu Dawud 3852",
      },
    ],
  },
  {
    key: "dawat",
    set: "sunnah_dawat",
    title: "Dawat & Guests",
    sub: "Duas for your host, and the manners of a guest",
    arabic: "ٱلدَّعْوَةُ",
    sunnahs: [
      {
        text: "Accept an invitation when you are invited.",
        source: "Bukhari 5173",
      },
      {
        text: "If you are fasting, still go, and make dua for the host.",
        source: "Muslim 1431",
      },
      {
        text: "Do not bring someone who was not invited without asking the host.",
        source: "Bukhari 2081",
      },
      {
        text: "Honour your guest: whoever believes in Allah and the Last Day honours his guest.",
        source: "Bukhari 6018",
      },
      {
        text: "When the meal is over, leave and don't stay on chatting.",
        source: "Al-Ahzab 33:53",
      },
    ],
  },
  {
    key: "sleep",
    set: "sunnah_sleep",
    title: "Sleeping & Waking",
    sub: "Wudu, the right side, and the duas of night and morning",
    arabic: "آدَابُ ٱلنَّوْمِ",
    sunnahs: [
      {
        text: "Make wudu before going to bed.",
        source: "Bukhari 247",
      },
      {
        text: "Dust off your bed three times before lying on it.",
        source: "Bukhari 6320",
      },
      {
        text: "Lie on your right side, with your right hand under your cheek.",
        source: "Bukhari 247 · Abu Dawud 5045",
      },
      {
        text: "Blow into your hands, recite Ikhlas, Falaq and Nas, and wipe over your body. Do it three times.",
        source: "Bukhari 5017",
      },
      {
        text: "Recite Ayat al-Kursi; a guard stays with you until morning.",
        source: "Bukhari 2311",
      },
      {
        text: "Say SubhanAllah 33, Alhamdulillah 33 and Allahu Akbar 34 times.",
        source: "Bukhari 3705",
      },
      {
        text: "Recite Surah Al-Mulk at night.",
        source: "Tirmidhi 2891",
      },
      {
        text: "Do not sleep on your stomach.",
        source: "Abu Dawud 5040",
      },
      {
        text: "Cover your vessels and close the doors at night, saying Bismillah.",
        source: "Bukhari 5623",
      },
      {
        text: "After a bad dream, blow lightly to your left three times, seek refuge in Allah from Shaytan, turn to your other side, and tell no one.",
        source: "Muslim 2261 · 2262",
      },
    ],
  },
  {
    key: "toilet",
    set: "sunnah_toilet",
    title: "Toilet & Istinja",
    sub: "Going in, coming out, and staying clean",
    arabic: "آدَابُ ٱلْخَلَاءِ",
    sunnahs: [
      {
        text: "Go in with the left foot and come out with the right.",
        source: "Bukhari 168 (scholars)",
      },
      {
        text: "Do not face the qiblah or turn your back to it.",
        source: "Bukhari 144",
      },
      {
        text: "Clean yourself with the left hand, never the right.",
        source: "Muslim 267",
      },
      {
        text: "Use water; with stones or tissue, use an odd number, at least three.",
        source: "Bukhari 150 · Muslim 262",
      },
      {
        text: "Guard yourself from drops of urine.",
        source: "Bukhari 216",
      },
      {
        text: "Do not talk while relieving yourself.",
        source: "Muslim 370",
      },
      {
        text: "Do not relieve yourself in still water, on a path or in the shade people use.",
        source: "Muslim 281 · 269",
      },
      {
        text: "Keep yourself covered and out of sight.",
        source: "Abu Dawud 2",
      },
    ],
  },
  {
    key: "clothes",
    set: "sunnah_clothes",
    title: "Clothes",
    sub: "Putting on, new clothes, and taking off",
    arabic: "آدَابُ ٱللِّبَاسِ",
    sunnahs: [
      {
        text: "Put on clothes starting with the right side; take them off starting with the left.",
        source: "Tirmidhi 1766",
      },
      {
        text: "Shoes: the right one on first, the left one off first.",
        source: "Bukhari 5856",
      },
      {
        text: "White clothes are among the best; wear them.",
        source: "Tirmidhi 994",
      },
      {
        text: "Men keep their garment above the ankles.",
        source: "Bukhari 5787",
      },
      {
        text: "Silk and gold are not for men.",
        source: "Abu Dawud 4057",
      },
      {
        text: "Men and women do not dress like each other.",
        source: "Bukhari 5885",
      },
      {
        text: "Allah loves to see the mark of His blessing on you: stay clean and neat.",
        source: "Tirmidhi 2819",
      },
    ],
  },
  {
    key: "travel",
    set: "sunnah_travel",
    title: "Travel",
    sub: "Leaving, riding, stopping and coming home",
    arabic: "آدَابُ ٱلسَّفَرِ",
    sunnahs: [
      {
        text: "Set out early in the day; Thursday was the Prophet's ﷺ favourite day to travel.",
        source: "Bukhari 2950 · Abu Dawud 2606",
      },
      {
        text: "Travel with company rather than alone.",
        source: "Bukhari 2998",
      },
      {
        text: "When three travel together, let them choose one as leader.",
        source: "Abu Dawud 2608",
      },
      {
        text: "Say Allahu Akbar going up and SubhanAllah going down.",
        source: "Bukhari 2993",
      },
      {
        text: "The traveller's dua is answered; ask a lot.",
        source: "Abu Dawud 1536",
      },
      {
        text: "Shorten four-rak'ah prayers to two on a journey.",
        source: "An-Nisa 4:101 · Bukhari 1090",
      },
      {
        text: "Come back home soon once your work is done.",
        source: "Bukhari 1804",
      },
      {
        text: "On return, pray two rak'ah in the masjid first.",
        source: "Bukhari 3088",
      },
    ],
  },
  {
    key: "home",
    set: "sunnah_home",
    title: "Leaving & Entering home",
    sub: "Duas at the door, and salam to your family",
    arabic: "آدَابُ ٱلْبَيْتِ",
    sunnahs: [
      {
        text: "Say salam to your family when you come in.",
        source: "An-Nur 24:61 · Tirmidhi 2698",
      },
      {
        text: "Mention Allah when you enter and when you eat, so Shaytan finds no place to stay.",
        source: "Muslim 2018",
      },
      {
        text: "The Prophet ﷺ used the miswak first when he came home.",
        source: "Muslim 253",
      },
      {
        text: "Ask permission before entering someone's home, up to three times.",
        source: "Bukhari 6245",
      },
      {
        text: "Pray some voluntary prayers at home; don't make your homes graves.",
        source: "Bukhari 432",
      },
      {
        text: "Recite Surah Al-Baqarah at home; Shaytan runs from a house where it is read.",
        source: "Muslim 780",
      },
    ],
  },
  {
    key: "masjid",
    set: "sunnah_masjid",
    title: "Masjid",
    sub: "Going in, coming out, and the manners inside",
    arabic: "آدَابُ ٱلْمَسْجِدِ",
    sunnahs: [
      {
        text: "Enter with the right foot and leave with the left.",
        source: "Hakim 791",
      },
      {
        text: "Pray two rak'ah before you sit down.",
        source: "Bukhari 444",
      },
      {
        text: "Walk to the prayer calmly; don't rush.",
        source: "Bukhari 636",
      },
      {
        text: "Don't come after eating raw onion or garlic.",
        source: "Bukhari 855",
      },
      {
        text: "Wear your good, clean clothes for every prayer.",
        source: "Al-A'raf 7:31",
      },
      {
        text: "Don't pass in front of someone who is praying.",
        source: "Bukhari 510",
      },
    ],
  },
  {
    key: "wudu",
    set: "sunnah_wudu",
    title: "Wudu",
    sub: "Bismillah before, the shahadah after",
    arabic: "آدَابُ ٱلْوُضُوءِ",
    sunnahs: [
      {
        text: "Use the miswak.",
        source: "Bukhari 887",
      },
      {
        text: "Start with the right side.",
        source: "Bukhari 168",
      },
      {
        text: "Rinse the mouth and the nose.",
        source: "Bukhari 159",
      },
      {
        text: "Wash each part three times; once is the minimum.",
        source: "Bukhari 159 · 157",
      },
      {
        text: "Wipe the ears with the head.",
        source: "Tirmidhi 36",
      },
      {
        text: "Run water between the fingers and the toes.",
        source: "Tirmidhi 38",
      },
      {
        text: "Do not waste water, even at a flowing river.",
        source: "Ibn Majah 425",
      },
      {
        text: "Pray two rak'ah after wudu.",
        source: "Bukhari 1149",
      },
    ],
  },
  {
    key: "sneeze",
    set: "sunnah_sneeze",
    title: "Sneezing & Yawning",
    sub: "What to say, and how to answer",
    arabic: "آدَابُ ٱلْعُطَاسِ",
    sunnahs: [
      {
        text: "Cover your mouth and keep your voice low when you sneeze.",
        source: "Abu Dawud 5029 · Tirmidhi 2745",
      },
      {
        text: "Answer only if they said Alhamdulillah.",
        source: "Bukhari 6225",
      },
      {
        text: "When you yawn, hold it back as much as you can and cover your mouth.",
        source: "Muslim 2994 · 2995",
      },
    ],
  },
  {
    key: "salam",
    set: "sunnah_salam",
    title: "Salam & Gatherings",
    sub: "Greeting, answering, and closing a sitting",
    arabic: "آدَابُ ٱلسَّلَامِ",
    sunnahs: [
      {
        text: "Spread salam, to those you know and those you don't.",
        source: "Bukhari 12",
      },
      {
        text: "The rider greets the walker, the walker the one sitting, the few the many.",
        source: "Bukhari 6233",
      },
      {
        text: "Shake hands when you meet.",
        source: "Abu Dawud 5212",
      },
      {
        text: "Smiling at your brother is charity.",
        source: "Tirmidhi 1956",
      },
      {
        text: "Say salam when you leave a gathering too.",
        source: "Abu Dawud 5208",
      },
    ],
  },
];

export const sunnahTopic = (key) =>
  SUNNAH_TOPICS.find((x) => x.key === key) || SUNNAH_TOPICS[0];
