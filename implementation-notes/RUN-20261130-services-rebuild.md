# How I Can Help services rebuild

Run: `RUN-20261130-djc-services-rebuild-direct`

## Purpose

Replace the prior Services narrative with Joe's approved service catalogue so a
buyer can understand the specific formats available without repeating the Home
page.

## Public change

- Replaced the old opening, category grid, Conversation Playbook, larger
  engagement section and two-path closing.
- Added the approved opening with direct jumps to Momentum Sessions, Workshops,
  Offsites and AI activation.
- Added the nine-card Prioritize the Backlog walkthrough and its decision-mode
  closing.
- Added nine workshop examples, the plain-language Offsites offer and four AI
  activation starting sessions.
- Ended with the free discovery-call invitation, Contact Joe button and Pricing
  link.
- Kept the commercial header, menu, footer and shared analytics implementation.

## Interaction and source grounding

Both card sequences use the same native horizontal scroll-snap pattern, with
touch and trackpad scrolling, keyboard arrows, visible buttons and synchronized
`01 / 09` progress. Reduced-motion preferences remove smooth transitions. The
published 29-session and 40-play values have static fallbacks and are refreshed
from `assets/facilitation-playbook-data.json` at runtime.

The opening jump links land below the fixed header. No current source link used
one of the removed Services anchors, so no cross-page redirect was necessary.

## Validation

- Focused Services source tests: 7 of 7 passed.
- Desktop Chrome at 1440 by 900 and iPhone-sized Safari WebKit at 390 by 844
  passed both nine-card sequences, counters, controls, section jumps, playbook
  counts and page-overflow checks.
- Both browser engines reported zero console errors and zero page errors.
- Section-by-section screenshots were visually reviewed for hierarchy, spacing,
  card legibility, peeking next-card affordances and closing-call clarity.
- The complete repository suite passed 66 of 68 checks. The two failures are
  inherited stale Pricing and About assertions that were already present before
  this Run and are outside the Services footprint.
- JavaScript syntax, YAML parsing and whitespace checks passed.

This is Safari-engine iPhone-size acceptance on the Mac. A physical iPhone
review remains Joe's final device confirmation.
