# Rider tablet business-card threshold refinement

Authority: Joe's direct December 1, 2026 review of slides 5 and 6 on the rider
tablet page.

## Implementation

- Used `_local/Attachments/Business Cards/front-original-threshold.png` as the
  exact visual source for the gold Momentum Sessions threshold.
- Isolated that threshold and composited the existing architectural Chicago
  skyline inside its opening. The card text, black card background and the
  skyline asset's older rectangular doorway are not present in the new asset.
- Saved the transparent 1024 by 1536 project asset at
  `assets/ride/business-card-threshold.png` and placed it to the right of the
  two-thirds Chicago copy at tablet sizes.
- Kept the threshold out of the narrow phone composition. The mounted tablet is
  the authoritative design target; mobile and desktop are not separate design
  targets for this page.
- Changed the slide 6 label to `Introductory pricing` and added
  `See the value before you pay the full rate.` above the five-step price ramp.
- Changed the QR support line to `Connect on LinkedIn too.`
- Preserved the six-slide order, timing, noindex posture, QR destinations and
  analytics behavior.

## Verification

- Focused `/ride` source acceptance: 8 of 8 passed.
- Installed Google Chrome checked all six slides at the two representative
  landscape tablet sizes, 1180 by 820 and 1024 by 768. No slide had horizontal
  or vertical overflow, console errors or page errors.
- Slide 5 retained the requested text-left, visual-right composition and loaded
  the complete 1024 by 1536 transparent threshold asset at both tablet sizes.
- Slide 6 exposed the exact introductory-pricing rationale and revised LinkedIn
  punctuation at both tablet sizes.
- The full repository suite passed 67 of 69. The two failures are the inherited
  stale Pricing and About expectations present at the starting revision and
  outside this Run's footprint.
- JavaScript syntax, PNG alpha inspection and diff whitespace checks passed.

The remaining acceptance step is Joe's visual review on the actual mounted
tablet at its operating brightness and passenger viewing distance.
