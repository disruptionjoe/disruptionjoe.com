# Rider tablet slide 2 rewrite

Authority: Joe's direct December 7, 2026 approval of new copy for the /ride
"02 / Invitation" slide.

## Implementation

- Replaced slide 2's headline with "Outside of Uber".
- Replaced slide 2's body with the three approved paragraphs, word for word:
  background, current consulting focus, and the no-pitch conversation invitation.
- Removed the old headline, the playbook lede and the "I love hearing about
  people's business challenges" paragraph.
- Kept the QR card unchanged: "See how it works", disruptionjoe.com, the same
  overview QR asset and the same slide_2 UTM link.
- Kept the 15-second dwell, the six-slide order and every other slide unchanged.
- Readability: the three paragraphs on slide 2 use a larger body size
  (about 24px at 1180x820, up from about 19px) with a 38ch measure, scoped to
  `.invitation-copy` so no other slide changes. The headline measure widened
  from 13ch to 16ch so it sits on one line. The stylesheet cache key moved to
  `20261207-invitation1`.
- The source test previously forbade the word "Uber" anywhere on /ride. It now
  allows exactly one occurrence, the approved slide 2 headline, keeps the
  stylesheet and script free of it, and asserts the removed copy is absent.

## Verification

- Focused `/ride` source acceptance: 8 of 8 passed.
- Chrome at 1180x820, 1024x768, 1280x800, 820x1180, 768x1024 and 390x844:
  headline on one line, no slide overflow, no horizontal overflow, no page
  errors.
- The slide holds 58 words (the old copy held 55), so it reads comfortably
  inside the 15-second dwell.
- The full repository suite passed 67 of 69. The two failures are the inherited
  stale Pricing and About expectations present at the starting revision and
  outside this Run's footprint.
- No em dashes in the page, stylesheet or this change.

The mounted tablet remains the authoritative design and operating target.
