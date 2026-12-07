# Rider tablet slide order: rider slides first

Authority: Joe's direct December 7, 2026 instruction to show the three rider
experience slides first and the three business slides last.

## Implementation

- New order: 01 Welcome, 02 Music, 03 Chicago, 04 Invitation, 05 Playbook,
  06 Start small. The slides used to alternate rider and business.
- Renumbered each slide's `data-slide`, its visible index label and its
  heading id. Slide content, QR cards, styling and the 15-second dwell are
  unchanged.
- The Playbook page-turn timer used to look for slide number 4. It now looks
  for the `ride-slide-playbook` class, so it keeps working wherever the slide
  sits.
- Both QR links keep their existing `utm_content=slide_2` value, so GA4
  attribution stays continuous with earlier data. That value is now a campaign
  label, not the Invitation slide's position (it is slide 4).
- Cache keys: `ride.js?v=20261207-order1`.
- The source test now asserts three rider slides followed by three business
  slides and the exact label order.

## Verification

- Focused `/ride` source acceptance: 8 of 8 passed.
- Controlled-clock Chrome at 1180x820, 1024x768, 820x1180 and 390x844: the
  six slides ran in the new order, each held for exactly 15 seconds, slide 6
  returned to slide 1, the Playbook turned through all five pages on slide 5,
  no slide overflowed and no page errors occurred.
- The full repository suite passed 67 of 69. The two failures are the inherited
  stale Pricing and About expectations outside this Run's footprint.

The mounted tablet remains the authoritative design and operating target.
