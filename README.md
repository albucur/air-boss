# Air Boss by Decision Height

Air Boss is the Principal's app for working with the Decision Height Aviation Desk. A principal says or types what he needs in one sentence, and Air Boss turns it into a plain-English confirmation or answer card with a Desk Verdict and one clear decision.

Live demo: https://albucur.github.io/air-boss/

## Version

Milestone 1 · v1.0.0 · Night Cockpit visual direction · iPhone-first installable PWA.

## What is in v1.0.0

- **Principal (full interactive v1):** natural-language Command Bar with voice mic (Web Speech API, with a typed fallback) and sample prompt chips. Three intents are live:
  - Dispatch: "Call my pilots to be ready for a 0730 departure to Le Bourget, 5 pax, next day to Cannes" returns a Trip Brief & Confirmation Card. Custom prompts with other cities, times, and passenger counts are parsed too.
  - Maintenance: "What's the status of my plane's inspection? When is it back from the shop?" returns a Shop Status Brief.
  - Billing: "Summarize bills for this trip" or "Summarize bills for this repair" returns a Cost & Audit Summary.
  - Decisions Waiting on You queue with Approve, Hold, and Call Me, plus a Program Pulse strip and the Candid Quarterly Letter.
- **Crew / Mgmt Co. (full receiver v1):** incoming brief queue, Accept Operational Control & Confirm, Flag Issue to Desk, and Submit Trip / FBO Receipt.
- **EA and CFO (live demo mode):** trip logistics, manifest and APIS checklist, handoffs, Share Ramp Brief to Security, invoice reconciliation, Personal / Business (SIFL) tags, audit export preview, and the 6-folder Document Room.
- **DOM / Shop and Security (receiver placeholders):** shop phase and RTS updates, over-threshold squawk push, and the read-only ramp and tail-privacy brief.
- **Live Demo Controls:** custom Trip, Shop Visit / Overrun, and Bill injection, plus presets for the Le Bourget / Cannes trip, a crew flag, a shop overrun, and Reset Demo.

All six roles share one reactive state stored in the browser's localStorage, so one approval re-renders every role live.

## Operational control

Air Boss briefs the crew. The chief pilot or operator accepts FAA Part 91/135 operational control and dispatches the flight. Air Boss and the Desk never take operational control.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App shell, top bar, view, tab bar, overlays |
| `styles.css` | Night Cockpit design system and iPhone-first layout |
| `app.js` | State store, prompt parser, role views, demo controls |
| `manifest.json` | PWA manifest |
| `sw.js` | Service worker, cache `air-boss-v1.0.0` |
| `icon.svg` | App icon |
| `STATUS.md`, `CHANGES.md`, `PATCH-LIST.md` | Living release docs |

No build step and no dependencies. Serve the folder over HTTP to run it locally.

## Design

Night Cockpit palette: canvas `#0B1523`, cards `#132238`, secondary surface `#1B2E47`, hairline `#2A3F5C`, gold `#C89D4C`, ivory `#FBF9F5`, muted slate `#94A6BE`, emerald `#3BB273`, amber `#E0A44B`, crimson `#D96B6B`. Palatino for the wordmark and headlines, Libre Franklin or the system sans for controls.

Demo data is illustrative and stays on the device.
