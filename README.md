# Zahra Instagram (zahra.muslimapp)

Everything for the posts and reels of the Zahra app. The app itself is on the other branches; do not change it from here.

## Rules (from Shehbaaz)
- Reply in simple Hinglish. Say plainly what was checked and what was not.
- Every post and reel looks like the app: same colours, tiles, flower pattern, gold frame, "Zahra" at the foot. Lavish, never a plain background.
- App related only. Strong hook, cool caption, sometimes a quiz. English or Hinglish, own choice.
- Phone in pictures: a plain dark Android phone, no brand. No people, hands or faces. Never show his email.
- Write "Insha Allah" and "No Ads". After "&" a capital letter. The app is "coming soon"; never say it can be downloaded yet.
- 12 beads are free: amber aqeeq jade feroza olivewood diamond marble pearl ruby topaz crystal murano. Never show neelam, rosegold, oud.
- Reels: zoom in and out, sounds, slow clear voice, hook on the first frame. Do not mention Hanafi or Shafi. Never change Quran, dua or hadith wording.
- No paid tools (Creative Claw, AI video) without asking.
- Times: posts 11:00 and 19:00, reels 11:05 and 19:05 (Asia/Kolkata). 2 posts and 2 reels a day for now, 3 later if he says so.
- Do not touch the KidCodeLab account.

## What is scheduled
29 Dec 2026 to 12 Jan 2027: 30 posts and 30 reels, on SuperProfile. `insta/days.json` has day, time, caption; `insta/reels.json` has post ids of the reels. New ones are needed from 13 January.
Plan page: https://claude.ai/artifact/6jqWcWEycoL8SwRpUMBhtK (rebuild with `insta/page.py`, files in `insta/page`).

## How to schedule (SuperProfile tools)
integrationId 6b32c71622db1b3e291ed01f. prepare_scheduled_post -> prepare_scheduled_post_media_upload (exact bytes) -> PUT the file (`insta/put2.py`: the date in it is typed in, change it to today's UTC date) -> confirm_scheduled_post_media (expectedRevision 1, width, height, durationMs) -> schedule_post (expectedRevision 2, timezone Asia/Kolkata).
Numbers: get_scheduled_post_insights(postId). Comments cannot be read there; use Claude in Chrome.

## How the pictures are made
- `insta/gen3.py` + `insta/posts3.py`: posts, 1080x1350 (Playwright). Paths begin with /home/claude: put this branch's folders there, and the app (branch redesign/dec-23, with npm install) at /home/claude/daily-zikr-app for the fonts and pictures.
- `reels6/comp8.py`: reels; `aud8.py`: sound; `lines*.py` + `mk*.py`: voices. The app's moving pictures (reels6/ui) are too big for git: only a few stills of each are here. Film them again with `reels6/sp*.py`, `cap6.py`, `n3.py` on a web build of the app (`bw6.sh`).

## Sharp reels (29 Dec 2026)
He found the first reel blurry. Render with `reels6/comp9.py` (`run9.sh`), not comp8: the camera and background stand still between moves, no mixed frames, clean cut top edge, bt709, about 10 Mbit/s. Never let the picture drift all the time; Instagram blurs it.
To change a video of a scheduled reel: upload the new file, cancel_scheduled_post with unschedule=true, prepare_scheduled_post media [], confirm the upload, schedule_post one by one (the batch reschedule refuses drafts). A reel needs a time at least 15 minutes ahead.
