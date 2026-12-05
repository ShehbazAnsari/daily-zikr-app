// Cities to pick from when location is off. Coordinates to two decimals.
export const CITIES = [
  ["Mumbai", 19.08, 72.88], ["Delhi", 28.61, 77.21], ["Hyderabad", 17.39, 78.49], ["Bengaluru", 12.97, 77.59],
  ["Kolkata", 22.57, 88.36], ["Chennai", 13.08, 80.27], ["Lucknow", 26.85, 80.95], ["Ahmedabad", 23.02, 72.57],
  ["Pune", 18.52, 73.86], ["Srinagar", 34.08, 74.8], ["Patna", 25.59, 85.14], ["Gorakhpur", 26.76, 83.37],
  ["Lahore", 31.55, 74.34], ["Karachi", 24.86, 67.01], ["Dhaka", 23.81, 90.41], ["Dubai", 25.2, 55.27],
  ["Riyadh", 24.71, 46.68], ["Makkah", 21.42, 39.83], ["Madinah", 24.47, 39.61], ["Doha", 25.29, 51.53],
  ["Kuwait City", 29.38, 47.99], ["Muscat", 23.59, 58.41], ["Amman", 31.95, 35.93], ["Cairo", 30.04, 31.24],
  ["Istanbul", 41.01, 28.98], ["London", 51.51, -0.13], ["New York", 40.71, -74.01], ["Toronto", 43.65, -79.38],
  ["Kuala Lumpur", 3.14, 101.69], ["Jakarta", -6.21, 106.85],
].map(([name, lat, lon]) => ({ name, lat, lon }));
