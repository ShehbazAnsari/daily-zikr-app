# Zahra: Quran, Tasbeeh, Namaz

Store title: **Zahra: Quran, Tasbeeh, Namaz**. Name on the phone: **Zahra**.

A calm, offline app for daily Quran reading and zikr:

- **Quran reader** – Surah Yaseen, Mulk, and five surahs for expecting mothers (Al-Fatiha, Luqman, Maryam, Yusuf, Al-Inshiqaq). Real mushaf pages in their true shape, a page turn like a printed mushaf (swipe right or tap the left side for the next page), double-tap to zoom, night reading, and every surah in its own colour.
- **Tasbeeh** – Tasbeeh-e-Fatima (33 / 33 / 34) and a free counter with 12 zikr in Quranic Arabic with full harakat (Amiri Quran font).
- **Expecting mothers** – rose theme with its own night reading mode.
- **Saved progress** – last page of every surah, today's rounds and a daily streak, kept on the phone.
- **Day / Night / Auto** – Auto switches to night at 7 PM and back at 6 AM.
- **Free reminders** – morning Yaseen, Mulk before sleep, Tasbeeh after Isha, and a nudge only if nothing was read by 8 PM. All offline.

Built with Expo SDK 58 (React Native 0.88), React Navigation, Reanimated and Gesture Handler.

## Run it on your computer

