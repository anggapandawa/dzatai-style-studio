# Devpost submission draft — DzatAi Style Studio

**Competition:** HackTheFashion Global'26 — https://hackthefashion-global-26.devpost.com/
**Track:** Try-On Commerce (with Styling & Wardrobe elements)
**Deadline:** 1 Jan 2027 06:45 WIB (31 Dec 2026 23:45 UTC)
**Submit via:** Devpost account (aa) → Join Hackathon → Enter a submission.
**Status of this draft:** app + repo DONE; demo video + final submit = aa's steps.

## Title

DzatAi Style Studio

## Tagline

Try it on before you buy it.

## Description (paste into Devpost)

Fashion is visual and personal, yet shopping for it online is still guesswork.
Shoppers can't tell how a piece will look on them, and brands absorb the cost
of returns. DzatAi Style Studio is a virtual fitting room that fixes that:
upload your photo, pick a garment, and see yourself wearing it before you buy.

**How it works — built on the Clothsy AI try-on API:**
- The shopper uploads a photo (adults only, with explicit consent) and picks a
  garment from the demo rack — or uploads a garment they already own.
- Our Node server sends the photo and garment to the Clothsy AI try-on API
  (`POST /images` → `POST /tryons` → poll `GET /tryons/{id}`) and returns the
  realistic try-on image. The API key never leaves the server.
- The product title is sent with every request ("Cropped leather jacket"),
  which the Clothsy docs say improves placement.
- A before/after slider compares the original photo with the result, and every
  result is labelled on screen as generated with the Clothsy AI try-on API.

**Beyond a single try-on — a complete experience:**
- **Fit check:** height, build and fit preference produce a transparent size
  suggestion on every garment (an estimate; the brand size chart still rules).
- **Lookbook:** save looks by occasion (Everyday, Work, Date night, Weekend,
  Formal), stored in the browser only.
- **Capsule wardrobe:** "wear what you already own" — saved looks become a
  capsule you re-wear instead of buying new, which is the sustainability angle
  of the Styling & Wardrobe track.

**Privacy by design:** photos are sent to Clothsy only to generate the
try-on and are never stored on our server. No account, no tracking, no photos
kept.

**Built with:** Node.js (zero-dependency server), vanilla HTML/CSS/JS, and the
Clothsy AI try-on API. Try-on images in the demo are real Clothsy results.

## Links

- **Repo:** https://github.com/anggapandawa/dzatai-style-studio (public, MIT)
- **Demo video:** [TODO — paste public YouTube URL, 1–3 min, see DEMO_SCRIPT.md]
- **Testing access:** run locally — `cp .env.example .env`, put the Clothsy
  API key in `CLOTHSY_API_KEY`, `node server.js` → http://localhost:3000
  (no key → the app runs in clearly labelled demo mode).

## Built with

Clothsy AI try-on API, Node.js, JavaScript, HTML, CSS.

## Submission checklist

- [x] App built + tested (server 200s, demo try-on flow, validation errors)
- [x] Public repo with README, setup instructions, MIT licence
- [ ] Demo video recorded (live API key, 1–3 min, public YouTube) — aa
- [ ] Screenshots of the working project — aa (or from the demo recording)
- [ ] Devpost account + Join Hackathon + submit before 1 Jan 2027 06:45 WIB — aa
