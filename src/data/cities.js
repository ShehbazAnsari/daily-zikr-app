// Cities to pick from when location is off, with their country so the right
// calculation method can be chosen. Coordinates to two decimals.
const LIST = [
  // South Asia
  ["Mumbai", "IN", 19.08, 72.88], ["Delhi", "IN", 28.61, 77.21], ["Hyderabad", "IN", 17.39, 78.49], ["Bengaluru", "IN", 12.97, 77.59],
  ["Kolkata", "IN", 22.57, 88.36], ["Chennai", "IN", 13.08, 80.27], ["Lucknow", "IN", 26.85, 80.95], ["Ahmedabad", "IN", 23.02, 72.57],
  ["Pune", "IN", 18.52, 73.86], ["Srinagar", "IN", 34.08, 74.8], ["Patna", "IN", 25.59, 85.14], ["Gorakhpur", "IN", 26.76, 83.37],
  ["Deoria", "IN", 26.5, 83.78], ["Bhopal", "IN", 23.26, 77.41], ["Kozhikode", "IN", 11.26, 75.78, "KL"], ["Jaipur", "IN", 26.91, 75.79],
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
  ["Stockholm", "SE", 59.33, 18.07], ["Oslo", "NO", 59.91, 10.75], ["Copenhagen", "DK", 55.68, 12.57], ["Moscow", "RU", 55.76, 37.62, null, "Europe/Moscow"],
  ["Sarajevo", "BA", 43.86, 18.41],
  // Americas and Oceania
  ["New York", "US", 40.71, -74.01], ["Chicago", "US", 41.88, -87.63, null, "America/Chicago"], ["Houston", "US", 29.76, -95.37, null, "America/Chicago"], ["Los Angeles", "US", 34.05, -118.24, null, "America/Los_Angeles"],
  ["Detroit", "US", 42.33, -83.05], ["Toronto", "CA", 43.65, -79.38], ["Montreal", "CA", 45.5, -73.57], ["Vancouver", "CA", 49.28, -123.12, null, "America/Vancouver"],
  ["Sao Paulo", "BR", -23.55, -46.63, null, "America/Sao_Paulo"], ["Sydney", "AU", -33.87, 151.21], ["Melbourne", "AU", -37.81, 144.96, null, "Australia/Melbourne"], ["Auckland", "NZ", -36.85, 174.76],
  ["Kochi", "IN", 9.93, 76.27, "KL"], ["Thiruvananthapuram", "IN", 8.52, 76.94, "KL"], ["Malappuram", "IN", 11.05, 76.07, "KL"], ["Kannur", "IN", 11.87, 75.37, "KL"],
  ["Coimbatore", "IN", 11.02, 76.96], ["Mangaluru", "IN", 12.91, 74.86], ["Madurai", "IN", 9.93, 78.12], ["Nagpur", "IN", 21.15, 79.09],
  ["Surat", "IN", 21.17, 72.83], ["Aurangabad", "IN", 19.88, 75.34], ["Malegaon", "IN", 20.55, 74.53], ["Indore", "IN", 22.72, 75.86],
  ["Kanpur", "IN", 26.45, 80.33], ["Varanasi", "IN", 25.32, 82.97], ["Prayagraj", "IN", 25.44, 81.85], ["Agra", "IN", 27.18, 78.01],
  ["Aligarh", "IN", 27.88, 78.08], ["Meerut", "IN", 28.98, 77.71], ["Bareilly", "IN", 28.37, 79.43], ["Moradabad", "IN", 28.84, 78.77],
  ["Ranchi", "IN", 23.34, 85.31], ["Raipur", "IN", 21.25, 81.63], ["Bhubaneswar", "IN", 20.3, 85.82], ["Guwahati", "IN", 26.14, 91.74],
  ["Siliguri", "IN", 26.73, 88.4], ["Vijayawada", "IN", 16.51, 80.65], ["Visakhapatnam", "IN", 17.69, 83.22], ["Jodhpur", "IN", 26.24, 73.02], ["Jammu", "IN", 32.73, 74.86],
  ["Faisalabad", "PK", 31.42, 73.08], ["Multan", "PK", 30.2, 71.47], ["Peshawar", "PK", 34.01, 71.58], ["Quetta", "PK", 30.18, 66.98],
  ["Sylhet", "BD", 24.9, 91.87], ["Rajshahi", "BD", 24.37, 88.6], ["Khulna", "BD", 22.82, 89.55], ["Kandahar", "AF", 31.61, 65.71],
  ["Herat", "AF", 34.35, 62.2], ["Mazar-i-Sharif", "AF", 36.71, 67.11], ["Kandy", "LK", 7.29, 80.63], ["Batticaloa", "LK", 7.72, 81.7], ["Yangon", "MM", 16.84, 96.17],
  // Central Asia and the Caucasus
  ["Tashkent", "UZ", 41.3, 69.24], ["Samarkand", "UZ", 39.65, 66.96], ["Almaty", "KZ", 43.24, 76.89], ["Astana", "KZ", 51.17, 71.45],
  ["Bishkek", "KG", 42.87, 74.59], ["Dushanbe", "TJ", 38.56, 68.79], ["Ashgabat", "TM", 37.96, 58.33], ["Baku", "AZ", 40.41, 49.87],
  // More of the Middle East and Turkey
  ["Tabuk", "SA", 28.38, 36.57], ["Abha", "SA", 18.22, 42.51], ["Aden", "YE", 12.79, 45.02], ["Salalah", "OM", 17.02, 54.09], ["Gaza", "PS", 31.5, 34.47],
  ["Aleppo", "SY", 36.2, 37.13], ["Basra", "IQ", 30.51, 47.78], ["Erbil", "IQ", 36.19, 44.01], ["Mashhad", "IR", 36.3, 59.61], ["Shiraz", "IR", 29.59, 52.58],
  ["Izmir", "TR", 38.42, 27.14], ["Gaziantep", "TR", 37.07, 37.38], ["Trabzon", "TR", 41, 39.72], ["Diyarbakir", "TR", 37.91, 40.24],
  // More of Africa
  ["Rabat", "MA", 34.02, -6.84], ["Marrakesh", "MA", 31.63, -8], ["Fes", "MA", 34.03, -5], ["Oran", "DZ", 35.7, -0.63], ["Aswan", "EG", 24.09, 32.9],
  ["Addis Ababa", "ET", 9.03, 38.74], ["Djibouti", "DJ", 11.59, 43.15], ["Hargeisa", "SO", 9.56, 44.06], ["Mombasa", "KE", -4.04, 39.67], ["Dar es Salaam", "TZ", -6.79, 39.21],
  ["Zanzibar", "TZ", -6.17, 39.2], ["Kampala", "UG", 0.35, 32.58], ["Accra", "GH", 5.6, -0.19], ["Abuja", "NG", 9.08, 7.4], ["Bamako", "ML", 12.64, -8],
  ["Niamey", "NE", 13.51, 2.11], ["Conakry", "GN", 9.64, -13.58], ["Nouakchott", "MR", 18.07, -15.96], ["Durban", "ZA", -29.86, 31.02], ["Port Louis", "MU", -20.16, 57.5],
  // More of South-East and East Asia
  ["Penang", "MY", 5.41, 100.33], ["Johor Bahru", "MY", 1.49, 103.74], ["Kota Bharu", "MY", 6.13, 102.24], ["Kota Kinabalu", "MY", 5.98, 116.07], ["Kuching", "MY", 1.55, 110.36],
  ["Bandung", "ID", -6.92, 107.61], ["Medan", "ID", 3.59, 98.67], ["Banda Aceh", "ID", 5.55, 95.32], ["Palembang", "ID", -2.98, 104.76], ["Yogyakarta", "ID", -7.8, 110.37],
  ["Makassar", "ID", -5.15, 119.43, null, "Asia/Makassar"], ["Banjarmasin", "ID", -3.32, 114.59], ["Jayapura", "ID", -2.54, 140.71, null, "Asia/Jayapura"], ["Cotabato", "PH", 7.22, 124.25], ["Hong Kong", "HK", 22.32, 114.17], ["Tokyo", "JP", 35.68, 139.69], ["Seoul", "KR", 37.57, 126.98],
  // More of Europe
  ["Bradford", "GB", 53.8, -1.76], ["Leicester", "GB", 52.64, -1.13], ["Cardiff", "GB", 51.48, -3.18], ["Marseille", "FR", 43.3, 5.37], ["Lyon", "FR", 45.76, 4.84],
  ["Hamburg", "DE", 53.55, 9.99], ["Cologne", "DE", 50.94, 6.96], ["Munich", "DE", 48.14, 11.58], ["Frankfurt", "DE", 50.11, 8.68], ["Barcelona", "ES", 41.39, 2.17], ["Milan", "IT", 45.46, 9.19],
  ["Lisbon", "PT", 38.72, -9.14], ["Zurich", "CH", 47.38, 8.54], ["Gothenburg", "SE", 57.71, 11.97], ["Helsinki", "FI", 60.17, 24.94], ["Athens", "GR", 37.98, 23.73],
  ["Tirana", "AL", 41.33, 19.82], ["Pristina", "XK", 42.66, 21.17], ["Skopje", "MK", 42, 21.43], ["Kazan", "RU", 55.8, 49.11, null, "Europe/Moscow"], ["Ufa", "RU", 54.74, 55.97, null, "Asia/Yekaterinburg"], ["Grozny", "RU", 43.32, 45.69],
  // More of the Americas and Oceania
  ["Dallas", "US", 32.78, -96.8, null, "America/Chicago"], ["Philadelphia", "US", 39.95, -75.17], ["Washington", "US", 38.91, -77.04], ["Atlanta", "US", 33.75, -84.39], ["Minneapolis", "US", 44.98, -93.27, null, "America/Chicago"],
  ["San Francisco", "US", 37.77, -122.42, null, "America/Los_Angeles"], ["Ottawa", "CA", 45.42, -75.7], ["Calgary", "CA", 51.05, -114.07, null, "America/Edmonton"], ["Georgetown", "GY", 6.8, -58.16], ["Port of Spain", "TT", 10.66, -61.51],
  ["Perth", "AU", -31.95, 115.86, null, "Australia/Perth"], ["Brisbane", "AU", -27.47, 153.03, null, "Australia/Brisbane"], ["Adelaide", "AU", -34.93, 138.6, null, "Australia/Adelaide"],
];

