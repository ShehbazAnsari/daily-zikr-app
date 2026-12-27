# Builds src/data/dawat/<language>.js from design/dawat/*.txt (title|body, one a line).
# References are written @b555 (Bukhari 555), @m (Muslim), @d (Abu Dawud), @t (Tirmidhi),
# @h (Al-Hakim), @q2:238 (Quran), so a number can never differ from one language to another:
# every line is checked against the English one.
import json, os, re, sys
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dawat")
OUT = os.path.join(H, "../../src/data/dawat")
N = {  # b, m, d, t, h, q
 "en": "Bukhari|Muslim|Abu Dawud|Tirmidhi|Al-Hakim|Quran", "bn": "বুখারি|মুসলিম|আবু দাউদ|তিরমিজি|হাকিম|কুরআন",
 "hi": "बुख़ारी|मुस्लिम|अबू दाऊद|तिर्मिज़ी|हाकिम|क़ुरआन", "ur": "بخاری|مسلم|ابو داؤد|ترمذی|حاکم|قرآن",
 "ar": "البخاري|مسلم|أبو داود|الترمذي|الحاكم|القرآن", "fa": "بخاری|مسلم|ابوداود|ترمذی|حاکم|قرآن",
 "id": "Bukhari|Muslim|Abu Dawud|Tirmidzi|Al-Hakim|Al-Qur'an", "ms": "Bukhari|Muslim|Abu Daud|Tirmizi|Al-Hakim|al-Quran",
 "tr": "Buhârî|Müslim|Ebû Dâvûd|Tirmizî|Hâkim|Kur'an", "fr": "Bukhari|Muslim|Abu Dawud|Tirmidhi|Al-Hakim|Coran",
 "es": "Bukhari|Muslim|Abu Dawud|Tirmidhi|Al-Hakim|Corán", "de": "Bukhari|Muslim|Abu Dawud|Tirmidhi|Al-Hakim|Quran",
 "ru": "Бухари|Муслим|Абу Дауд|Тирмизи|Аль-Хаким|Коран", "sw": "Bukhari|Muslim|Abu Dawud|Tirmidhi|Al-Hakim|Qurani",
 "ta": "புகாரி|முஸ்லிம்|அபூ தாவூத்|திர்மிதி|ஹாகிம்|குர்ஆன்",
}
REF = re.compile(r"@([bmdthq])(\d+(?::\d+(?:-\d+)?)?)")
def read(name):
    out, k = {}, None
    for ln in open(os.path.join(H, name + ".txt"), encoding="utf-8").read().splitlines():
        if not ln.strip(): continue
        if ln[0] == "#": k = ln[1:]; out[k] = []; continue
        a, b = ln.split("|"); out[k].append((a.strip(), b.strip()))
    return out
en = read("en")
bad = []
os.makedirs(OUT, exist_ok=True)
for lang, names in N.items():
    d = read(lang); nm = dict(zip("bmdthq", names.split("|")))
    if [(k, len(v)) for k, v in d.items()] != [(k, len(v)) for k, v in en.items()]: bad.append((lang, "shape", [(k, len(v), len(en.get(k, []))) for k, v in d.items() if len(v) != len(en.get(k, []))]))
    for k in en:
        for i, ((a, b), (x, y)) in enumerate(zip(en[k], d.get(k, []))):
            for what, f in (("ref", lambda s: REF.findall(s)), ("blank", lambda s: sorted(re.findall(r"\{\w+\}", s))), ("saw", lambda s: ["ﷺ"] if "ﷺ" in s else []), ("emoji", lambda s: re.findall(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]", s))):
                if (f(a) != f(x) or f(b) != f(y)) and not (what == "saw" and f(y)): bad.append((lang, k, i + 1, what, x, y[:60]))
    body = ",\n".join("  %s: [\n%s\n  ]" % (k, "\n".join("    %s," % json.dumps([REF.sub(lambda m: f"({nm[m[1]]} {m[2]})", s) for s in p], ensure_ascii=False) for p in v)) for k, v in d.items())
    open(os.path.join(OUT, lang + ".js"), "w", encoding="utf-8").write("// Made by design/dawat.py from design/dawat/%s.txt. Change it there.\nexport default {\n%s,\n};\n" % (lang, body))
for x in bad: print(*x)
print(len(N), "languages,", sum(map(len, en.values())), "each,", len(bad), "to look at"); sys.exit(bool(bad))
