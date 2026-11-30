# Pricing rewrite

Authority: Joe's complete approved November 30, 2026 Pricing brief in direct chat, superseding the earlier restructure brief.

Applied the supplied opening, Momentum Sessions and prepaid-hours copy verbatim in `pricing/index.html`. The individual-session progression remains $20 / $50 / $100 / $200 / $400. A semantic three-row table presents the regular $400 rate, 10 hours for $3,000 ($300/hour), and 40 hours for $10,000 ($250/hour). Included the approved prepaid scheduling-priority sentence.

Removed introductory row labels, named prepaid tiers, the Using your hours section and travel-expenses copy. Preserved the closing section, header, menu and footer byte-for-byte. Existing colors and typography style the table; removed the page-local full-width override so the shared responsive side margins apply on phones. No shared styles or behavior changed. Updated the Pricing sitemap lastmod and Lane state.

## Verification

Desktop Chrome at 1440px and phone-sized WebKit at 320px and 390px passed approved-copy, rate, table-cell, page-overflow and table-overflow checks with no uncaught runtime errors. Visually inspected the table on desktop and at 320px. Home Screen 3 and the Services closing link already target `/pricing/` without an anchor; activating each existing anchor navigated to the opening at scroll position zero. No link edits were needed.

Physical iPhone Safari was not accessible. These WebKit checks are not a substitute for Joe's requested real-device verification, which remains outstanding. About's earlier real-device review also remains outstanding. Verification artifacts stay ignored in `_local/`.
