# Explore Challenges closed-room navigation

Run: `RUN-20261130-djc-closed-room-navigation-direct`

Starting revision: `b70618adc6198ef6fbe9b63d7e341a7f96741e1a`

## Intent

Make movement from an open dynamic room return to the regular exploration
surface instead of carrying the open room into the next destination.

## Implemented behavior

- Horizontal input closes the dynamic room and lands on the adjacent room's
  static screen on the same floor.
- The adjacent room stays closed until the visitor selects `Open the room`.
- Vertical input at the top or bottom room boundary closes the dynamic room and
  lands at the elevator on the adjacent floor.
- Keyboard arrows, Page Up and Page Down, touch swipes and horizontal or
  boundary-based vertical wheel input all use the same destination rules.
- Direct exhibit links, explicit room opening, ordinary dialog closing and
  edge boundaries keep their existing behavior.
- The homepage script query key changed so the published behavior is not held
  behind a cached controller.

## Validation

- `node --check assets/home-experience.js`: passed.
- Focused homepage tests: 23 of 25 passed. The two failures are the same stale
  Pricing and About expectations present at the starting revision.
- Chrome browser acceptance: passed for all 31 rooms at desktop and phone
  sizes, plus open-room wheel, keyboard and touch navigation at desktop and
  tablet sizes.
- The browser acceptance explicitly reopens the horizontally reached static
  room before continuing and verifies the vertically reached floor reads
  `Elevator` with a closed dialog.
- `git diff --check`: passed.

## Changed files

- `assets/home-experience.js`
- `index.html`
- `scripts/home-experience.test.mjs`
- `scripts/home-placards.browser.test.mjs`
- `implementation-notes/RUN-20261130-closed-room-navigation.md`
- `LANE-STATE.yaml`
