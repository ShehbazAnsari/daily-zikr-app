// The languages the app speaks, with each one's own name for itself.
// English stays the default. Kept free of the big translation lists so
// state code can check a saved language without loading them.
export const LANGS = [
  ["en", "English"],
  ["ar", "العربية"],
  ["ur", "اردو"],
  ["hi", "हिन्दी"],
  ["bn", "বাংলা"],
  ["id", "Bahasa Indonesia"],
  ["ms", "Bahasa Melayu"],
  ["tr", "Türkçe"],
  ["fa", "فارسی"],
  ["fr", "Français"],
  ["ru", "Русский"],
  ["sw", "Kiswahili"],
  ["es", "Español"],
  ["de", "Deutsch"],
  ["ta", "தமிழ்"],
];
export const LANG_CODES = LANGS.map(([k]) => k);
// Written right to left where the language is: Arabic, Urdu and Persian.
export const RTL_LANGS = ["ar", "ur", "fa"];
export const isLang = (k) => typeof k === "string" && LANG_CODES.includes(k);
