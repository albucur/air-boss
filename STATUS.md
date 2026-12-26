# Air Boss Status

- **Current version:** v1.1.1 (Mobile polish)
- **State:** Published
- **Live URL:** https://albucur.github.io/air-boss/
- **Visual direction:** Swatch 02 · Night Cockpit

## v1.1.1 scope

| Area | Status |
| --- | --- |
| Tap-to-drop header: slim single-line top bar with drop-down utility panel | Done |
| Tour Narrator docked at the top, compact toasts kept clear of it and the bottom actions | Done |
| Slower default auto-demo pace, speeds 0.75x / 1x / 1.25x | Done |
| Visible natural-language prompt typing with gold highlight and read pause | Done |
| Optional built-in voice narration (Web Speech API) with safety timeout | Done |
| Own Tail vs. Charter card fit at 360px and 390px | Done |
| PWA service worker cache `air-boss-v1.1.1` | Done |

## QA gate

- v1.1.1 Playwright suite: 302 of 302 checks passed locally (151 of 151 at 360 × 780 and 151 of 151 at 390 × 844).
- v1.1.0 regression suite, adapted to open the drop-down menu: 103 of 103 checks passed locally.
- Zero em dashes across all files.
- Visual QA contact sheet reviewed: 5 screens at 360 × 780 plus 1 at 390 × 844.

## Earlier milestones

### v1.1.0 · Milestone 2 (previous release, Published)

Milestone 2 scope

| Area | Status |
| --- | --- |
| Own Tail vs. Charter comparator | Done |
| Invoice audit, Authorize Pushback, Release Payment, Desk Savings Captured YTD | Done |
| Crew pre-flight release, live flight status, completed trip, flag presets | Done |
| Authorized Flyer request gate | Done |
| EA Copy Trip Sheet, Schengen warning, vendor details | Done |
| CFO Export SIFL / Trip CSV | Done |
| DOM five-stage inspection bar and squawk detail | Done |
| Security ramp and tail-privacy brief synced to flight status | Done |
| Demo It For Me tour, Auto-Play and Click-to-Advance | Done |
| PWA service worker cache `air-boss-v1.1.0` | Done |

QA gate for v1.1.0

- Automated Playwright suite: 103 of 103 checks passed locally, covering the v1.0.0 flows plus Own Tail vs. Charter, invoice pushback savings math, crew readiness and Airborne / Landed sync, Authorized Flyer approve and decline, EA Copy Trip Sheet, CFO CSV export, DOM stages, Security sync, and the full Demo It For Me tour in Auto-Play and Click-to-Advance.
- Zero em dashes across all files.
- Visual QA contact sheet reviewed: 6 iPhone 390 × 844 screens.
