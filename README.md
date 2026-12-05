# Barakah: Daily Zikr & Quran

Store title: **Barakah: Daily Zikr & Quran**. Name on the phone: **Barakah**.

A calm, offline app for daily Quran reading and zikr:

- **Quran reader** – Surah Yaseen, Mulk, and five surahs for expecting mothers (Al-Fatiha, Luqman, Maryam, Yusuf, Al-Inshiqaq). Real mushaf pages in their true shape, a page turn like a printed mushaf (swipe right or tap the left side for the next page), double-tap to zoom, night reading, and every surah in its own colour.
- **Tasbeeh** – Tasbeeh-e-Fatima (33 / 33 / 34) and a free counter with 12 zikr in Quranic Arabic with full harakat (Amiri Quran font).
- **Expecting mothers** – rose theme with its own night reading mode.
- **Saved progress** – last page of every surah, today's rounds and a daily streak, kept on the phone.
- **Day / Night / Auto** – Auto switches to night at 7 PM and back at 6 AM.
- **Free reminders** – morning Yaseen, Mulk before sleep, Tasbeeh after Isha, and a nudge only if nothing was read by 8 PM. All offline.

Built with Expo SDK 58 (React Native 0.88), React Navigation, Reanimated and Gesture Handler.

## Run it on your computer

1. Install [Node.js LTS](https://nodejs.org) and Git.
2. Get the code and open it in VS Code:
   ```bash
   git clone https://github.com/ShehbazAnsari/daily-zikr-app
   cd daily-zikr-app
   git checkout redesign-v2
   npm install
   code .
   ```
3. Start it:
   ```bash
   npx expo start
   ```
   - **On your phone:** install **Expo Go** from the Play Store / App Store, then scan the QR code in the terminal (phone and laptop on the same Wi-Fi).
   - **In the browser:** press `w` (quick preview; notifications and haptics only work on a phone).
   - **Android emulator:** press `a` (needs Android Studio).

Run the tests with `npm test`.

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
- **Duas**: morning and evening adhkar, before-sleep duas, the 99 Names of Allah, duas for kids, prayer times for anywhere in the world (worked out on the phone with the `adhan` library: method and Asr chosen per country, high-latitude rule for the far north and south; location optional, or pick from ~95 cities).

## Security notes

- Location: foreground only, used once, rounded to ~1 km and kept on the phone. Background location is blocked in `app.json`.

- The app makes no network requests and has no backend, keys or accounts, so there is nothing on a server to break into.
- Saved data is checked field by field when it is loaded; anything unexpected is replaced with safe defaults.
- Android: backups off, clear-text traffic off, code shrinking and obfuscation (R8) on, unused permissions blocked. iOS: strict App Transport Security and a privacy manifest with no tracking.
- Publish only through Google Play / App Store with Play App Signing: a modified copy of the app cannot replace the real one on users' phones.
- This repository is public. Anyone can read and copy the code and the page images. Make it private on GitHub if you do not want that.

See [PRIVACY.md](PRIVACY.md) for the privacy policy.
