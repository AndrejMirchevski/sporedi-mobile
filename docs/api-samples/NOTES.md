# API samples: notes

Real responses from `https://sporedi.nbrm.mk/to/api/public/`, captured on **2026-12-16** from a browser on
sporedi.nbrm.mk. These files are the source of truth for `src/api/raw-types.ts`, the mappers and the mocks.

## Files

| File | Request | Notes |
|---|---|---|
| `currency.json` | `POST currency` `{}` | complete (3) |
| `bank.json` | `POST bank` `{}` | complete (14), **emails redacted** |
| `bank-1.json` | `GET bank/1` | complete, **emails redacted**, logo kept |
| `interestRateType.json` | `POST interestRateType` `{}` | complete (3) |
| `loanType.json` | `POST loanType` `{}` | complete (4) |
| `incomeType.json` | `GET incomeType` | complete (2) |
| `depositDeadlineMonths.json` | `GET depositDeadlineMonths` | complete (21) |
| `loanDeadlineMonths.json` | `GET loanDeadlineMonths` | complete (14) |
| `deposit.json` | `POST deposit` `{}` | **subset**: 20 of 364 offers, 10 banks, picked for variety (sight deposit, variable rate, EUR/USD, an old timestamp) |
| `loan.json` | `POST loan` `{}` | **subset**: 16 of 165 offers, 8 banks, all 4 loan types, all 3 rate types, FX clause, secured, USD |
| `deposit-filtered.json` | `POST deposit` `{"CurrencyId":1,"DeadlineMonths":12,"InteresetRateTypeId":1,"SortBy":"nominalInterestRate","SortOrder":"desc","Page":1,"PageSize":8}` | complete response (22 match without paging) |
| `error-invalid-id.json` | `POST deposit` `{"CurrencyId":99}` → HTTP 400 | error shape |

The subsets were cut client-side from the full responses; every record is unchanged.

## Access: Cloudflare blocks non-browser clients

Calls from a script (Python `urllib`) got **HTTP 403, Cloudflare "Error 1010 browser_signature_banned"** on every endpoint.
The same calls from a browser on the site return 200. **Risk for the app:** React Native `fetch` (okhttp on Android,
CFNetwork on iOS) may be blocked the same way. Test one real call from a phone as soon as T05 exists; if it is blocked,
the fix is on NBRM's side (allow-list the app), not ours.

## Response envelope

- Every response is `{ "isSuccess": boolean, "data": ... }`. Errors: `{ "isSuccess": false, "message"?: string }` with HTTP 400.
- `GET bank/999` → 400 `{ "isSuccess": false }` (no message).
- A body of the wrong type (e.g. `"BankId": [1,2]`) → 400 ASP.NET validation problem
  (`{ type, title: "One or more validation errors occurred.", status: 400, errors: { ... } }`), no `isSuccess`.
- **`depositDeadlineMonths` and `loanDeadlineMonths` are double-wrapped:** `{ isSuccess, data: { isSuccess, data: [{ deadlineMonths }] } }`.

## Field facts (checked over all 364 deposits and 165 loans)

- **No field is ever `null`.** All numbers are numbers, all flags are booleans.
- Deposit id field is **`depozitId`** (with a z). Loan id is `loanId`.
- Rate type id is **`interesetRateTypeId`** (typo) in `interestRateType`; the offer field is `interesetRateTypeDescription`.
- **Offers have no `bankId`**, only `bankDescription` (full name, equal to `bank.description`). To link an offer to a bank, match the name.
- **Deposit `maxAmount` is the *minimum* deposit amount** (the website column is "Минимален износ на депозит").
  Loan `maxAmount` is the maximum loan amount.
- Sight deposit (по видување): `isSightDeposit: true`, `deadlineMonths: 0`. The one sample also has `nominalInterestRate: 0`, `maxAmount: 0`.
- `currencyDescription` is the Cyrillic label (`МКД`, `ЕУР`, `УСД`), not the ISO code. Map via `currency.description` → `currency.iso`.
- Currency ids are 1, 2, **4** (not 3). Rate types: Фиксна, Варијабилна, Комбинирана (deposits only use the first two).
- `timestamp` is ISO **without time zone**, e.g. `2026-12-16T10:00:25.27` (local Skopje time). Not every offer has
  the same day: Комерцијална's deposits are dated `2026-09-28`, so show the date per offer.
- `additionalData` can be long (several hundred characters): show it truncated on cards.
- `urlDeposit` / `urlLoan` link to the bank's product page. Some URLs contain raw Cyrillic or spaces.
- Bank objects: `bankId, description, shortName, bic, baseUrl, depositUrl, loanUrl, isActive, notifyOnEmails, notifyOnEmailList`.
  `bank/{id}` adds `logo` and `logoBase64` (the same 50×50 PNG as base64, no `data:` prefix): usable for `BankAvatar`.
  `bic` can be `"НЕМА BIC"` (savings houses).
- **`notifyOnEmails` / `notifyOnEmailList` hold real staff emails.** They are redacted here. The app must never show or store them;
  leave them out of the raw types.

## Request filters (all tested on the live API)

- Field-name **casing does not matter** (`CurrencyId` and `currencyId` give the same result). Use the PascalCase names from the docs.
- Work on `deposit`: `BankId`, `CurrencyId`, `DeadlineMonths`, `InteresetRateTypeId`, `IsSightDeposit`, and their combination.
- Work on `loan`: `BankId`, `CurrencyId`, `DeadlineMonths`, `InteresetRateTypeId`, `LoanTypeId`, `IncomeTypeId`.
- `Page` + `PageSize` work (1-based). Without them the whole list comes back (364 deposits ≈ 220 KB, 165 loans ≈ 150 KB).
- `SortBy` (response field name, e.g. `nominalInterestRate`) + `SortOrder` (`asc`/`desc`) work.
- **`BankId` takes one number only.** An array or `"1,2"` → 400; `BankIds` is ignored. Multi-bank filtering (`bankIds`) must be done on the phone.
- An unknown or inactive id (e.g. `CurrencyId: 99`) → 400 with a Macedonian `message`, not an empty list.

### How the app uses them (T06)

- **No `Page`/`PageSize`:** the app asks for the whole list in one call (verified above). A page-size loop would stop
  early if the server capped the page below the requested size.
- **Sight deposits** (`termMonths: 0` in the app) are requested with `IsSightDeposit: true`, not `DeadlineMonths: 0`.
- **Several banks** (`bankIds`) are filtered on the phone after mapping (offers are linked to banks by name).
- **Mock mode** (`USE_MOCKS`) applies every filter on the phone, since the samples cannot be filtered by a server.
- The website itself calls `POST bank`, every `GET bank/{id}` (for logos), `POST interestRateType`, `POST currency`,
  `GET depositDeadlineMonths` and `POST deposit`.
