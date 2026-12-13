# Barakah — Play Console launch guide

Everything to type into Play Console, in the order Play asks for it.
Texts for every language are in `store/play/<locale>/`; screenshots and graphics are in `store/graphics/`.

## 0. Before you start

- Developer account: personal account, one-time fee US$25. Developer name: **Shehbaz Ansari**.
- New personal accounts (made after 13 Nov 2023) must run a **closed test with at least 12 testers, opted in for 14 days in a row**, before production. Invite 20–25 people (family, masjid group) so drop-outs don't reset the clock. Internal and open testing do not count.
- The upload file is an **AAB** from the EAS `production` profile (`eas build -p android --profile production`). The APKs from `preview` are only for testing.

## 1. Create app

| Field | Answer |
|---|---|
| App name | `Barakah: Quran, Tasbeeh, Namaz` |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | Free |
| Declarations | Tick Developer Program Policies and US export laws |

## 2. Store settings

| Field | Answer |
|---|---|
| Category | **Lifestyle** (where most Quran and prayer apps sit) |
| Tags | Choose up to 5 nearest to: Religion, Quran, Prayer, Spirituality, Islam |
| Contact email | **shehbaz2499@gmail.com** |
| Website | https://github.com/ShehbazAnsari/daily-zikr-app (optional) |
| Phone | leave empty |
| External marketing | Yes (allow Google to promote the app) |

## 3. Main store listing (en-US) + 14 translations

- Title, short description, full description: copy from `store/play/en-US/`.
- Translations: Store listing → **Manage translations → Add your own translations** → tick hi-IN, ur, ar, bn-BD, id, ms, tr-TR, fa, fr-FR, ru-RU, sw, es-ES, de-DE, ta-IN, then paste each from `store/play/<locale>/`.
- App icon: `store/graphics/icon-512.png` (512 × 512).
- Feature graphic: `store/graphics/feature-<locale>.png` (1024 × 500).
- Phone screenshots: `store/graphics/phone/<locale>/` (7 per language, 1080 × 1920 JPEG, in upload order 1–7). Upload the matching folder for each translation; captions are in that language.
- Tablet screenshots (7-inch and 10-inch): `store/graphics/tablet/en-US/` (6 shots, 1600 × 2560). The same set works for both sizes.
- Video: optional. Upload the reel to YouTube (unlisted is fine) and paste the link.

## 4. App content (Policy → App content)

| Section | Answer |
|---|---|
| Privacy policy | https://github.com/ShehbazAnsari/daily-zikr-app/blob/master/PRIVACY.md |
| App access | All functionality is available without special access (no login) |
| Ads | **No**, my app does not contain ads |
| Content rating | Fill the IARC questionnaire with the answers below |
| Target audience | 13–15, 16–17 and 18 and over. "Could the app appeal to children?" → **No** |
| News app | No |
| Data safety | See below |
| Government app | No |
| Financial features | My app doesn't provide any financial features (the Zakat calculator only does sums on the phone) |
| Health apps | The app is not a medical app. If the form asks about features, tick the nearest pregnancy item (Mothers tab shows the pregnancy week from the due date and a surah tracker), and note: "No health data leaves the device." |
| Advertising ID | No, the app does not use the advertising ID |

### Content rating (IARC)

- Email: shehbaz2499@gmail.com · Category: **Reference, News, or Educational**
- Violence, fear, sexuality, profanity, crude humour, drugs, alcohol, tobacco, gambling: **No** to all
- Users can interact or exchange content: **No**
- Shares the user's location with other users: **No**
- Digital purchases: **No**
- Expected result: **Everyone / PEGI 3 / IARC 3+**

### Data safety

- Does your app collect or share any of the required user data types? → **No**
  (Everything is processed and stored only on the phone; on-device processing is not "collection" in Play's definition. Location is used once, rounded, kept on the phone, never sent.)
- The form then finishes. There is no account, so no account-deletion URL is needed.

### Permissions in the app (no special declaration needed)

- `POST_NOTIFICATIONS` — reminders
- `RECEIVE_BOOT_COMPLETED` — keep reminders after a restart
- `VIBRATE` — tasbeeh counter
- Location (when in use only) — prayer times. No background location, no exact alarms, no camera, no microphone, no storage.

## 5. Testing → Closed testing

1. Create track "Closed testing – Alpha", countries: all.
2. Testers: an email list (Google Group or list of Gmail addresses) of 20–25 people.
3. Upload the AAB, release name `2.0.0 (1)`, release notes from `store/play/<locale>/changelogs/1.txt`.
4. Send review. When approved, share the opt-in link; every tester must tap **"Become a tester"** and install from Play.
5. Keep 12+ testers opted in for 14 days. Ask them to open the app a few times and send feedback.

## 6. Apply for production

Dashboard → **Apply for production**. Answer honestly and in detail, for example:
- How did you recruit testers? "Family, friends and members of our local masjid WhatsApp group."
- How did testers use the app? "Daily Quran reading in the Mushaf, Tasbeeh-e-Fatima counts, prayer times for their cities, morning and evening adhkar."
- What did you change from feedback? (write the real changes, e.g. loader before the Quran page, clearer counter, vibration on all phones)
- Why is it ready? "Tested on phones and tablets, day and night, in 15 languages; works offline; no data collected."

Review usually takes up to 7 days. Then: Production → Create release → same AAB → countries: all → roll out.

## 7. After launch

- Reply to every review in the first weeks (Play Console → Ratings and reviews).
- Watch Android vitals for crashes.
- Before Ramadan (around 18 Feb 2027), update the screenshots to show the Ramadan tracker and post the reel.
