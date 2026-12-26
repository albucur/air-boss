# Air Boss Changes

## v1.1.1 · Mobile polish

- Tap-to-drop header replaces the permanent two-row header. A slim single-line top bar shows the AIR BOSS wordmark and a compact `N884DH · Principal` chip with a chevron. Tapping it drops down Call Desk, Tour, Demo, the aircraft selector, and the role switcher (Owner Side: Principal, EA, CFO, Spouse · Flyer; Receiver Side: Crew / Mgmt Co., DOM / Shop, Security). Tapping outside, pressing Escape, or choosing an action closes it.
- The Tour Narrator now docks at the top while the tour runs and tucks the slim top bar away. It holds the beat eyebrow, speed pills, voice toggle, narration of two lines at most, and Pause / Resume, Next, and Stop.
- Toasts are slim pills. During the tour they sit just below the top narrator, otherwise above the bottom tab bar, so they never cover the narrator or the action buttons.
- Default 1x auto-demo pace is about twice as slow as v1.1.0, with deliberate pauses after typing and after state changes. Speed choices are 0.75x, 1x, and 1.25x.
- Tour prompt beats scroll the prompt box into view below the narrator, ring it in gold while typing, type the request visibly, and hold about 1.6 seconds so the full text can be read before it is sent. The prompt box is now a wrapping field, so the full request stays visible.
- Optional voice narration using the browser's built-in speech synthesis. Voice is on when the tour starts from a tap, toggles between speaker and muted, reads each beat and each dictated request, follows the tour speed, and waits for speech to finish before advancing, with a safety timeout so the tour never stalls. Pause, Next, Stop, mute, and manual role switches stop speech immediately.
- Own Tail vs. Charter card: Supplemental and N884DH scale with the screen and stay inside their boxes. The savings strip shows Saves $14,200 on the left and 3.5 hrs deadhead saved on the right, with a full-width green bar underneath. The green dot no longer stretches into a bar. More bottom padding keeps the last cards clear of the tab bar.
- Service worker cache `air-boss-v1.1.1`. Styles and script load with `?v=1.1.1` so phones refresh immediately.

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
