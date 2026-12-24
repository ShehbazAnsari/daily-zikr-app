import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

const base = (size, color, w = 1.8) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: color,
  strokeWidth: w,
  strokeLinecap: "round",
  strokeLinejoin: "round",
});

export const HomeIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}><Path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" /></Svg>
);
export const BookIcon = ({ size = 22, color, width }) => (
  <Svg {...base(size, color, width)}>
    <Path d="M12 6c-2-1.6-5-2-8-1.6v13c3-.4 6 0 8 1.6 2-1.6 5-2 8-1.6v-13C17 4 14 4.4 12 6z" />
    <Path d="M12 6v13" />
  </Svg>
);
export const BeadsIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}>
    <Circle cx={12} cy={5} r={2} /><Circle cx={18} cy={10} r={2} /><Circle cx={16} cy={17} r={2} />
    <Circle cx={8} cy={17} r={2} /><Circle cx={6} cy={10} r={2} />
  </Svg>
);
export const HeartIcon = ({ size = 22, color, inner = false }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M12 20s-7-4.2-7-10a4 4 0 017-2.4A4 4 0 0119 10c0 5.8-7 10-7 10z" />
    {inner ? <Path d="M12 15.5s-3.4-2-3.4-4.8a1.9 1.9 0 013.4-1.1 1.9 1.9 0 013.4 1.1c0 2.8-3.4 4.8-3.4 4.8z" /> : null}
  </Svg>
);
export const MoonIcon = ({ size = 18, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />
  </Svg>
);
export const SunIcon = ({ size = 18, color }) => (
  <Svg {...base(size, color)}>
    <Circle cx={12} cy={12} r={4} />
    <Path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" />
  </Svg>
);
export const BellIcon = ({ size = 19, color }) => (
  <Svg {...base(size, color, 1.7)}>
    <Path d="M6 9a6 6 0 0112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
    <Path d="M10 20a2 2 0 004 0" />
  </Svg>
);
// Settings: a gear.
export const GearIcon = ({ size = 21, color }) => (
  <Svg {...base(size, color, 1.7)}>
    <Circle cx={12} cy={12} r={3.2} />
    <Path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1 1.54V21a2 2 0 11-4 0v-.09a1.7 1.7 0 00-1.1-1.54 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.7 1.7 0 00.34-1.87 1.7 1.7 0 00-1.54-1H3a2 2 0 110-4h.09a1.7 1.7 0 001.54-1.1 1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06a1.7 1.7 0 001.87.34H9a1.7 1.7 0 001-1.54V3a2 2 0 114 0v.09a1.7 1.7 0 001 1.54 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06a1.7 1.7 0 00-.34 1.87V9a1.7 1.7 0 001.54 1H21a2 2 0 110 4h-.09a1.7 1.7 0 00-1.54 1z" />
  </Svg>
);
export const BackIcon = ({ size = 20, color }) => (
  <Svg {...base(size, color, 2)}><Path d="M15 6l-6 6 6 6" /></Svg>
);
export const ChevronIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color, 2)}><Path d="M9 6l6 6-6 6" /></Svg>
);
export const ShieldIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}>
    <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><Path d="M9 12l2 2 4-4" />
  </Svg>
);
export const FlameIcon = ({ size = 14, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <Path d="M12 2c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z" />
  </Svg>
);
export const ResetIcon = ({ size = 16, color }) => (
  <Svg {...base(size, color)}><Path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" /></Svg>
);
// The app's small mark: a flower of eight petals round a gold seed.
const PETALS = Array.from({ length: 8 }, (_, i) => i * 45);
export const StarMark = ({ size = 56, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.1}>
    {PETALS.map((a) => <Path key={a} d="M12 8.6C9.9 6.6 10.3 3.6 12 1.4C13.7 3.6 14.1 6.6 12 8.6Z" transform={`rotate(${a} 12 12)`} />)}
    <Circle cx={12} cy={12} r={2.1} fill={color} />
  </Svg>
);

export const MoonStarIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}>
    <Path d="M15.5 4.5a8 8 0 1 0 4 12.5 6.5 6.5 0 1 1-4-12.5z" />
    <Path d="M18 3l.6 1.6L20 5l-1.4.5L18 7l-.6-1.5L16 5l1.4-.4z" />
  </Svg>
);
export const SunriseIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M4 18h16M7 18a5 5 0 0110 0M12 4v4M5.6 9.6l1.5 1.5M18.4 9.6l-1.5 1.5M2 14h2M20 14h2" />
  </Svg>
);
export const SunsetIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M4 18h16M7 18a5 5 0 0110 0M12 9V5M10 7l2 2 2-2M2 14h2M20 14h2" />
  </Svg>
);
export const BedIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M3 18V8M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5M7 12a2 2 0 100-4 2 2 0 000 4z" />
  </Svg>
);
export const CompassIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M15.5 8.5l-2 5-5 2 2-5z" />
  </Svg>
);
export const ClockIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 7v5l3 2" />
  </Svg>
);
export const PinIcon = ({ size = 18, color }) => (
  <Svg {...base(size, color, 1.8)}>
    <Path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" />
    <Circle cx={12} cy={10} r={2.5} />
  </Svg>
);
export const CheckIcon = ({ size = 16, color }) => (
  <Svg {...base(size, color, 2.4)}><Path d="M5 12l5 5 9-10" /></Svg>
);

