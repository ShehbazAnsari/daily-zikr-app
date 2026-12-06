// Content for the expecting-mothers tools. Duas are from the Quran with their
// references; after-birth practices cite the hadith they come from.
// Nothing here is medical advice: the screens always point to the doctor or midwife.

export const PREGNANCY_DAYS = 280;

// A gentle note for each stage of pregnancy.
export const TRIMESTERS = [
  {
    n: 1,
    name: "First trimester",
    weeks: [1, 13],
    note: "Rest when you need to. Allah describes a mother carrying her child “in weakness upon weakness” (Luqman 31:14): your tiredness is seen and rewarded.",
  },
  {
    n: 2,
    name: "Second trimester",
    weeks: [14, 27],
    note: "A good time to make reading a habit. Recite or listen to a little Quran each day, and make dua for your child often.",
  },
  {
    n: 3,
    name: "Third trimester",
    weeks: [28, 42],
    note: "Get your hospital bag ready. When labour came to Maryam, Allah told her to eat the dates and drink (Maryam 19:25–26).",
  },
];

// Ticked off each day; the list resets every morning.
export const PRACTICES = [
  { id: "salah", title: "Pray on time", meaning: "Your five prayers, in whatever position is comfortable for you." },
  { id: "quran", title: "Read or listen to some Quran", meaning: "Even a page. The surahs on this screen are a good place to start." },
  {
    id: "dua-zakariya",
    title: "Dua of Zakariya",
    arabic: "رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ",
    meaning: "My Lord, grant me from Yourself a good offspring. Indeed, You hear every prayer.",
    ref: "Al-Imran 3:38",
  },
  {
    id: "dua-imran",
    title: "Dua of the mother of Maryam",
    arabic: "رَبِّ إِنِّي نَذَرْتُ لَكَ مَا فِي بَطْنِي مُحَرَّرًا فَتَقَبَّلْ مِنِّي ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ",
    meaning: "My Lord, I have devoted to You what is in my womb, so accept it from me. You are the All-Hearing, the All-Knowing.",
    ref: "Al-Imran 3:35",
  },
  {
    id: "dua-ibrahim",
    title: "Dua of Ibrahim",
    arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ",
    meaning: "My Lord, make me one who keeps up the prayer, and my children too. Our Lord, accept my prayer.",
    ref: "Ibrahim 14:40",
  },
  {
    id: "dua-comfort",
    title: "Comfort of our eyes",
    arabic: "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا",
    meaning: "Our Lord, give us joy in our spouses and children, and make us an example for the righteous.",
    ref: "Al-Furqan 25:74",
  },
  {
    id: "dua-righteous",
    title: "For a righteous child",
    arabic: "لَئِنْ آتَيْتَنَا صَالِحًا لَّنَكُونَنَّ مِنَ الشَّاكِرِينَ",
    meaning: "If You give us a righteous child, we will surely be among the grateful.",
    ref: "Al-A'raf 7:189",
  },
  { id: "istighfar", title: "Astaghfirullah", meaning: "Seek forgiveness often. Nuh told his people that it brings rain, wealth and children (Nuh 71:10–12)." },
  { id: "sadaqah", title: "Give a little charity", meaning: "Any amount, for yourself and your baby." },
  { id: "care", title: "Rest, eat well, drink water", meaning: "Look after the trust in your womb, and follow your doctor's advice." },
];

export const FASTING_NOTE =
  "Allah has relieved pregnant and nursing women of fasting when it is hard for them (Abu Dawud 2408, Tirmidhi 715). Speak to a scholar and your doctor about Ramadan.";