1. Install [Node.js 22 LTS](https://nodejs.org) (22.13 or newer; SDK 58 needs it) and [Git](https://git-scm.com).
2. Get the code and open it in VS Code:
   ```bash
   git clone https://github.com/ShehbazAnsari/daily-zikr-app
   cd daily-zikr-app
   npm install
   code .
   ```
3. Start it:
   ```bash
   npx expo start
   ```
   - **In the browser:** press `w`. Quick preview; notifications, haptics and location only work on a phone.
   - **Android phone:** install Expo Go **for SDK 58** from [expo.dev/go](https://expo.dev/go) (the Play Store copy can lag behind), then scan the QR code. Phone and laptop on the same Wi-Fi; if it won't connect, run `npx expo start --tunnel`.
   - **iPhone:** the App Store's Expo Go does not run SDK 58. Use the web link for now, or with an Apple Developer account run `eas go` (Expo Go for SDK 58 through TestFlight), or build the real app (below).

Run the tests with `npm test`.

## Install the real app on phones (no store needed)

```bash
npm install -g eas-cli
eas login                                            # free Expo account
eas build --profile preview --platform android       # APK link: open on the phone and install
eas build --profile preview --platform ios           # needs an Apple Developer account; register the iPhone with `eas device:create` first
```
Builds run on Expo's servers, so no Mac or Android Studio is needed.

## Project layout

```
App.js                    fonts, splash, providers
navigation/AppNavigator   stack (Reader, Settings) + bottom tabs
src/screens/              Home, Quran, Reader, Tasbeeh, Mothers, Settings
src/components/           patterns, tab bar, springy buttons, icons
src/state/logic.js        pure logic: saving, streak, tasbeeh (tested)
src/state/AppState.js     state + on-phone storage
src/notifications.js      offline reminders
src/data/                 surahs, zikr text
src/theme/                colours (day, night, per surah) and fonts
assets/pages/<surah>/     mushaf pages (WebP)
```

## Build for the stores

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform android     # APK to share with testers
eas build --profile production --platform android  # AAB for Google Play
eas build --profile production --platform ios      # needs an Apple Developer account
```

## Sections

- **Home**, **Surahs** (7 selected surahs with page-curl reader), **Tasbeeh** (Fatima tasbeeh and zikr counter), **Mothers**.
- **Quran**: the selected surahs with their own page trackers, plus the index of all 114 surahs and 30 juz (the full Quran pages are being added). Reading time and approximate hasanat for today.
- **Mothers**: due-date week tracker, daily practices, labour duas, letters to baby, baby names, hospital bag, after-birth Sunnah.
- **Duas extras**: ayah of the day (shared as an image), Parents & Family duas, Jumu'ah card and Friday Surah Al-Kahf reminder, Ramadan (fast tracker, qaza, 30-day khatam), text size for duas.
- **Widget** (real app builds only, not Expo Go): iPhone small (next prayer), medium (next prayer beside today's five times, the next one in gold) and lock screen; it moves to the next prayer by itself from a timeline (`widgetTimeline`). Android: today's five times, place and streak in a double gold frame; refreshed whenever the app is used.
- **Backup**: Settings → Share a backup / Restore (all data stays on the phone otherwise).
- **Prayer**: notifications at each prayer time (a week ahead), five-prayer tracker, Hijri date with ±2-day adjustment.
- **Languages:** English, हिन्दी (Hindi) and اردو (Urdu), chosen at the top of Settings. Every screen, notification and meaning is translated; Arabic text and the Quran stay Arabic. Strings live in `src/i18n/keys.js` (English, fixed order) with `hi/` and `ur/` in the same order; tests check every `t("…")` in the code has a translation and that `{values}` match. New strings go at the end of all three.
- **Namaz tracker** (Duas → Prayer times): today's five ticks, then a month calendar where each day has a five-part gold ring; tap any past day to fill it in; month %, full days, all-five streak, 12 months back. In Ramadan a lantern-dark 30-night tracker (also on the Ramadan screen) brings prayers, fasts, taraweeh and juz together. Kept as one small number per day (`prayLog`, last 400 days).
- **Zakat calculator** (Duas → Zakat, and from the Ramadan screen): today's gold/silver price per gram or tola, nisab by silver (612.36 g) or gold (87.48 g), cash and bank, gold by karat, silver, business stock, investments, money owed, minus debts due now; 2.5% shown live with a sticky total. Who receives zakat (9:60). Saved on the phone only.
- **Ramadan mode** (switches itself on by the Hijri date): 14 days before, a "Ramadan in N days" pill on Home; in Ramadan, a Ramadan card replaces Continue reading with the iftar/sehri countdown, one-tap "I'm fasting today" and "Read Juz N", the iftar dua (the Qadr dua in the last ten nights) and a share button; 1–3 Shawwal show Eid Mubarak with the takbeer. Notifications 30 min before sehri ends and at iftar with the dua (switch in Settings). For design previews only: `EXPO_PUBLIC_PREVIEW_DATE=2027-02-19T16:20+05:30 npx expo start` runs the app at that moment.
- **Duas**: morning and evening adhkar, before-sleep duas, the 99 Names of Allah, duas for kids, prayer times for anywhere in the world (worked out on the phone with the `adhan` library: method and Asr chosen per country, high-latitude rule for the far north and south; location optional, or pick from ~95 cities).

- **My duas**: tap the star on any dua to save it; a My duas row appears on the Duas tab (`favDuas`).
- **Qaza namaz** (Duas → Prayer times, under the tracker): add missed years/months/days once, then tap a prayer each time one qaza is prayed; Witr included; adjust each prayer (`qazaSalah`).
- **Jumu'ah**: on Fridays a gold pill on Home opens the Friday adhkar; reminders at 9 AM (Kahf, salawat) and an hour before Maghrib (the hour of acceptance); the salawat card opens the Tasbeeh counter on salawat.
- **Tasbeeh sound and vibration**: button beside the mode switch; vibration off/light/strong, sound off/counter tick/bead clack, chime at a finished round; follows the silent switch (`feel`, `src/feel.js`, sounds in `assets/sounds`).
- **Share cards**: streak (tap the streak pill on Home), namaz month (share button on the tracker) and Ramadan (share button on the 30-night tracker) as 1080 px pictures.

- **Home tiles** (`src/homeTiles.js`): normal days show Surah Yaseen, Surah Mulk (with a Tasbeeh-e-Fatima pill), Namaz (next prayer and today's ticks) and the adhkar of the moment (morning until Asr, evening after); on Fridays Surah Al-Kahf takes the adhkar tile and Dhuhr is shown as Jumu'ah everywhere. In Ramadan: Namaz & Taraweeh, Surah Yaseen, the dua of the moment (intention before Fajr, zikr in the day, iftar from Asr, Laylatul Qadr in the last ten nights) and Surah Mulk with Tasbeeh-e-Fatima (paras are on the Ramadan card). Tasbeeh and Mothers stay in the tab bar.

## Security notes

- Location: foreground only, used once for the place (rounded to ~1 km, kept on the phone) and as the permission the Qibla compass needs. Background location is blocked in `app.json`.

- The app makes no network requests and has no backend, keys or accounts, so there is nothing on a server to break into.
- Saved data is checked field by field when it is loaded; anything unexpected is replaced with safe defaults.
- Android: backups off, clear-text traffic off, code shrinking and obfuscation (R8) on, unused permissions blocked. iOS: strict App Transport Security and a privacy manifest with no tracking.
- Publish only through Google Play / App Store with Play App Signing: a modified copy of the app cannot replace the real one on users' phones.
- This repository is public. Anyone can read and copy the code and the page images. Make it private on GitHub if you do not want that.

See [PRIVACY.md](PRIVACY.md) for the privacy policy.
