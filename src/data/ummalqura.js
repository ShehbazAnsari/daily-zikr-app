// The Umm al-Qura calendar: for each Hijri year from 1440 to 1500, twelve bits,
// one per month (Muharram is the lowest): 1 = 30 days, 0 = 29 days.
// Taken from the Unicode (ICU) calendar data. FIRST_DAY is the Julian day
// number of 1 Muharram 1440.
export const FIRST_YEAR = 1440;
export const FIRST_DAY = 2458373;
export const YEARS = [
  698, 1461, 1450, 3413, 2714, 2350, 622, 1373, 2778, 1748, 1701, 2855,
  2637, 1197, 1389, 2906, 1876, 3913, 3730, 3366, 2646, 854, 1717, 2986,
  2962, 2853, 1675, 2715, 1370, 2778, 1460, 3497, 2898, 2714, 1334, 630,
  1397, 2802, 1748, 1705, 1365, 685, 1213, 2490, 1396, 2921, 2898, 2709,
  1325, 2653, 1242, 2777, 1714, 3733, 3626, 3222, 2350, 2733, 1386, 3429,
  3402,
];
