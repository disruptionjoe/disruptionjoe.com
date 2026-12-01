# Rider tablet uniform 15-second timing

Authority: Joe's direct December 1, 2026 instruction to make every rider-tablet
screen remain visible for 15 seconds.

## Implementation

- Changed the shared slideshow delay from 9 seconds to 15 seconds.
- Removed the Playbook slide's redundant per-slide 15-second override so all six
  screens now resolve through the same timing value.
- Preserved the Playbook's 2.8-second internal page-turn interval, the existing
  pause and manual controls, the noindex posture, QR links and analytics.
- The six-screen loop now takes 90 seconds.

## Verification

- Focused `/ride` source acceptance: 8 of 8 passed.
- A controlled-clock Chrome check held each of the six screens through 14.999
  seconds, advanced each one at exactly 15 seconds, and returned slide 6 to
  slide 1 at exactly 90 seconds.
- The full repository suite passed 67 of 69. The two failures are the inherited
  stale Pricing and About expectations present at the starting revision and
  outside this Run's footprint.
- JavaScript syntax and diff whitespace checks passed.

The mounted tablet remains the authoritative design and operating target.
