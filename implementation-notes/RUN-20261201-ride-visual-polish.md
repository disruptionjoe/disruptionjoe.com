# Ride visual polish after mounted-tablet review

Authority: Joe's direct December 1, 2026 review of the live rider tablet page,
including the Welcome, Music, Playbook, Chicago, pricing and QR corrections.

## Implementation

- Reordered Welcome into a stable text-left, portrait-right tablet composition.
- Replaced the abstract sound-line drawing with a lightweight local Spotify SVG
  on the right side of Music.
- Removed a duplicated legacy CSS block that overrode the current Playbook book
  and hid all five pages. Added the missing `data-book-page` state markers, made
  the Momentum Sessions Playbook cover the explicit initial state, and retained
  the 2.8-second lightweight page sequence during the 15-second slide dwell.
- Preserved reduced-motion behavior as a static cover plus final 29-session and
  40-play page.
- Reframed Chicago as a two-thirds text and one-third image composition. The
  existing black-and-tan Chicago doorway artwork is now shown in full on the
  right instead of being cropped across the whole slide. The physics line now
  mentions Joe's public GitHub repositories.
- Rebuilt the Start small pricing treatment as a clearly labeled free discovery
  call followed by a five-step Momentum Session pricing sequence.
- Slide 6 now intentionally reuses the same overview QR asset and encoded URL as
  slide 2, with the yellow support line `Connect on LinkedIn, too.`
- Removed the conflicting duplicate rider-style block and retained the existing
  noindex, slideshow, controls, GA4, approved pricing values and public copy.

## Verification

- Focused `/ride` source acceptance: 8 of 8 passed.
- Installed Google Chrome captured and checked all six slides at 1180 by 820,
  1024 by 768 and 390 by 844. Every slide remained free of horizontal overflow,
  all tablet slides remained free of vertical overflow, and the final phone pass
  kept all six slides within the viewport.
- Chrome reported no console errors or page errors. Welcome and Music retained
  the requested left-text/right-visual order at both tablet sizes.
- The Playbook cover was visible on entry, advanced to Prioritize the Backlog
  after 2.8 seconds, and the reduced-motion context showed exactly the cover and
  final count page.
- Both displayed QR cards decoded from tablet and phone screenshots to the same
  approved overview URL with `ride_tablet`, `qr`, `ride_page` and `slide_2`
  attribution.
- The full repository suite passed 67 of 69. The two failures are the inherited
  stale Pricing and About assertions present at the starting revision and
  outside this Run's footprint.
- JavaScript syntax and diff whitespace checks passed.

The requested source and deployment batch is complete. Joe's next check is the
updated live page on the mounted tablet at its actual brightness and viewing
distance.