// Sunnah after the baby is born.
export const AFTER_BIRTH = [
  {
    title: "Praise Allah",
    body: "Thank Allah for a safe birth, whether a boy or a girl. Both are a gift from Him.",
    ref: "Ash-Shura 42:49–50",
  },
  {
    title: "Adhan in the baby's ear",
    body: "It is reported that the Prophet ﷺ gave the adhan in the ear of al-Hasan when he was born. Many families say it softly in the right ear.",
    ref: "Abu Dawud 5105, Tirmidhi 1514",
  },
  {
    title: "Tahneek",
    body: "Soften a little date and touch it to the baby's palate, as the Prophet ﷺ did for newborns, and make dua for blessing.",
    ref: "Bukhari 5469, Muslim 2146",
  },
  {
    title: "A good name",
    body: "Choose a name with a good meaning. The Prophet ﷺ said the names most loved by Allah are Abdullah and Abdur-Rahman. The name can be given on the day of birth or the seventh day.",
    ref: "Muslim 2132",
  },
  {
    title: "Aqiqah on the seventh day",
    body: "Sacrifice two sheep for a boy and one for a girl, share the meat, shave the baby's head and give the name.",
    ref: "Abu Dawud 2834, 2838; Tirmidhi 1522",
  },
  {
    title: "Charity for the hair",
    body: "After shaving the head, give the weight of the hair in silver (or its value) in charity, as the Prophet ﷺ told Fatimah for al-Hasan.",
    ref: "Tirmidhi 1519",
  },
  {
    title: "Ask Allah to protect your child",
    body: "The Prophet ﷺ sought protection for al-Hasan and al-Husain with these words.",
    arabic: "أُعِيذُكَ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ",
    meaning: "I seek protection for you in the perfect words of Allah from every devil, every harmful creature and every evil eye.",
    ref: "Bukhari 3371",
  },
  {
    title: "Circumcision for boys",
    body: "Part of the fitrah. Arrange it when your doctor advises.",
    ref: "Bukhari 5891",
  },
];

export const BAG_DEFAULTS = [
  ["Mother", "Hospital file and reports"],
  ["Mother", "ID and insurance papers"],
  ["Mother", "Comfortable clothes and a nightgown"],
  ["Mother", "Scarf and prayer clothes"],
  ["Mother", "Maternity pads"],
  ["Mother", "Nursing bras"],
  ["Mother", "Toiletries and a towel"],
  ["Mother", "Slippers and warm socks"],
  ["Mother", "Dates, snacks and water"],
  ["Mother", "Phone charger"],
  ["Mother", "Small Quran or dua book"],
  ["Baby", "3 or 4 baby suits"],
  ["Baby", "Cap, mittens and socks"],
  ["Baby", "Swaddle or soft blanket"],
  ["Baby", "Newborn nappies and wipes"],
  ["Baby", "A few dates for tahneek"],
  ["Baby", "Car seat for the ride home"],
].map(([group, text], i) => ({ id: `b-${i + 1}`, group, text, done: false, custom: false }));

// Names with good meanings. [name, meaning]
export const BOY_NAMES = [
  ["Abdullah", "Servant of Allah"], ["Abdur-Rahman", "Servant of the Most Merciful"], ["Muhammad", "Praised"], ["Ahmad", "Most praiseworthy"],
  ["Ibrahim", "Prophet Abraham"], ["Ismail", "Prophet Ishmael"], ["Ishaq", "Prophet Isaac"], ["Yaqub", "Prophet Jacob"], ["Yusuf", "Prophet Joseph"],
  ["Musa", "Prophet Moses"], ["Harun", "Prophet Aaron"], ["Dawud", "Prophet David"], ["Sulaiman", "Prophet Solomon"], ["Isa", "Prophet Jesus"],
  ["Yahya", "Prophet John; “he lives”"], ["Zakariya", "Prophet Zechariah"], ["Nuh", "Prophet Noah"], ["Yunus", "Prophet Jonah"], ["Ayyub", "Prophet Job"],
  ["Idris", "Prophet Enoch"], ["Ilyas", "Prophet Elijah"], ["Luqman", "The wise man of Surah Luqman"], ["Imran", "Father of Maryam; prosperity"],
  ["Umar", "Long life"], ["Uthman", "Name of the third caliph"], ["Ali", "High, noble"], ["Hasan", "Good, handsome"], ["Husain", "Little good one"],
  ["Hamza", "Strong, steadfast"], ["Bilal", "Freshness, moisture"], ["Khalid", "Everlasting"], ["Saad", "Good fortune"], ["Zaid", "Growth, abundance"],
  ["Usama", "Lion"], ["Ammar", "Long-lived, one who builds"], ["Salman", "Safe, sound"], ["Anas", "Friendliness"], ["Talha", "A tree of Paradise"],
  ["Zubair", "Strong, firm"], ["Rayyan", "Gate of Paradise for those who fast"], ["Faris", "Knight"], ["Hamid", "Praising (Allah)"], ["Rashid", "Rightly guided"],
  ["Amin", "Trustworthy"], ["Zain", "Beauty, grace"], ["Yasir", "Easy, prosperous"], ["Tariq", "Morning star"], ["Bashir", "Bringer of good news"],
  ["Karim", "Generous, noble"], ["Ayman", "Blessed, on the right"], ["Mus'ab", "Name of a great Companion"], ["Junaid", "Soldier"],
];