export const LanternIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M12 2v2M9 4h6M8 7h8l1 2v8l-1 2H8l-1-2V9z" />
    <Path d="M10 21h4M12 9v7M9.5 12.5h5" />
  </Svg>
);
export const ShareIcon = ({ size = 18, color }) => (
  <Svg {...base(size, color, 1.8)}>
    <Path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" />
    <Path d="M5 12v6.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V12" />
  </Svg>
);
export const CoinsIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M3 7c0-1.7 2.7-3 6-3s6 1.3 6 3-2.7 3-6 3-6-1.3-6-3z" />
    <Path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7" />
    <Path d="M9 14v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.7-2.7-3-6-3" />
    <Path d="M9 17c0 1.7 2.7 3 6 3" />
    <Path d="M15 13.5c3.3 0 6-1.3 6-3" />
  </Svg>
);
// Two open hands raised in dua.
export const DuaHandsIcon = ({ size = 26, color }) => (
  <Svg {...base(size, color, 1.6)}>
    <Path d="M10.5 21v-5.5L6 10.2a1.4 1.4 0 012.1-1.9l2.4 2.6V4.6a1.25 1.25 0 012.5 0" />
    <Path d="M13.5 21v-5.5l4.5-5.3a1.4 1.4 0 00-2.1-1.9l-2.4 2.6" />
    <Path d="M12 4.6V15" />
  </Svg>
);

// A masjid: dome with a crescent tip between two minarets.
export const MasjidIcon = ({ size = 22, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M2.5 20.5h19M4 20.5V9.5L5 7l1 2.500v11M18 20.500V9.500L19 7l1 2.500v11" />
    <Path d="M7.500 20.500V13.500C7.500 11 12 9.500 12 7C12 9.500 16.500 11 16.500 13.500v7M12 4.200V7M10.500 20.500v-3a1.500 1.500 0 0 1 3 0v3" />
  </Svg>
);

// Bars of a week.
export const ChartIcon = ({ size = 22, color }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round">
    <Path d="M3.500 20.500h17M6.500 17v-4M12 17V5.500M17.500 17V9.500" />
  </Svg>
);
export const GlobeIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}><Circle cx={12} cy={12} r={8.6} /><Path d="M3.6 12h16.8M12 3.4c2.6 2.5 3.8 5.4 3.8 8.6s-1.2 6.1-3.8 8.6c-2.6-2.5-3.8-5.4-3.8-8.6S9.4 5.9 12 3.4z" /></Svg>
);
export const TextIcon = ({ size = 22, color }) => (
  <Svg {...base(size, color)}><Path d="M3 18.5L8 6l5 12.5M4.8 14.4h6.4" /><Circle cx={17.4} cy={15.6} r={2.9} /><Path d="M20.3 12.4v6.1" /></Svg>
);
// On, or crossed out when off.
export const SpeakerIcon = ({ size = 22, color, off = false }) => (
  <Svg {...base(size, color)}><Path d="M4 9.5h3.5L12 5.5v13l-4.500-4H4z" />{off ? <Path d="M16 9.500l5 5M21 9.500l-5 5" /> : <Path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.500 7.500 0 0 1 0 11" />}</Svg>
);
export const VibrateIcon = ({ size = 22, color, off = false }) => (
  <Svg {...base(size, color)}><Rect x={8} y={4} width={8} height={16} rx={2} />{off ? <Path d="M3.500 4l17 16" /> : <Path d="M4.500 9v6M19.500 9v6M1.800 10.500v3M22.200 10.500v3" />}</Svg>
);
