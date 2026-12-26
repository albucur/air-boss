# Air Boss Changes

## v1.1.0 · Milestone 2

- Own Tail vs. Vetted Supplemental Charter comparator, triggered by a charter or compare prompt or by a dispatch while the aircraft is In Shop. Approve Vetted Charter creates a live charter trip for Trips, EA, and CFO.
- Desk Savings Captured YTD on the Principal Pulse and Finance, starting at $24,600 and rising when a pushback is authorized.
- Four monthly invoices: Contract Fuel Card, Savannah Service Center, Palm Beach FBO, and Annual Hull and Liability Renewal, with billed vs. contract rate, pushback note, recoverable savings, Authorize Pushback, and Release Payment.
- Principal prompt for YTD savings and the quarterly letter, plus a Fixed / Variable / Reserves breakdown in the Candid Quarterly Letter.
- Crew pre-flight readiness toggles, live Preflight / Airborne / Landed status synced to the tail pill, EA, and Security, one completed trip, and four flag presets.
- Spouse · Authorized Flyer role and demo trigger. Requests enter the Principal Decisions queue with Approve and Decline, and the flyer has no finance access.
- EA named roster, Schengen passport warning, vendor details, and Copy Trip Sheet.
- CFO Export SIFL / Trip CSV downloads air-boss-sifl-trips.csv.
- DOM five-stage inspection bar and squawk detail card.
- Security brief shows PIA / LADD Active, ramp-to-car clearance, local EP contact, and live flight status.
- Demo It For Me self-driving tour with Auto-Play, Click-to-Advance, speed, pause, spotlight, and typing.
- State key moved to `air-boss-state-v1.1`. Service worker cache `air-boss-v1.1.0`.

## v1.0.0 · Milestone 1

- First release of Air Boss by Decision Height in the Night Cockpit direction.
- iPhone-first PWA with safe-area insets and 44px touch targets; centered 430px phone frame on desktop and iPad.
- Two-sided role model: Owner Side (Principal, EA, CFO) and Receiver Side (Crew / Mgmt Co., DOM / Shop, Security), switched from the top bar.
- Principal natural-language Command Bar with voice input and typed fallback, parsing dispatch, maintenance, and billing requests into structured cards with a Desk Verdict.
- Approve & Send to Crew adds the trip live to Trips, EA, CFO, and the Crew inbox.
- Crew receiver can accept operational control, flag an issue to the Desk (creating a high-priority Principal decision), and submit receipts into Finance.
- EA manifest, APIS, and handoff toggles, plus Share Ramp Brief to Security.
- CFO cost per hour, invoice reconciliation with Desk Audit verdicts, SIFL tags, audit export preview, and Document Room.
- DOM / Shop phase, RTS, and squawk pushes; Security read-only ramp brief.
- Live Demo Controls with custom forms, presets, and Reset Demo.
- Shared reactive state persisted in localStorage.