export const GIRL_NAMES = [
  ["Maryam", "Mother of Prophet Isa"], ["Aisha", "Alive, full of life"], ["Fatimah", "Daughter of the Prophet ﷺ"], ["Khadijah", "Born early; wife of the Prophet ﷺ"],
  ["Zainab", "A fragrant tree; beauty"], ["Ruqayyah", "Rising, gentle"], ["Asiyah", "Wife of Pharaoh, a woman of faith"], ["Hajar", "Mother of Prophet Ismail"],
  ["Sarah", "Princess; wife of Prophet Ibrahim"], ["Hawwa", "Eve, mother of mankind"], ["Safiyyah", "Pure, chosen"], ["Hafsa", "Young lioness"],
  ["Sumayyah", "High, lofty"], ["Asma", "Lofty, excellent"], ["Aminah", "Trustworthy; mother of the Prophet ﷺ"], ["Halimah", "Gentle, patient"],
  ["Sakinah", "Tranquillity"], ["Rahma", "Mercy"], ["Noor", "Light"], ["Huda", "Guidance"], ["Iman", "Faith"], ["Jannah", "Paradise"],
  ["Firdaws", "The highest garden of Paradise"], ["Kawthar", "Abundance; a river in Paradise"], ["Tasnim", "A spring in Paradise"], ["Hana", "Happiness"],
  ["Layla", "Night"], ["Inaya", "Care, concern"], ["Aaliyah", "Exalted, high"], ["Amira", "Princess, leader"], ["Bushra", "Good news"],
  ["Dua", "Prayer, supplication"], ["Farah", "Joy"], ["Hiba", "Gift"], ["Israa", "Night journey"], ["Malak", "Angel"], ["Najma", "Star"],
  ["Salma", "Peaceful, safe"], ["Sana", "Brilliance, radiance"], ["Yasmin", "Jasmine flower"], ["Zahra", "Radiant, a flower"], ["Maimunah", "Blessed"],
  ["Barakah", "Blessing"], ["Habibah", "Beloved"], ["Raheema", "Merciful, kind"], ["Muna", "Wishes, hopes"], ["Rania", "Gazing, queenly"],
  ["Lubna", "A fragrant tree"],
];

// Calm words for the last weeks and for labour: names of Allah, ayahs and a
// Prophetic dua. Read them slowly, one at a time.
export const AFFIRMATIONS = [
  {
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
    meaning: "So surely with hardship comes ease. Surely with hardship comes ease.",
    ref: "Ash-Sharh 94:5–6",
  },
  {
    arabic: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
    meaning: "Allah does not burden a soul beyond what it can bear.",
    ref: "Al-Baqarah 2:286",
  },
  {
    arabic: "اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا",
    meaning: "O Allah, nothing is easy except what You make easy, and You make the difficult easy if You will.",
    ref: "Ibn Hibban 974",
  },
  {
    arabic: "أَلَّا تَحْزَنِي قَدْ جَعَلَ رَبُّكِ تَحْتَكِ سَرِيًّا",
    meaning: "Do not grieve. Your Lord has placed a stream beneath you. (Said to Maryam in her labour.)",
    ref: "Maryam 19:24",
  },
  {
    arabic: "سَيَجْعَلُ اللَّهُ بَعْدَ عُسْرٍ يُسْرًا",
    meaning: "Allah will bring about ease after hardship.",
    ref: "At-Talaq 65:7",
  },
  {
    arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    meaning: "Allah is enough for us, and He is the best to rely on.",
    ref: "Al-Imran 3:173",
  },
  {
    arabic: "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ",
    meaning: "There is no god but You, glory be to You; I have been among the wrongdoers. (The dua of Yunus in his distress.)",
    ref: "Al-Anbiya 21:87",
  },
  {
    arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    meaning: "Truly, in the remembrance of Allah hearts find rest.",
    ref: "Ar-Ra'd 13:28",
  },
  {
    arabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    meaning: "Indeed, Allah is with those who are patient.",
    ref: "Al-Baqarah 2:153",
  },
  {
    arabic: "يَا لَطِيفُ",
    meaning: "Al-Latif: the Most Gentle, who brings ease in ways you do not see.",
    ref: "Name of Allah (Al-Mulk 67:14)",
  },
  {
    arabic: "يَا قَوِيُّ",
    meaning: "Al-Qawiyy: the All-Strong. Ask Him for strength.",
    ref: "Name of Allah (Hud 11:66)",
  },
  {
    arabic: "يَا سَلَامُ",
    meaning: "As-Salam: the Source of Peace. Ask Him to bring you and your baby through safely.",
    ref: "Name of Allah (Al-Hashr 59:23)",
  },
];
