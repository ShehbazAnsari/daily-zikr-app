// Cities to pick from when location is off, with their country so the right
// calculation method can be chosen. Coordinates to two decimals.
const LIST = [
  // South Asia
  ["Mumbai", "IN", 19.08, 72.88], ["Delhi", "IN", 28.61, 77.21], ["Hyderabad", "IN", 17.39, 78.49], ["Bengaluru", "IN", 12.97, 77.59],
  ["Kolkata", "IN", 22.57, 88.36], ["Chennai", "IN", 13.08, 80.27], ["Lucknow", "IN", 26.85, 80.95], ["Ahmedabad", "IN", 23.02, 72.57],
  ["Pune", "IN", 18.52, 73.86], ["Srinagar", "IN", 34.08, 74.8], ["Patna", "IN", 25.59, 85.14], ["Gorakhpur", "IN", 26.76, 83.37],
  ["Deoria", "IN", 26.5, 83.78], ["Bhopal", "IN", 23.26, 77.41], ["Kozhikode", "IN", 11.26, 75.78], ["Jaipur", "IN", 26.91, 75.79],
  ["Karachi", "PK", 24.86, 67.01], ["Lahore", "PK", 31.55, 74.34], ["Islamabad", "PK", 33.68, 73.05], ["Dhaka", "BD", 23.81, 90.41],
  ["Chittagong", "BD", 22.36, 91.78], ["Kabul", "AF", 34.56, 69.21], ["Colombo", "LK", 6.93, 79.86], ["Kathmandu", "NP", 27.72, 85.32],
  ["Male", "MV", 4.18, 73.51],
  // Gulf and Middle East
  ["Makkah", "SA", 21.42, 39.83], ["Madinah", "SA", 24.47, 39.61], ["Riyadh", "SA", 24.71, 46.68], ["Jeddah", "SA", 21.49, 39.19],
  ["Dammam", "SA", 26.43, 50.1], ["Dubai", "AE", 25.2, 55.27], ["Abu Dhabi", "AE", 24.45, 54.38], ["Sharjah", "AE", 25.35, 55.42],
  ["Doha", "QA", 25.29, 51.53], ["Kuwait City", "KW", 29.38, 47.99], ["Manama", "BH", 26.23, 50.59], ["Muscat", "OM", 23.59, 58.41],
  ["Amman", "JO", 31.95, 35.93], ["Jerusalem", "PS", 31.78, 35.23], ["Beirut", "LB", 33.89, 35.5], ["Damascus", "SY", 33.51, 36.29],
  ["Baghdad", "IQ", 33.31, 44.36], ["Tehran", "IR", 35.69, 51.39], ["Sana'a", "YE", 15.37, 44.19], ["Istanbul", "TR", 41.01, 28.98],
  ["Ankara", "TR", 39.93, 32.86],
  // Africa
  ["Cairo", "EG", 30.04, 31.24], ["Alexandria", "EG", 31.2, 29.92], ["Khartoum", "SD", 15.5, 32.56], ["Casablanca", "MA", 33.57, -7.59],
  ["Algiers", "DZ", 36.75, 3.06], ["Tunis", "TN", 36.81, 10.18], ["Tripoli", "LY", 32.89, 13.19], ["Lagos", "NG", 6.52, 3.38],
  ["Kano", "NG", 12, 8.52], ["Nairobi", "KE", -1.29, 36.82], ["Mogadishu", "SO", 2.05, 45.32], ["Dakar", "SN", 14.72, -17.47],
  ["Johannesburg", "ZA", -26.2, 28.05], ["Cape Town", "ZA", -33.92, 18.42],
  // South-East Asia
  ["Kuala Lumpur", "MY", 3.14, 101.69], ["Singapore", "SG", 1.35, 103.82], ["Jakarta", "ID", -6.21, 106.85], ["Surabaya", "ID", -7.25, 112.75],
  ["Bandar Seri Begawan", "BN", 4.9, 114.94], ["Bangkok", "TH", 13.76, 100.5], ["Manila", "PH", 14.6, 120.98],
  // Europe
  ["London", "GB", 51.51, -0.13], ["Birmingham", "GB", 52.49, -1.89], ["Manchester", "GB", 53.48, -2.24], ["Glasgow", "GB", 55.86, -4.25],
  ["Dublin", "IE", 53.35, -6.26], ["Paris", "FR", 48.86, 2.35], ["Berlin", "DE", 52.52, 13.4], ["Amsterdam", "NL", 52.37, 4.9],
  ["Brussels", "BE", 50.85, 4.35], ["Madrid", "ES", 40.42, -3.7], ["Rome", "IT", 41.9, 12.5], ["Vienna", "AT", 48.21, 16.37],
  ["Stockholm", "SE", 59.33, 18.07], ["Oslo", "NO", 59.91, 10.75], ["Copenhagen", "DK", 55.68, 12.57], ["Moscow", "RU", 55.76, 37.62],
  ["Sarajevo", "BA", 43.86, 18.41],
  // Americas and Oceania
  ["New York", "US", 40.71, -74.01], ["Chicago", "US", 41.88, -87.63], ["Houston", "US", 29.76, -95.37], ["Los Angeles", "US", 34.05, -118.24],
  ["Detroit", "US", 42.33, -83.05], ["Toronto", "CA", 43.65, -79.38], ["Montreal", "CA", 45.5, -73.57], ["Vancouver", "CA", 49.28, -123.12],
  ["Sao Paulo", "BR", -23.55, -46.63], ["Sydney", "AU", -33.87, 151.21], ["Melbourne", "AU", -37.81, 144.96], ["Auckland", "NZ", -36.85, 174.76],
];

