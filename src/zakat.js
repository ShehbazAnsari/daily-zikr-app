// Zakat calculator: pure sums, so they can be tested. The rules followed:
// - 2.5% of zakatable wealth held for one lunar year (hawl),
// - only when the total, after debts due now, reaches the nisab,
// - nisab = 87.48 g of gold or 612.36 g of silver (7.5 / 52.5 tola),
// - gold and silver are counted by their pure metal (karat / 24),
// - jewellery is included (the Hanafi view; other schools differ on jewellery
//   that is worn, which the screen says).

export const TOLA_G = 11.6638;
export const NISAB_G = { gold: 87.48, silver: 612.36 };
export const RATE = 0.025;
export const KARATS = [24, 22, 21, 18];
export const CURRENCIES = ["₹", "$", "£", "€", "AED", "SAR", "PKR", "BDT", "RM"];

// Every money or weight the user can type, in the order the screen asks.
export const MONEY = ["cash", "bank", "business", "investments", "owed", "other", "debts"];
export const WEIGHTS = ["goldWt", "silverWt"];
export const PRICES = ["goldPrice", "silverPrice"];

export const ZAKAT_DEFAULT = {
  currency: "₹",
  unit: "g", // "g" or "tola": weights and metal prices use the same unit
  nisab: "silver",
  karat: 22,
  goldPrice: 0, // 24K, per gram or per tola
  silverPrice: 0,
  goldWt: 0,
  silverWt: 0,
  cash: 0,
  bank: 0,
  business: 0,
  investments: 0,
  owed: 0,
  other: 0,
  debts: 0,
};

const MAX = { money: 1e12, price: 1e8, weight: 1e6 };
const num = (v, max) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0);

// Saved data is never trusted: keep known keys with sane numbers only.
export function cleanZakat(raw) {
  const z = raw && typeof raw === "object" ? raw : {};
  const out = { ...ZAKAT_DEFAULT };
  out.currency = CURRENCIES.includes(z.currency) ? z.currency : ZAKAT_DEFAULT.currency;
  out.unit = z.unit === "tola" ? "tola" : "g";
  out.nisab = z.nisab === "gold" ? "gold" : "silver";
  out.karat = KARATS.includes(z.karat) ? z.karat : ZAKAT_DEFAULT.karat;
  for (const k of MONEY) out[k] = num(z[k], MAX.money);
  for (const k of PRICES) out[k] = num(z[k], MAX.price);
  for (const k of WEIGHTS) out[k] = num(z[k], MAX.weight);
  return out;
}

const perGram = (price, unit) => (unit === "tola" ? price / TOLA_G : price);
const grams = (w, unit) => (unit === "tola" ? w * TOLA_G : w);

export function zakatCalc(input) {
  const z = cleanZakat(input);
  const goldG = grams(z.goldWt, z.unit);
  const silverG = grams(z.silverWt, z.unit);
  const goldGram = perGram(z.goldPrice, z.unit);
  const silverGram = perGram(z.silverPrice, z.unit);
  const goldValue = goldG * (z.karat / 24) * goldGram;
  const silverValue = silverG * silverGram;
  const cash = z.cash + z.bank;
  const trade = z.business + z.investments + z.owed + z.other;
  const assets = cash + goldValue + silverValue + trade;
  const net = Math.max(0, assets - z.debts);
  const priceForNisab = z.nisab === "gold" ? goldGram : silverGram;
  const nisab = priceForNisab > 0 ? NISAB_G[z.nisab] * priceForNisab : null;
  // Metal typed without its price would be counted as nothing: say so.
  const missingPrice = (z.goldWt > 0 && !z.goldPrice) || (z.silverWt > 0 && !z.silverPrice);
  const due = nisab !== null && net > 0 && net >= nisab;
  return {
    goldValue,
    silverValue,
    cash,
    trade,
    assets,
    debts: z.debts,
    net,
    nisab,
    nisabNeedsPrice: nisab === null,
    missingPrice,
    due,
    zakat: due ? net * RATE : 0,
    nisabGrams: NISAB_G[z.nisab],
    progress: nisab ? Math.min(1, net / nisab) : 0,
  };
}

// 1234567.5 -> "12,34,568" for South Asian currencies, "1,234,568" otherwise.
// Done by hand: not every phone's JavaScript has full Intl support.
export function fmtMoney(n, currency = "₹") {
  const v = Math.round(Math.max(0, n || 0));
  const s = String(v);
  let out;
  if (["₹", "PKR", "BDT"].includes(currency) && s.length > 3) {
    const last = s.slice(-3);
    const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    out = `${rest},${last}`;
  } else {
    out = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  const sym = currency.length > 1 ? `${currency} ` : currency;
  return `${sym}${out}`;
}

// What a person typed into a number box -> a number (or 0).
export function parseAmount(text) {
  const clean = String(text || "").replace(/[^0-9.]/g, "");
  const [a, ...b] = clean.split(".");
  const v = Number(b.length ? `${a}.${b.join("")}` : a);
  return Number.isFinite(v) ? v : 0;
}

// The eight who may receive zakat, Surah At-Tawbah 9:60.
export const RECIPIENTS = [
  "The poor (fuqara')",
  "The needy (masakin)",
  "Those who collect zakat",
  "Those whose hearts are to be won over",
  "Freeing those in bondage",
  "Those in debt",
  "In the cause of Allah",
  "The stranded traveller",
];
