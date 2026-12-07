// The app's clock. Normally the real time. For design previews only, a build
// can be started at another moment with EXPO_PUBLIC_PREVIEW_DATE (an ISO
// date-time such as 2027-02-19T16:20+05:30); the clock then runs on from
// there, and a small "Preview date" bar lets the viewer jump to other
// moments. Store builds never set it, so none of this is in them.
const RAW = process.env.EXPO_PUBLIC_PREVIEW_DATE;
export const PREVIEW = !!RAW;
const fake = RAW ? new Date(RAW) : null;
let shift = fake && !Number.isNaN(fake.getTime()) ? fake.getTime() - Date.now() : 0;

export const clockNow = () => (shift ? new Date(Date.now() + shift) : new Date());

// Preview builds only: move the clock to another moment (null = real time).
export function setClock(date) {
  if (!PREVIEW) return;
  shift = date ? date.getTime() - Date.now() : 0;
}
