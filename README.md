# حروفي · My Arabic Letters

A Grade 1 Arabic alphabet app for the Samsung Galaxy Tab A11+ (11") and Mac. It works fully offline once opened.

© 2026 Ali. All rights reserved.

## What's inside
- **Letters**: all 28 letters with the letter name and sound, the 4 letter shapes (alone, start, middle, end) and 3 example words with the letter highlighted at the start, middle and end of the word.
- **Listen**: hear a letter, a sound or a word and pick the right letter or picture.
- **Read**: read a word and pick the picture, pick the word for a picture, or find the first letter.
- **Speed quiz**: 60 seconds with tense quiz music, combo bonus and a best score.
- **Record**: the learner records a letter or word, plays it back and compares it with the teacher voice. **Teacher mode** saves the teacher's own recordings as the voice used everywhere in the app.

## Offline
Everything (code, fonts, audio, music, logo) is in this repository; nothing loads from a CDN. A service worker caches the whole app on the first visit. Recordings stay on the device (IndexedDB).

## Install
- **Galaxy Tab A11+ (Chrome)**: open the app link, tap ⋮ → *Add to home screen* → *Install*. Open it once while online, then it works without internet.
- **Mac (Safari 17+)**: open the link, *File → Add to Dock*. **Mac (Chrome)**: click the install icon in the address bar. Allow the microphone when asked for recording.

## Audio
Speech clips were generated offline with eSpeak NG (Arabic) by `tools/gen_audio.py`. Quiz music and sound effects were synthesised by `tools/gen_music.py` (royalty-free, made for this app). After changing any file run `node tools/build-sw.mjs` to refresh the offline cache list.

Fonts: Tajawal and Nunito (SIL Open Font License, see `assets/fonts`).

## Android APK
Every push to `main` builds `huroufi.apk` with GitHub Actions (`.github/workflows/android.yml`) and attaches it to the **latest** release. The APK holds the whole app inside it (no internet needed). It is signed with `android/app/huroufi.keystore` so new builds install over old ones.
