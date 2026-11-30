# Business card QR redirect

Run: `RUN-20261130-djc-business-card-qr-direct`

Starting revision: `4e6f1d50a323f7c7bc722b6308274eaf0047a63f`

## Intent

Give printed business cards a durable short URL whose tracked Contact
destination can change later without a permanent browser redirect cache.

## Implementation

- `/card` and `/card/` use Vercel redirect rules with explicit
  `statusCode: 302`.
- Both paths target the exact approved Contact URL with `sourcePage=/card`, the
  discovery-call intent and `business_card`, `qr` and `cards` UTM values.
- The explicit status code is required because Vercel's `permanent: false`
  configuration produces 307 rather than 302.
- `assets/print/business-card-qr.svg` is a black-on-white vector QR with a
  four-module quiet zone and high error correction.
- `assets/print/business-card-qr.png` is a one-bit black-on-white 1200 by 1200
  PNG. Its source QR contains the same four-module quiet zone, plus 26 pixels
  of additional white border on every side to reach the exact output size
  without resampling QR modules.

## Attribution behavior

- The shared analytics implementation retains the three UTM parameters in its
  sanitized GA4 page location, so GA4 receives source `business_card`, medium
  `qr` and campaign `cards` on the Contact page.
- `sourcePage` and `intent` remain excluded from GA4 page location because they
  are form context rather than campaign fields.
- The Contact initializer reads the redirected `sourcePage` query parameter
  and includes `/card` in the intercepted form payload.
- Browser acceptance fulfilled the Contact API request locally, so no test
  inquiry or external message was sent.

## Validation

- Redirect, attribution and asset unit checks: 8 of 8 passed.
- Contact browser acceptance passed with `sourcePage=/card`, the approved
  intent and all three GA4 campaign values.
- Live `www.disruptionjoe.com/card` and `/card/` both returned HTTP 302 with
  the exact approved Location header. The printed apex URL first follows the
  site's existing temporary host redirect to `www`, then receives the 302 card
  redirect.
- A live browser journey through `https://disruptionjoe.com/card` reached the
  attributed Contact URL and produced the expected intercepted form payload
  without sending an inquiry.
- Both the SVG render and the committed PNG independently decoded to exactly
  `https://disruptionjoe.com/card`.
- PNG inspection confirmed 1200 by 1200 pixels, one-bit grayscale and exactly
  two colors.
- Full repository suite: 64 of 66 passed. The two failures are the inherited
  stale Pricing and About expectations present at the starting revision.
- JavaScript syntax and `git diff --check` passed.

## Changed files

- `vercel.json`
- `package.json`
- `scripts/analytics.test.mjs`
- `scripts/business-card-redirect.test.mjs`
- `scripts/business-card-contact.browser.test.mjs`
- `assets/print/business-card-qr.svg`
- `assets/print/business-card-qr.png`
- `implementation-notes/RUN-20261130-business-card-qr.md`
- `LANE-STATE.yaml`