export const CITIES = LIST.map(([name, country, lat, lon]) => ({ name, country, lat, lon })).sort((a, b) =>
  a.name.localeCompare(b.name)
);

// The usual calculation method and Asr time in each country. Anywhere else
// gets the Muslim World League method with the standard Asr.
const SOUTH_ASIA_HANAFI = ["IN", "PK", "BD", "AF"];
const METHOD_BY_COUNTRY = {
  IN: "Karachi", PK: "Karachi", BD: "Karachi", AF: "Karachi", LK: "Karachi", NP: "Karachi", MV: "Karachi",
  SA: "UmmAlQura", YE: "UmmAlQura", BH: "UmmAlQura", OM: "UmmAlQura",
  AE: "Dubai", QA: "Qatar", KW: "Kuwait", IR: "Tehran", TR: "Turkey",
  EG: "Egyptian", SD: "Egyptian", LY: "Egyptian", SY: "Egyptian", LB: "Egyptian", JO: "Egyptian", PS: "Egyptian", IQ: "Egyptian",
  MY: "Singapore", SG: "Singapore", ID: "Singapore", BN: "Singapore",
  US: "NorthAmerica", CA: "NorthAmerica",
  GB: "MoonsightingCommittee", IE: "MoonsightingCommittee",
};

export function regionDefaults(country) {
  const c = typeof country === "string" ? country.toUpperCase() : "";
  return {
    method: METHOD_BY_COUNTRY[c] || "MuslimWorldLeague",
    asr: SOUTH_ASIA_HANAFI.includes(c) || c === "TR" ? "Hanafi" : "Shafi",
  };
}

const km = (a, b) => {
  const r = Math.PI / 180;
  const x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.sqrt(x * x + y * y) * 6371;
};

// Nearest listed city, when it is close enough to tell the country.
export function nearestCity(lat, lon, maxKm = 400) {
  let best = null;
  let bestD = Infinity;
  for (const c of CITIES) {
    const d = km({ lat, lon }, c);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return bestD <= maxKm ? best : null;
}

// The city picker's search: by the start of any word first ("del" finds
// Delhi before Adelaide), then anywhere in the name. Case and accents ignored.
const fold = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function searchCities(query) {
  const q = fold(String(query || "").trim()).slice(0, 40);
  if (!q) return CITIES;
  const starts = [];
  const inside = [];
  for (const c of CITIES) {
    const n = fold(c.name);
    if (n.startsWith(q) || n.split(/[\s,()-]+/).some((w) => w.startsWith(q))) starts.push(c);
    else if (n.includes(q)) inside.push(c);
  }
  return [...starts, ...inside];
}
