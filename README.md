# Fixed-Price Break-Even Calculator

A single-page tool for freelancers who quote fixed prices. Enter your target hourly
rate, estimated hours, expected revision rounds, client response delay, payment terms,
and a cost of capital. The tool computes:

- **Break-even fixed price** — the lowest price that still yields your target hourly
  rate after accounting for revision hours and the financing cost of waiting to be paid.
- **Effective hourly rate** at any bid you type.
- **A red/green verdict** plus how many unpaid revision hours the bid can absorb before
  the effective rate drops below your target.

All math runs client-side. The assumptions behind the number are printed next to the
result so you can defend the quote.

## How to run

Open `index.html` directly in a browser (works offline from the file system). No build
step, no server, no network calls.

## How to test

```
node tests/logic.test.js
```

It prints `ok - N checks passed` and exits non-zero on failure. Tests use only Node's
built-in `assert`.

## The math

- Total paid hours = base hours + revision rounds × hours per round.
- Financing cost = bid × (annual rate ÷ 100) × (delay + terms days ÷ 365), simple interest.
- Break-even price solves `bid = rate × hours + financingCost(bid)`, giving
  `price = rate × hours ÷ (1 − capital × days ÷ 365)`.
- Effective rate = (bid − financing cost) ÷ total hours.
- Absorbable revision hours = (bid − financing cost) ÷ target rate − base hours.

## Limits

- Simple interest only; no compounding, taxes, or currency conversion.
- Assumes revision rounds are paid hours at your target rate; it does not model
  scope creep beyond revisions.
- Cost of capital is a single flat annual percentage; it does not model invoice
  factoring or late-payment penalties.
- If the capital × days term reaches 100%, break-even is infinite and the verdict is red.
- No persistence: refreshing the page resets inputs to defaults.