// Each country's clock. Phones write some of these the old way (Asia/Calcutta).
const ZONE = {
  IN: "Asia/Kolkata", PK: "Asia/Karachi", BD: "Asia/Dhaka", AF: "Asia/Kabul", LK: "Asia/Colombo", NP: "Asia/Kathmandu", MV: "Indian/Maldives", MM: "Asia/Yangon",
  UZ: "Asia/Tashkent", KZ: "Asia/Almaty", KG: "Asia/Bishkek", TJ: "Asia/Dushanbe", TM: "Asia/Ashgabat", AZ: "Asia/Baku",
  SA: "Asia/Riyadh", AE: "Asia/Dubai", QA: "Asia/Qatar", KW: "Asia/Kuwait", BH: "Asia/Bahrain", OM: "Asia/Muscat", YE: "Asia/Aden", JO: "Asia/Amman", PS: "Asia/Hebron",
  LB: "Asia/Beirut", SY: "Asia/Damascus", IQ: "Asia/Baghdad", IR: "Asia/Tehran", TR: "Europe/Istanbul",
  EG: "Africa/Cairo", SD: "Africa/Khartoum", MA: "Africa/Casablanca", DZ: "Africa/Algiers", TN: "Africa/Tunis", LY: "Africa/Tripoli", NG: "Africa/Lagos", KE: "Africa/Nairobi",
  SO: "Africa/Mogadishu", SN: "Africa/Dakar", ZA: "Africa/Johannesburg", ET: "Africa/Addis_Ababa", DJ: "Africa/Djibouti", TZ: "Africa/Dar_es_Salaam", UG: "Africa/Kampala",
  GH: "Africa/Accra", ML: "Africa/Bamako", NE: "Africa/Niamey", GN: "Africa/Conakry", MR: "Africa/Nouakchott", MU: "Indian/Mauritius",
  MY: "Asia/Kuala_Lumpur", SG: "Asia/Singapore", ID: "Asia/Jakarta", BN: "Asia/Brunei", TH: "Asia/Bangkok", PH: "Asia/Manila", HK: "Asia/Hong_Kong", JP: "Asia/Tokyo", KR: "Asia/Seoul",
  GB: "Europe/London", IE: "Europe/Dublin", FR: "Europe/Paris", DE: "Europe/Berlin", NL: "Europe/Amsterdam", BE: "Europe/Brussels", ES: "Europe/Madrid", IT: "Europe/Rome",
  AT: "Europe/Vienna", SE: "Europe/Stockholm", NO: "Europe/Oslo", DK: "Europe/Copenhagen", BA: "Europe/Sarajevo", PT: "Europe/Lisbon", CH: "Europe/Zurich", FI: "Europe/Helsinki",
  GR: "Europe/Athens", AL: "Europe/Tirane", XK: "Europe/Belgrade", MK: "Europe/Skopje", RU: "Europe/Moscow",
  US: "America/New_York", CA: "America/Toronto", BR: "America/Sao_Paulo", GY: "America/Guyana", TT: "America/Port_of_Spain", AU: "Australia/Sydney", NZ: "Pacific/Auckland",
};
const OTHER_ZONES = {
  "Asia/Calcutta": "IN", "Asia/Katmandu": "NP", "Asia/Dacca": "BD", "Asia/Rangoon": "MM", "Asia/Gaza": "PS", "Asia/Samarkand": "UZ", "Asia/Istanbul": "TR", "Turkey": "TR",
  "Asia/Makassar": "ID", "Asia/Ujung_Pandang": "ID", "Asia/Jayapura": "ID", "Asia/Pontianak": "ID", "Asia/Kuching": "MY",
  "Asia/Qyzylorda": "KZ", "Asia/Aqtau": "KZ", "Asia/Aqtobe": "KZ", "Asia/Atyrau": "KZ", "Asia/Oral": "KZ", "Asia/Qostanay": "KZ",
  "America/Chicago": "US", "America/Denver": "US", "America/Phoenix": "US", "America/Los_Angeles": "US", "America/Detroit": "US", "America/Anchorage": "US", "Pacific/Honolulu": "US",
  "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA", "America/Regina": "CA",
  "Europe/Kaliningrad": "RU", "Europe/Samara": "RU", "Europe/Volgograd": "RU", "Asia/Yekaterinburg": "RU", "Asia/Omsk": "RU", "Asia/Novosibirsk": "RU", "Asia/Krasnoyarsk": "RU", "Asia/Irkutsk": "RU",
};
const COUNTRY_OF_ZONE = { ...Object.fromEntries(Object.entries(ZONE).map(([c, z]) => [z, c])), ...OTHER_ZONES };

