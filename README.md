# Air Boss by Decision Height

Air Boss is the Principal's app for working with the Decision Height Aviation Desk. A principal says or types what he needs in one sentence, and Air Boss turns it into a plain-English confirmation or answer card with a Desk Verdict and one clear decision.

Live demo: https://albucur.github.io/air-boss/

## Version

v1.1.1 · Mobile polish on Milestone 2 · Night Cockpit visual direction · iPhone-first installable PWA.

## What changed in v1.1.1

- **Tap-to-drop header:** a slim single-line top bar (`AIR BOSS` plus the `N884DH · Principal` chip). Tap it to drop down Call Desk, Tour, Demo, the aircraft selector, and the role switcher.
- **Top Tour Narrator:** the narrator docks at the top during the tour, with speed pills 0.75x / 1x / 1.25x, a voice toggle, and Pause / Resume, Next, and Stop. Toasts stay clear of it.
- **Slower auto-demo:** the default 1x pace is about twice as slow as v1.1.0.
- **Visible typing:** tour prompt beats scroll the prompt box into view, highlight it in gold, type the request visibly, and pause before sending.
- **Voice narration:** an optional speaker toggle reads each beat and each dictated request aloud with the browser's built-in speech synthesis.
- **Own Tail vs. Charter:** the comparator card fits 360px and 390px phones without clipping.

## What is in v1.1.0

- **Principal (full interactive v1):** natural-language Command Bar with voice mic and sample prompt chips for dispatch, maintenance, billing, Own Tail vs. Charter, and YTD savings.
  - Dispatch: "Call my pilots to be ready for a 0730 departure to Le Bourget, 5 pax, next day to Cannes" returns a Trip Brief with a Desk Verdict.
  - Compare: "Fly to Aspen Friday afternoon or should we charter?" returns the Own Tail vs. Vetted Supplemental Charter card. The same card appears when a dispatch is requested while the aircraft is In Shop.
  - Savings: "Show YTD savings and quarterly letter" returns Desk Savings Captured YTD and opens the Candid Quarterly Letter, which breaks cost per hour into Fixed, Variable, and Reserves.
  - Decisions Waiting on You, including Authorized Flyer requests with Approve and Decline.
- **Crew / Mgmt Co. (full receiver v1):** four pre-flight readiness toggles, Accept Operational Control & Confirm, four flag presets, live Preflight / Airborne / Landed status, receipt submission, and one completed trip with actual vs. estimated block time.
- **EA:** named passenger roster, Schengen passport-expiry warning on Guest 2, vendor details for FBO, catering, and ground car, Copy Trip Sheet, and Share Ramp Brief to Security.
- **CFO:** four monthly invoices with billed vs. contract rate, Authorize Pushback, Release Payment, Desk Savings Captured YTD, SIFL tags, and Export SIFL / Trip CSV.
- **Spouse · Authorized Flyer:** request-only role with no finance access. A Nantucket request lands in the Principal's Decisions.
- **DOM / Shop:** interactive five-stage 24-month inspection bar (Induction, Teardown, Squawk Review, Reassembly, RTS) and a structured squawk detail card.
- **Security:** Ramp and Tail-Privacy Brief with PIA / LADD Active, ramp-to-car clearance, local EP contact, and flight status synced from the crew.
- **Demo It For Me:** self-driving tour in Auto-Play (0.75x / 1x / 1.25x, Pause / Resume) or Click-to-Advance, with a narrator bar, gold spotlight, and character-by-character typing across the Principal, Crew, EA, Security, DOM, and CFO loop.
- **Live Demo Controls:** custom Trip, Shop Visit / Overrun, and Bill injection, presets, Authorized Flyer trigger, and Reset Demo.

All roles share one reactive state stored in the browser's localStorage, so one approval re-renders every role live.

## Operational control

Air Boss briefs the crew. The chief pilot or operator accepts FAA Part 91/135 operational control and dispatches the flight. Air Boss and the Desk never take operational control.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell, tap-to-drop top bar, view, narrator bar, tab bar, overlays |
| `styles.css` | Night Cockpit design system and iPhone-first layout |
| `app.js` | State store, prompt parser, role views, demo controls, Demo It For Me tour |
| `manifest.json` | PWA manifest |
| `sw.js` | Service worker, cache `air-boss-v1.1.1` |
| `icon.svg` | App icon |
| `STATUS.md`, `CHANGES.md`, `PATCH-LIST.md` | Living release docs |

No build step and no dependencies. Serve the folder over HTTP to run it locally.

## Design

Night Cockpit palette: canvas `#0B1523`, cards `#132238`, secondary surface `#1B2E47`, hairline `#2A3F5C`, gold `#C89D4C`, ivory `#FBF9F5`, muted slate `#94A6BE`, emerald `#3BB273`, amber `#E0A44B`, crimson `#D96B6B`. Palatino for the wordmark and headlines, Libre Franklin or the system sans for controls.

Demo data is illustrative and stays on the device.
