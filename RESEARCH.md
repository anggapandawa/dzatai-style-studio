# HackTheFashion Global'26 — verified facts

Verified 6 Dec 2026 ~04:15 WIB by reading the official Devpost pages
(main page + /rules) and the Clothsy API docs. All times converted to WIB (UTC+7).

## Competition

- **Name:** HackTheFashion Global'26 — "Build what fashion needs next"
- **Platform:** Devpost (NOT DoraHacks)
- **Main page:** https://hackthefashion-global-26.devpost.com/
- **Rules:** https://hackthefashion-global-26.devpost.com/rules
- **Organizer/engine:** Clothsy AI — https://clothsyai.fabricvton.com
  (Devpost "Sponsor and Administrator" field reads "N/A"; the rules and the
  whole challenge are published by the Clothsy/fabricvton team.)

## Prizes — $10,000 cash

| Place | Amount |
|---|---|
| Winner | **$5,000 cash** |
| 1st Runner-up | **$3,000 cash** |
| 2nd Runner-up | **$2,000 cash** |

- One project can win only one prize. Prizes can't be transferred.
- Winners must pass identity + eligibility checks and return the required
  forms within **10 business days**.
- Winners are responsible for any taxes and transfer fees. Sponsor may
  substitute a prize of equal or greater value.
- **Payment method NOT specified** in the rules (no bank/PayPal/wire detail
  published) — expect the organizer to confirm the payout channel with
  winners. "Cash" is the word the rules use; swag is mentioned alongside
  ("cash, swags and prizes") but the dollar amounts are cash.

## Dates (verified)

- **Registration:** 1 Dec 2026 09:00 UTC – 31 Dec 2026 23:45 UTC
- **Submission:** **8 Dec 2026 09:00 UTC – 31 Dec 2026 23:45 UTC**
  = **8 Dec 16:00 WIB – 1 Jan 2027 06:45 WIB** ✅ deadline confirmed
- **Judging:** 1–8 Jan 2027
- **Winners announced:** on or around 31 Jan 2027

## Eligibility (verified, from /rules)

- Open to individuals who have reached the **age of majority where they live**
  (Indonesia: 18; aa is 24 ✅). **NOT student-only, NO fixed 18+ rule.**
- Solo allowed, teams allowed (no max size), organisations allowed.
- **Indonesia allowed** ✅ — excluded only: residents/orgs in countries where
  law prohibits participation or receiving a prize, including countries under
  comprehensive U.S. sanctions.
- Not open to: the Sponsor/Administrator/Devpost staff + families, judges and
  their employers, anyone with a conflict of interest.
- One person may join more than one team. Each team appoints one Representative.

## What to build

- A working web or mobile prototype that **integrates the Clothsy AI try-on
  API** and delivers clear value to shoppers, stylists or fashion retailers.
- Go beyond a thin wrapper around one API call — a complete experience a
  first-time user understands in seconds.
- **Tracks:** (1) **Try-On Commerce** — product-page try-on, shoppable
  lookbooks, fit/size guidance that cuts returns. (2) **Styling & Wardrobe** —
  agentic outfit planners, capsule wardrobes, "wear what you already own".
  (3) **Fashion for Everyone** — inclusive sizing, adaptive clothing, resale/rental.
- New builds and major upgrades to existing projects both welcome.
- Responsible use: only photos of people who gave consent; **no minors**;
  nothing deceptive, harassing or explicit.

## What to submit (all materials in English)

1. **Code repository URL** — source, assets, setup instructions. Public (with
   licence) or private shared with **support@fabricvton.com**.
2. **Text description** — features, functionality, track, shopper/retail value.
3. **Screenshots** of the working project.
4. **Demo video 1–3 minutes**, public on YouTube (preferred) or Vimeo:
   explain how the Clothsy AI try-on API was used; show the project running on
   its device; no third-party trademarks or copyrighted music without permission.
   **Judges may not watch past 3 minutes.**
5. **Testing access** — a link or build, plus login details if private.
6. A team Representative to submit. A short exit interview if you win.

## Judging

- **Stage 1 (pass/fail):** fits the theme AND uses the Clothsy AI try-on API.
- **Stage 2 (equally weighted):**
  1. Technological Implementation — how well/deeply the API is used; real,
     non-trivial code.
  2. Design — a complete, coherent experience, not a proof of concept.
  3. Potential Impact — credible case it solves a real problem for a real audience.
  4. Quality of the Idea — creative, non-obvious use showing real understanding.
- Ties: higher score on criterion 1 wins, then judges vote.

## The Clothsy API (verified from the official docs)

- **Docs:** https://clothsyai.fabricvton.com/docs/api/
- **Base URL:** `https://api.clothsyai.fabricvton.com/api/v1`
- **Auth:** `Authorization: Bearer <key>` on every request, **server-side only**
  (key must never reach a browser or mobile bundle).
- **Cost:** 1 credit per finished try-on; failed try-ons refunded automatically.
  New Clothsy accounts start with **20 free credits**.
- **Hackathon credits:** **100 try-ons per team, free.** Get the key by filling
  in https://forms.gle/dcwLoAstR7RhzkxR8 — the team emails a key within 24
  hours; **no account needed**. (Or sign in with Google at
  app.clothsyai.fabricvton.com → Developer API.)
- **Images:** JPEG/PNG, up to 4 MB each. `POST /images` to get an id (valid
  24h), or pass a public HTTPS URL.
- **Flow:** `POST /tryons` with person + garment (id or URL) + `consent: true`
  → `GET /tryons/{id}` every 2–3s until `success`/`failed` → `resultUrl`
  (loadable for 24h). A sync endpoint waits ~55s and returns the image directly.
- **SDK:** `clothsy-ai` for TypeScript/JavaScript (Node 18+), with a Next.js
  route example. HTTP API works from any language.
- **Speed:** most results ready in under 30 seconds.
- **Other rules:** send the product title (improves placement); results carry
  a machine-readable AI label — say so on screen too; the shopper must be an
  adult and agree to photo processing.

## Earlier pipeline caveat — RESOLVED

- 2 Dec scout note said "rules masih template + API Clothsy placeholder →
  jangan build dulu". **Re-verified 6 Dec: the rules page is a complete,
  substantive rules document (dates, eligibility, judging criteria, prizes),
  and the Clothsy API is real, documented, and reachable.** The caveat no
  longer blocks building. Remaining unknowns are minor: the exact payout
  channel (not published) and the number of registrants (not shown on the
  public page).
