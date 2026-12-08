# Sticky

An app to learn three languages at the same time: **Mandarin Chinese**, **Hakka (Singkawang dialect)** and **Indonesian**.
It is a static web app (HTML / CSS / JavaScript). It needs no build step and runs on GitHub Pages. It is made for Safari on iPhone.

## Features

- **Apprendre**: every word in the 3 languages, with search and categories. 🔊 reads Mandarin and Indonesian aloud (the iPhone voice).
- **Quiz**: multiple choice, French → language or language → French, one language or all 3 mixed.
- **Révision**: flashcards with the Leitner method (5 boxes). Progress stays on the phone (localStorage).
- Install on the home screen (Safari › Partager › Sur l'écran d'accueil). It works offline (service worker).

## Files

| File | Role |
|---|---|
| `vocab.js` | **The vocabulary**: edit this file to add or correct words |
| `app.js` | App logic |
| `style.css` | Styles (light / dark mode) |
| `index.html`, `manifest.json`, `sw.js`, `icon-*.png` | Page, iPhone install, offline cache, icons |

## ⚠️ Hakka of Singkawang: to check

The Hakka forms are a first draft. They are **not checked** by a speaker from Singkawang.
The romanization is simplified and has no tones. The Hakka characters (`hkh`) help you check each form with a native speaker.
After a correction, change `hk` and add `ok: true` to the entry: the "à vérifier" badge then goes away.

## Sound

- **Mandarin and Indonesian** use the voices of the iPhone. Each language needs its own voice:
  Réglages › Accessibilité › Contenu énoncé › Voix › Chinois (Chine continentale) / Indonésien.
  If the voice is missing, the app shows a message. It does not read with a voice of another language.
  The **Infos** tab shows the voices found, with a picker and a « Tester » button.
- **Hakka**: no synthetic voice exists. Record a real voice in the app
  (Apprendre › « 🎙 Enregistrer le hakka »). Recordings stay on the phone.
  To publish them for all devices: Infos › « Exporter mes enregistrements », put the files in
  `audio/hk/`, then run `python tools/update_audio_list.py`, commit and push.
  A file name is the word's slug, for example `salut-bonjour-salut.m4a`.
- **🤖 AI Hakka voice (approximate)**: `tools/hakka_ai_tts.py` makes WAV files in `audio/hk-ai/`
  with the Meta MMS `hak` model (CC-BY-NC 4.0, non-commercial). It speaks generic,
  most likely Taiwanese Sixian Hakka, **not Singkawang Hakka**, from Pha̍k-fa-sṳ text with tones.
  A real recording always has priority over it. Test set: 5 words.

## Run locally

```sh
python -m http.server 8000
# then open http://localhost:8000
```

## Update the app

Change a file, commit, push to `main`. GitHub Pages publishes the new version in about 1 minute.
On the iPhone, close the app and open it again to load the new version.