export const CITIES = LIST.map(([name, country, lat, lon, area, zone]) => ({ name, country, lat, lon, area: area || "", tz: zone || ZONE[country] })).sort((a, b) =>
  a.name.localeCompare(b.name)
);

// The country the phone's own clock is set to ("" when it cannot be told).
export function phoneCountry() {
  try {
    return COUNTRY_OF_ZONE[Intl.DateTimeFormat().resolvedOptions().timeZone] || "";
  } catch {
    return "";
  }
}

// The usual calculation method and Asr time in each country. Anywhere else
// gets the Muslim World League method with the earlier Asr. Turkey's official
// timetable gives the earlier Asr too; Kerala, Sri Lanka and the Maldives
// also pray at the earlier time.
const LATER_ASR = ["IN", "PK", "BD", "AF", "NP", "UZ", "KZ", "KG", "TJ", "TM"];
const METHOD_BY_COUNTRY = {
  IN: "Karachi", PK: "Karachi", BD: "Karachi", AF: "Karachi", LK: "Karachi", NP: "Karachi", MV: "Karachi",
  SA: "UmmAlQura", YE: "UmmAlQura", BH: "UmmAlQura", OM: "UmmAlQura",
  AE: "Dubai", QA: "Qatar", KW: "Kuwait", IR: "Tehran", TR: "Turkey", JO: "Jordan",
  EG: "Egyptian", SD: "Egyptian", LY: "Egyptian", SY: "Egyptian", LB: "Egyptian", PS: "Egyptian", IQ: "Egyptian",
  MA: "Morocco", TN: "Tunisia", RU: "Russia",
  MY: "Malaysia", SG: "Singapore", ID: "Indonesia", BN: "Singapore",
  US: "NorthAmerica", CA: "NorthAmerica",
  GB: "MoonsightingCommittee", IE: "MoonsightingCommittee",
};

export function regionDefaults(country, area = "") {
  const c = typeof country === "string" ? country.toUpperCase() : "";
  return {
    method: METHOD_BY_COUNTRY[c] || "MuslimWorldLeague",
    asr: LATER_ASR.includes(c) && area !== "KL" ? "Hanafi" : "Shafi",
  };
}

// Which country a spot is in, worked out on the phone: a listed city close by
// says it best, then the phone's own clock, then the nearest city further off.
export function whereIs(lat, lon, phone = phoneCountry()) {
  const near = nearestCity(lat, lon, 800);
  const close = nearestCity(lat, lon, 120);
  const country = close ? close.country : phone || (near ? near.country : "");
  return { near, country, area: close ? close.area : "" };
}
// The country of the saved place; before one is set, the phone's.
export function countryOf(prayer) {
  if (prayer && prayer.country) return prayer.country;
  if (prayer && typeof prayer.lat === "number" && typeof prayer.lon === "number") return whereIs(prayer.lat, prayer.lon).country;
  return phoneCountry();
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
