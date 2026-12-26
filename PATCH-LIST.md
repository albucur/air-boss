# Air Boss Patch List

## Fixed in v1.1.1

- The permanent two-row header took nearly a quarter of a phone screen. It is now a slim tap-to-drop bar.
- The bottom Tour Narrator covered the buttons the tour was acting on. It now docks at the top.
- The auto-demo ran too fast. The default pace is slower, with 0.75x, 1x, and 1.25x speeds.
- Text typed into the natural-language box was hard to see. The box now wraps, scrolls into view, and is highlighted while the tour types.
- On the Own Tail vs. Charter card, "3.5 hrs deadhead saved" was clipped at the right edge because the green status dot stretched into a bar. The savings strip now stacks cleanly.

## Open for later milestones

- Live language-model parsing behind a server-side endpoint, so an API key never sits in the browser.
- Phase 2 EA logistics: passport vault, customs eAPIS filing, catering menus.
- Phase 2 maintenance: tracking sync (CAMP / Flightdocs), work-order line audit, DOM photos and sign-offs.
- CFO suite: monthly reconciliation workflow and dispute log beyond the invoice pushback tracker.
- Real voice capture on iOS Safari depends on browser support; typed input and sample chips always work.
- Desk contact details are placeholders until the Mandate Letter details are confirmed.

## Fixed during v1.1.0 QA

- Advancing a DOM inspection stage no longer marks a Ready aircraft as In Shop, so the tour's charter comparison keeps the "Charter wins" Desk Verdict.
- Completed-trip block time reads "2.1 hrs actual vs 2.0 hrs est".

## Fixed during v1.0.0 QA

- "2:30 pm" style times were read as 0230. AM/PM times now parse first.
- Command tab badge overlapped the compass icon. Moved clear of the icon.
- Command Bar placeholder was clipped by the mic button. Shortened.
- Crew receipt title repeated the category. Cleaned up.
- Palm Beach bill variance now matches the flagged duplicate handling fee.
