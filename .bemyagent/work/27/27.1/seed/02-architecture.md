# Architecture

One module, `src/billing.js`, with no I/O: every function takes values and returns values.

## Components
- money and dates: integer minor units, UTC calendar days
- tax, coupons, plans: pure lookups and arithmetic
- invoices, late fees, payments, dunning: state as plain objects, never mutated
- reporting: aging, statements, CSV, text rendering
