// The app's clock. Normally the real time. For design previews only, a build
// can be started at another moment with EXPO_PUBLIC_PREVIEW_DATE (an ISO
// date-time such as 2027-02-19T16:20); the clock then runs on from there.
// Store builds never set it.
const RAW = process.env.EXPO_PUBLIC_PREVIEW_DATE;
const start = Date.now();
const fake = RAW ? new Date(RAW) : null;
const shift = fake && !Number.isNaN(fake.getTime()) ? fake.getTime() - start : 0;

export const clockNow = () => (shift ? new Date(Date.now() + shift) : new Date());
