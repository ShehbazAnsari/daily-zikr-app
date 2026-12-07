import { TOLA_G, NISAB_G, cleanZakat, fmtMoney, parseAmount, zakatCalc, ZAKAT_DEFAULT } from "../src/zakat";
import { initialState, sanitize, setZakat } from "../src/state/logic";

const z = (patch) => ({ ...ZAKAT_DEFAULT, ...patch });

describe("zakatCalc", () => {
  it("is 2.5% of savings above the nisab", () => {
    const r = zakatCalc(z({ silverPrice: 100, cash: 50_000, bank: 150_000 }));
    expect(r.nisab).toBeCloseTo(61_236);
    expect(r.due).toBe(true);
    expect(r.zakat).toBe(5_000);
  });
  it("nothing is due below the nisab", () => {
    const r = zakatCalc(z({ silverPrice: 100, cash: 60_000 }));
    expect(r.due).toBe(false);
    expect(r.zakat).toBe(0);
    expect(r.progress).toBeCloseTo(60_000 / 61_236);
  });
  it("needs the price of the nisab metal", () => {
    const r = zakatCalc(z({ cash: 1_000_000 }));
    expect(r.nisabNeedsPrice).toBe(true);
    expect(r.due).toBe(false);
  });
  it("counts gold by purity and silver by weight", () => {
    const r = zakatCalc(z({ goldPrice: 7_000, karat: 22, goldWt: 24, silverPrice: 90, silverWt: 100 }));
    expect(r.goldValue).toBeCloseTo(24 * (22 / 24) * 7_000);
    expect(r.silverValue).toBeCloseTo(9_000);
  });
  it("works in tola too", () => {
    const g = zakatCalc(z({ goldPrice: 7_000, goldWt: TOLA_G * 2, karat: 24, nisab: "gold" }));
    const t = zakatCalc(z({ unit: "tola", goldPrice: 7_000 * TOLA_G, goldWt: 2, karat: 24, nisab: "gold" }));
    expect(t.goldValue).toBeCloseTo(g.goldValue, 4);
    expect(t.nisab).toBeCloseTo(NISAB_G.gold * 7_000, 4);
  });
  it("takes away debts due now, never below zero", () => {
    const r = zakatCalc(z({ silverPrice: 100, cash: 300_000, debts: 100_000 }));
    expect(r.net).toBe(200_000);
    expect(r.zakat).toBe(5_000);
    expect(zakatCalc(z({ silverPrice: 100, cash: 10, debts: 100 })).net).toBe(0);
  });
  it("adds business, investments, money owed and other", () => {
    const r = zakatCalc(z({ silverPrice: 100, business: 100_000, investments: 50_000, owed: 30_000, other: 20_000 }));
    expect(r.trade).toBe(200_000);
    expect(r.zakat).toBe(5_000);
  });
  it("flags metal typed without its price", () => {
    expect(zakatCalc(z({ goldWt: 10 })).missingPrice).toBe(true);
    expect(zakatCalc(z({ goldWt: 10, goldPrice: 1 })).missingPrice).toBe(false);
  });
});

describe("saved zakat data is cleaned", () => {
  it("drops bad values", () => {
    const c = cleanZakat({ cash: -5, bank: "1000", goldPrice: Infinity, karat: 23, currency: "<b>", unit: "x", nisab: "copper", evil: 1 });
    expect(c).toEqual(ZAKAT_DEFAULT);
  });
  it("caps huge numbers", () => {
    expect(cleanZakat({ cash: 1e20 }).cash).toBe(1e12);
  });
  it("lives in app state and survives a save", () => {
    let s = setZakat(initialState(), { cash: 500, currency: "AED" });
    expect(s.zakat.cash).toBe(500);
    const back = sanitize(JSON.parse(JSON.stringify(s)));
    expect(back.zakat).toMatchObject({ cash: 500, currency: "AED" });
    expect(sanitize({ ...s, zakat: undefined }).zakat).toEqual(ZAKAT_DEFAULT);
  });
});

describe("money and typing", () => {
  it("groups rupees the Indian way", () => {
    expect(fmtMoney(1234567.4, "₹")).toBe("₹12,34,567");
    expect(fmtMoney(999, "₹")).toBe("₹999");
    expect(fmtMoney(1234567, "$")).toBe("$1,234,567");
    expect(fmtMoney(5000, "AED")).toBe("AED 5,000");
  });
  it("reads typed amounts", () => {
    expect(parseAmount("1,25,000")).toBe(125000);
    expect(parseAmount("12.5")).toBe(12.5);
    expect(parseAmount("")).toBe(0);
    expect(parseAmount("1.2.3")).toBe(1.23);
  });
});
