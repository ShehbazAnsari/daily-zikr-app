"""Writes store/play/<locale>/ (title, short and full description, release notes) from
the table in STORE_LISTING.md and full_<lang>.txt, and checks every length limit."""
import os, re, json, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LANG = {"en-US":"en","hi-IN":"hi","ur":"ur","ar":"ar","bn-BD":"bn","id":"id","ms":"ms","tr-TR":"tr","fa":"fa","fr-FR":"fr","ru-RU":"ru","sw":"sw","es-ES":"es","de-DE":"de","ta-IN":"ta"}
NOTES = {
 "en":"First release: the full Quran with tajweed, Tasbeeh counter, prayer times, duas and adhkar, a Ramadan tracker and a section for expecting mothers.",
 "hi":"पहला वर्ज़न: तजवीद वाला पूरा क़ुरआन, तस्बीह काउंटर, नमाज़ के वक़्त, दुआएँ और अज़कार, रमज़ान ट्रैकर और होने वाली माँओं के लिए ख़ास हिस्सा।",
 "ur":"پہلا ورژن: تجوید کے ساتھ مکمل قرآن، تسبیح کاؤنٹر، اوقاتِ نماز، دعائیں اور اذکار، رمضان ٹریکر اور ہونے والی ماؤں کے لیے خاص حصہ۔",
 "ar":"الإصدار الأول: القرآن كاملًا بالتجويد، عدّاد التسبيح، مواقيت الصلاة، الأدعية والأذكار، متابعة رمضان وقسم خاص للأمهات الحوامل.",
 "bn":"প্রথম সংস্করণ: তাজবীদসহ পূর্ণ কুরআন, তাসবিহ কাউন্টার, নামাজের সময়, দোয়া ও আজকার, রমজান ট্র্যাকার এবং হবু মায়েদের জন্য বিশেষ অংশ।",
 "id":"Rilis pertama: Al-Quran lengkap bertajwid, penghitung tasbih, jadwal salat, doa dan zikir, pelacak Ramadan dan bagian khusus untuk ibu hamil.",
 "ms":"Keluaran pertama: Al-Quran lengkap bertajwid, pengira tasbih, waktu solat, doa dan zikir, penjejak Ramadan dan bahagian khas untuk ibu mengandung.",
 "tr":"İlk sürüm: tecvidli tam Kur'an, tesbih sayacı, namaz vakitleri, dualar ve zikirler, Ramazan takibi ve anne adayları için özel bölüm.",
 "fa":"نسخهٔ نخست: قرآن کامل با تجوید، شمارندهٔ تسبیح، اوقات نماز، دعاها و اذکار، پیگیری رمضان و بخشی ویژه برای مادران باردار.",
 "fr":"Première version : le Coran complet avec tajwid, compteur de tasbih, heures de prière, douas et adhkar, suivi du Ramadan et un espace pour les futures mamans.",
 "ru":"Первая версия: весь Коран с таджвидом, счётчик тасбиха, время намаза, дуа и азкары, трекер Рамадана и раздел для будущих мам.",
 "sw":"Toleo la kwanza: Qur'ani nzima na tajwidi, kihesabu cha tasbihi, nyakati za swala, dua na adhkar, kifuatiliaji cha Ramadhani na sehemu ya akina mama wajawazito.",
 "es":"Primera versión: el Corán completo con tajwid, contador de tasbih, horarios de oración, duas y adhkar, seguimiento de Ramadán y una sección para futuras mamás.",
 "de":"Erste Version: der ganze Koran mit Tadschwid, Tasbih-Zähler, Gebetszeiten, Duas und Adhkar, Ramadan-Tracker und ein Bereich für werdende Mütter.",
 "ta":"முதல் பதிப்பு: தஜ்வீதுடன் முழு குர்ஆன், தஸ்பீஹ் கவுண்டர், தொழுகை நேரங்கள், துஆக்கள், அத்கார், ரமலான் டிராக்கர் மற்றும் கர்ப்பிணித் தாய்மார்களுக்கான பகுதி.",
}
rows = {}
for line in open(os.path.join(ROOT, "STORE_LISTING.md"), encoding="utf8"):
    m = re.match(r"^\| [A-Z][a-z]+ \| ([a-zA-Z-]+) \| (.+?) \| (.+?) \|$", line.strip())
    if m: rows[m[1]] = (m[2], m[3])
bad = []
out = {}
for code, lang in LANG.items():
    title, short = rows[code]
    full = open(os.path.join(HERE, f"full_{lang}.txt"), encoding="utf8").read().strip()
    notes = NOTES[lang]
    for name, text, cap in (("title", title, 30), ("short", short, 80), ("full", full, 4000), ("notes", notes, 500)):
        if len(text) > cap: bad.append((code, name, len(text), cap))
    if "shehbaz2499@gmail.com" not in full: bad.append((code, "email missing"))
    d = os.path.join(HERE, "play", code); os.makedirs(os.path.join(d, "changelogs"), exist_ok=True)
    for fn, text in (("title.txt", title), ("short_description.txt", short), ("full_description.txt", full), ("changelogs/1.txt", notes)):
        open(os.path.join(d, fn), "w", encoding="utf8").write(text + "\n")
    out[code] = {"title": title, "short": short, "full": len(full), "notes": len(notes)}
if bad: sys.exit(f"too long or missing: {bad}")
print(json.dumps({k: v["full"] for k, v in out.items()}))
