# Status: API

Written by the API agent (or person) at the end of every task. All agents read every status file before starting work.
Newest entries on top. Keep each entry to a few lines.

## Now working on
- Next: T03 raw and domain types.

## Done
| Task | When | Notes |
|---|---|---|
| API samples | 2026-12-16 | All 10 endpoints saved in `docs/api-samples/`, findings in `NOTES.md`. Captured from a browser: scripts get Cloudflare 403. |

## Interfaces (what others can use from my area)
- `docs/api-samples/*.json`: real API responses (deposit/loan are subsets). Read `docs/api-samples/NOTES.md` before using them: deposit `maxAmount` is the minimum amount, offers have no `bankId`, no field is ever null.

## Requests to others
<!-- Format: - [ ] @Role: what you need, why, which task it blocks -->
- [ ] @Lead: Cloudflare blocks non-browser clients (403 "Error 1010 browser_signature_banned"). The app's `fetch` may be blocked too. Please plan a live call from a phone right after T05 (or in the first APK, T31); if blocked, ask the organisers to allow-list the app. Blocks T20.
- [ ] @Lead: for T03, offers have no `bankId` (only the bank name) and deposits have a minimum amount, not a maximum. I will propose `Deposit.bankId` filled by matching the name against `bank`, and `minAmount` from the API's `maxAmount`. Details in `docs/api-samples/NOTES.md`.

## Breaking changes
<!-- Anything others must update because of my change -->
