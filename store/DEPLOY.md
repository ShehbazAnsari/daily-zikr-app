# Barakah — deployment steps

Everything in the app and the store kit is ready. What is left needs your Google
account, so only you can do it. After step 3, Claude can build and send every
update to Play for you through the Expo connector.

## 1. Play Console account (you, once)

1. Go to play.google.com/console, sign in with the Gmail you want as owner.
2. Choose **Personal** account, pay **US$25**, verify your identity (ID + phone).
3. Developer name: `Shehbaz Ansari`. Contact email: `shehbaz2499@gmail.com`.

## 2. Create the app and upload the first build (you, once)

Google needs the very first upload by hand.

1. Create app → follow `PLAY_CONSOLE_GUIDE.md` sections 1–4 (all answers are written there).
2. Ask Claude: **"production AAB banao"**. Claude runs the EAS `production` profile and sends you the `.aab` link.
3. Testing → Closed testing → Create release → upload that `.aab` → release notes from `play/<locale>/changelogs/1.txt` → Review → Start rollout.
4. Add 20–25 testers (Gmail list), share the opt-in link. 14 days, 12+ testers opted in.

## 3. Let Claude send future updates (you, once, 5 minutes)

1. Play Console → Setup → API access → create a **service account** in Google Cloud → give it the **Release manager** role for Barakah in Play Console → Users and permissions.
2. Create a **JSON key** for it and download it.
3. expo.dev → project `tasbeeh-fatima-mothers-zikr` → Credentials → Android → **Google Service Account Key** → upload the JSON.
4. Tell Claude. From then on: "naya version Play par bhejo" → Claude builds (`production`) and submits with `eas submit` to the **closed testing (alpha)** track as a draft (see `eas.json`), and you press "Review release" in Play Console.

Never paste the JSON key into the chat.

## 4. Production

After 14 days: Dashboard → Apply for production (answers in the guide, section 6) → after approval promote the same release to Production → all countries.

## Version numbers

`appVersionSource: remote` with `autoIncrement` means every production build gets the next versionCode automatically. Change `version` in `app.json` (now 2.0.0) for the name people see.

## iPhone (later)

Needs an Apple Developer account (US$99/year) and a Mac-free EAS build. The app already has the iOS config (bundle id `com.shehbaazansari.zikrdaily`, privacy manifest, no tracking).
