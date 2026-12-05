# Demo video script — DzatAi Style Studio (HackTheFashion Global'26)

**Target: 2:00–2:30 (hard limit 3:00 — judges may not watch past 3 minutes).**
**Format:** screen recording of the running app + English voiceover. Public on
YouTube (preferred). No copyrighted music — voiceover only (or silence).
**Prerequisite:** `CLOTHSY_API_KEY` set in `.env` so the demo shows a LIVE
try-on, not demo mode. Record on the device the app was built for (laptop).

## Scene 0 — Hook (0:00–0:15)

- **On screen:** the app homepage, hero visible.
- **Voiceover:** "Buying clothes online is still guesswork. You can't tell how a
  piece will look on you — and brands pay for it in returns. This is DzatAi
  Style Studio: try it on before you buy it."

## Scene 1 — Your photo + consent (0:15–0:45)

- **On screen:** upload your own photo (drag & drop), tick the consent box.
- **Voiceover:** "First, your photo. Only adults, only with consent — and your
  photo is never stored on our server. It goes to the Clothsy AI try-on API
  only to generate your look."

## Scene 2 — The try-on (0:45–1:30) — THE CORE

- **On screen:** click "Try it on" on the leather jacket. Show the progress
  ("Generating your look…"), then the result. Drag the before/after slider.
- **Voiceover:** "Pick a garment from the rack — or upload one you already own.
  The app sends your photo and the garment to the Clothsy try-on API, which
  returns a realistic image of you wearing it. Most try-ons finish in under
  thirty seconds. Drag the slider to compare before and after."
- **Show on screen:** the API working — the result is a real Clothsy result,
  not a mockup. (If the recording ever shows demo mode, say so honestly and
  re-record with the key.)

## Scene 3 — Fit check + lookbook (1:30–2:05)

- **On screen:** open the fit quiz, fill height/build/fit, show the size
  suggestion on the garments. Save the look with an occasion ("Weekend"),
  scroll to the lookbook.
- **Voiceover:** "The fit check suggests your size from height, build and fit
  preference — an estimate, the brand chart still rules. Save the look to your
  lookbook and build a capsule wardrobe from pieces you already own, instead
  of buying new ones."

## Scene 4 — Close (2:05–2:20)

- **On screen:** lookbook grid + footer.
- **Voiceover:** "DzatAi Style Studio. Fewer surprises, fewer returns — and
  outfits that actually fit your life. Built with the Clothsy AI try-on API
  for HackTheFashion Global'26."

## Recording checklist

- [ ] `.env` has the live `CLOTHSY_API_KEY` (verify mode badge says "Live")
- [ ] Use your own photo (consent is yours) or a demo model — say which
- [ ] Record at 1080p, app window full screen, cursor movements slow
- [ ] Voiceover in English, no background music
- [ ] Upload as **Public** (not Unlisted) on YouTube, title:
      "DzatAi Style Studio — Try it on before you buy it (HackTheFashion Global'26)"
- [ ] Paste the YouTube URL into SUBMISSION_DRAFT.md
