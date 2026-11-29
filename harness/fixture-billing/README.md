# ledgerkit

A small invoicing library for subscription products: plans and proration, regional
tax, coupons, late fees, payment allocation, dunning and statements. Amounts are
integers in the currency's minor unit; dates are ISO `YYYY-MM-DD` strings (UTC).

## Layout

```
src/billing.js        the library (single module)
test/billing.test.js  unit tests
```

## Running

```
npm test
```

Requires Node >= 20. No runtime dependencies.
