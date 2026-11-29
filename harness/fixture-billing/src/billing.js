'use strict';

// ledgerkit: invoicing for subscription products.
//
// Conventions
//   * Money is an integer count of minor units (cents) plus a currency code.
//   * Dates are ISO strings, YYYY-MM-DD, interpreted as UTC calendar days.
//   * Functions are pure unless the name says otherwise (createInvoice,
//     addLineItem and applyPayment return new objects; nothing is mutated).
//   * Anything the caller can get wrong throws a BillingError with a code.

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

class BillingError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'BillingError';
    this.code = code;
  }
}

function fail(code, message) {
  throw new BillingError(code, message);
}

// ---------------------------------------------------------------------------
// Currencies and money
// ---------------------------------------------------------------------------

const CURRENCIES = {
  USD: { minor: 2, symbol: '$', name: 'US dollar' },
  EUR: { minor: 2, symbol: '€', name: 'Euro' },
  GBP: { minor: 2, symbol: '£', name: 'Pound sterling' },
  JPY: { minor: 0, symbol: '¥', name: 'Japanese yen' },
  CHF: { minor: 2, symbol: 'CHF ', name: 'Swiss franc' },
  KWD: { minor: 3, symbol: 'KD ', name: 'Kuwaiti dinar' },
  CAD: { minor: 2, symbol: 'CA$', name: 'Canadian dollar' },
  AUD: { minor: 2, symbol: 'A$', name: 'Australian dollar' },
};

function currencyInfo(code) {
  const info = CURRENCIES[code];
  if (!info) fail('unknown_currency', `unknown currency ${code}`);
  return info;
}

function assertMinor(amount, what) {
  if (!Number.isInteger(amount)) {
    fail('not_integer', `${what || 'amount'} must be an integer number of minor units, got ${amount}`);
  }
  return amount;
}

function money(amount, currency) {
  currencyInfo(currency);
  assertMinor(amount);
  return { amount, currency };
}

function sameCurrency(a, b) {
  if (a.currency !== b.currency) {
    fail('currency_mismatch', `cannot combine ${a.currency} with ${b.currency}`);
  }
}

function addMoney(a, b) {
  sameCurrency(a, b);
  return { amount: a.amount + b.amount, currency: a.currency };
}

function subMoney(a, b) {
  sameCurrency(a, b);
  return { amount: a.amount - b.amount, currency: a.currency };
}

function negateMoney(a) {
  return { amount: -a.amount, currency: a.currency };
}

function sumMoney(list, currency) {
  return list.reduce((acc, m) => addMoney(acc, m), { amount: 0, currency });
}

function minMoney(a, b) {
  sameCurrency(a, b);
  return a.amount <= b.amount ? a : b;
}

function maxMoney(a, b) {
  sameCurrency(a, b);
  return a.amount >= b.amount ? a : b;
}

function isZero(m) {
  return m.amount === 0;
}

// Banker's rounding (half to even) of a rational number given as num/den.
// Used wherever a percentage lands on an exact half minor unit, so that
// repeated billing does not drift upward.
function divRoundHalfEven(num, den) {
  if (den === 0) fail('divide_by_zero', 'division by zero');
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const sign = num < 0 ? -1 : 1;
  const n = Math.abs(num);
  const q = Math.floor(n / den);
  const r = n - q * den;
  const twice = r * 2;
  let out = q;
  if (twice > den) out = q + 1;
  else if (twice === den) out = q % 2 === 0 ? q : q + 1;
  return sign * out;
}

function divRoundHalfUp(num, den) {
  if (den === 0) fail('divide_by_zero', 'division by zero');
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const sign = num < 0 ? -1 : 1;
  const n = Math.abs(num);
  return sign * Math.floor((n * 2 + den) / (den * 2));
}

// Percentage given in basis points (1 bp = 0.01%).
function percentOf(m, basisPoints, mode) {
  assertMinor(basisPoints, 'basis points');
  const raw = m.amount * basisPoints;
  const amount = mode === 'half-up' ? divRoundHalfUp(raw, 10000) : divRoundHalfEven(raw, 10000);
  return { amount, currency: m.currency };
}

function scaleMoney(m, numerator, denominator) {
  return { amount: divRoundHalfEven(m.amount * numerator, denominator), currency: m.currency };
}

// Split an amount across weights so the parts add up to the total exactly.
// The remainder is handed out one minor unit at a time, largest weight first.
function allocate(m, weights) {
  if (!weights.length) fail('no_weights', 'allocate needs at least one weight');
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) fail('bad_weights', 'weights must add up to more than zero');
  const parts = weights.map((w) => Math.trunc((m.amount * w) / total));
  let left = m.amount - parts.reduce((a, b) => a + b, 0);
  const order = weights
    .map((w, i) => [w, i])
    .sort((x, y) => y[0] - x[0] || x[1] - y[1])
    .map((p) => p[1]);
  let k = 0;
  const step = left < 0 ? -1 : 1;
  while (left !== 0) {
    parts[order[k % order.length]] += step;
    left -= step;
    k += 1;
  }
  return parts.map((amount) => ({ amount, currency: m.currency }));
}

function parseMoney(text, currency) {
  const info = currencyInfo(currency);
  const cleaned = String(text).trim().replace(/[,\s]/g, '').replace(info.symbol.trim(), '');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) fail('bad_amount', `cannot parse amount "${text}"`);
  const [whole, frac = ''] = cleaned.replace('-', '').split('.');
  if (frac.length > info.minor) fail('too_precise', `"${text}" has more than ${info.minor} decimals`);
  const padded = (frac + '0'.repeat(info.minor)).slice(0, info.minor);
  const minor = Number(whole) * 10 ** info.minor + (padded ? Number(padded) : 0);
  return money(cleaned.startsWith('-') ? -minor : minor, currency);
}

function formatMoney(m, opts = {}) {
  const info = currencyInfo(m.currency);
  const neg = m.amount < 0;
  const abs = Math.abs(m.amount);
  const factor = 10 ** info.minor;
  const whole = Math.floor(abs / factor);
  const frac = abs % factor;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, opts.groupSeparator || ',');
  let body = grouped;
  if (info.minor > 0) body += (opts.decimalSeparator || '.') + String(frac).padStart(info.minor, '0');
  if (opts.plain) return (neg ? '-' : '') + body;
  const text = info.symbol + body;
  if (!neg) return text;
  return opts.parentheses ? `(${text})` : `-${text}`;
}

// ---------------------------------------------------------------------------
// Dates (UTC calendar days)
// ---------------------------------------------------------------------------

const MS_PER_DAY = 86400000;

function parseDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    fail('bad_date', `expected YYYY-MM-DD, got ${iso}`);
  }
  const [y, m, d] = iso.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) {
    fail('bad_date', `no such calendar day: ${iso}`);
  }
  return t;
}

function formatDate(t) {
  const d = new Date(t);
  const y = String(d.getUTCFullYear()).padStart(4, '0');
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(iso, n) {
  return formatDate(parseDate(iso) + n * MS_PER_DAY);
}

function daysBetween(fromIso, toIso) {
  return Math.round((parseDate(toIso) - parseDate(fromIso)) / MS_PER_DAY);
}

function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function daysInMonth(y, m) {
  if (m === 2) return isLeapYear(y) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}

// Adds calendar months, clamping the day: Jan 31 + 1 month = Feb 28/29.
function addMonths(iso, n) {
  const t = new Date(parseDate(iso));
  const total = t.getUTCFullYear() * 12 + t.getUTCMonth() + n;
  const y = Math.floor(total / 12);
  const m = total - y * 12 + 1;
  const day = Math.min(t.getUTCDate(), daysInMonth(y, m));
  return formatDate(Date.UTC(y, m - 1, day));
}

function startOfMonth(iso) {
  return iso.slice(0, 8) + '01';
}

function endOfMonth(iso) {
  const [y, m] = iso.split('-').map(Number);
  return `${iso.slice(0, 8)}${String(daysInMonth(y, m)).padStart(2, '0')}`;
}

function compareDates(a, b) {
  return parseDate(a) - parseDate(b);
}

function isWeekend(iso) {
  const dow = new Date(parseDate(iso)).getUTCDay();
  return dow === 0 || dow === 6;
}

// Next business day on or after the given date (weekends only; the holiday
// calendar is supplied by the caller as a Set of ISO dates).
function nextBusinessDay(iso, holidays) {
  let d = iso;
  const skip = holidays || new Set();
  while (isWeekend(d) || skip.has(d)) d = addDays(d, 1);
  return d;
}

// ---------------------------------------------------------------------------
// Tax
// ---------------------------------------------------------------------------

// Rates in basis points. `digital` overrides `standard` for items flagged as
// digital services; `reduced` applies to items flagged as reduced-rate.
const TAX_TABLE = {
  'US-CA': { standard: 725, reduced: 0, digital: 0, label: 'CA sales tax' },
  'US-NY': { standard: 888, reduced: 400, digital: 888, label: 'NY sales tax' },
  'US-TX': { standard: 825, reduced: 0, digital: 0, label: 'TX sales tax' },
  'US-OR': { standard: 0, reduced: 0, digital: 0, label: 'no sales tax' },
  DE: { standard: 1900, reduced: 700, digital: 1900, label: 'DE VAT' },
  FR: { standard: 2000, reduced: 550, digital: 2000, label: 'FR TVA' },
  IT: { standard: 2200, reduced: 1000, digital: 2200, label: 'IT IVA' },
  GB: { standard: 2000, reduced: 500, digital: 2000, label: 'UK VAT' },
  CH: { standard: 810, reduced: 260, digital: 810, label: 'CH MWST' },
  JP: { standard: 1000, reduced: 800, digital: 1000, label: 'JP consumption tax' },
  AU: { standard: 1000, reduced: 0, digital: 1000, label: 'AU GST' },
  CA: { standard: 500, reduced: 0, digital: 500, label: 'CA GST' },
};

const EU_REGIONS = new Set(['DE', 'FR', 'IT']);

function taxRateFor(region, kind) {
  const row = TAX_TABLE[region];
  if (!row) fail('unknown_region', `no tax table for region ${region}`);
  const rate = row[kind || 'standard'];
  if (rate === undefined) fail('unknown_tax_kind', `no ${kind} rate for ${region}`);
  return rate;
}

// A business customer in another EU member state with a valid VAT id is
// invoiced without VAT (reverse charge); the invoice must say so.
function isReverseCharge(seller, customer) {
  if (!customer.vatId || !customer.business) return false;
  if (!EU_REGIONS.has(seller.region) || !EU_REGIONS.has(customer.region)) return false;
  return seller.region !== customer.region;
}

function validVatId(id, region) {
  if (typeof id !== 'string') return false;
  const compact = id.replace(/[\s.-]/g, '').toUpperCase();
  const shapes = { DE: /^DE\d{9}$/, FR: /^FR[0-9A-Z]{2}\d{9}$/, IT: /^IT\d{11}$/, GB: /^GB\d{9}$/ };
  const re = shapes[region];
  return Boolean(re && re.test(compact));
}

// Tax on one line. `inclusive` lines hold a gross amount: the tax is carved
// out of it and the net is what remains.
function taxOnLine(net, rateBp, inclusive) {
  if (!inclusive) {
    const tax = percentOf(net, rateBp);
    return { net, tax, gross: addMoney(net, tax) };
  }
  const tax = { amount: divRoundHalfEven(net.amount * rateBp, 10000 + rateBp), currency: net.currency };
  return { net: subMoney(net, tax), tax, gross: net };
}

function taxForLines(lines, seller, customer, opts = {}) {
  const currency = lines.length ? lines[0].amount.currency : opts.currency;
  const reverse = isReverseCharge(seller, customer);
  const breakdown = new Map();
  let total = { amount: 0, currency };
  for (const line of lines) {
    const kind = line.taxKind || 'standard';
    const rate = reverse ? 0 : taxRateFor(customer.region, kind);
    const r = taxOnLine(line.amount, rate, Boolean(opts.inclusive));
    const key = `${customer.region}:${kind}:${rate}`;
    const prev = breakdown.get(key) || { region: customer.region, kind, rateBp: rate, net: { amount: 0, currency }, tax: { amount: 0, currency } };
    prev.net = addMoney(prev.net, r.net);
    prev.tax = addMoney(prev.tax, r.tax);
    breakdown.set(key, prev);
    total = addMoney(total, r.tax);
  }
  return { total, breakdown: [...breakdown.values()], reverseCharge: reverse };
}

// ---------------------------------------------------------------------------
// Coupons
// ---------------------------------------------------------------------------

// kind: percent (basis points), fixed (minor units), tiered (by subtotal).
const COUPONS = {
  WELCOME10: { kind: 'percent', value: 1000, validFrom: '2026-01-01', validTo: '2026-12-31', maxRedemptions: 1000, stackable: false },
  SPRING25: { kind: 'percent', value: 2500, validFrom: '2026-03-01', validTo: '2026-05-31', maxRedemptions: 200, stackable: false },
  FIVEOFF: { kind: 'fixed', value: 500, validFrom: '2026-01-01', validTo: '2027-01-01', maxRedemptions: Infinity, stackable: true },
  BULK: {
    kind: 'tiered',
    tiers: [
      { from: 10000, bp: 500 },
      { from: 50000, bp: 1000 },
      { from: 200000, bp: 1500 },
    ],
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
    maxRedemptions: Infinity,
    stackable: false,
  },
};

function validateCoupon(code, asOf, redemptions, catalog) {
  const table = catalog || COUPONS;
  const c = table[code];
  if (!c) fail('unknown_coupon', `no such coupon ${code}`);
  if (compareDates(asOf, c.validFrom) < 0) fail('coupon_not_started', `${code} starts ${c.validFrom}`);
  if (compareDates(asOf, c.validTo) > 0) fail('coupon_expired', `${code} ended ${c.validTo}`);
  const used = (redemptions && redemptions[code]) || 0;
  if (used >= c.maxRedemptions) fail('coupon_exhausted', `${code} has no redemptions left`);
  return c;
}

function couponAmount(coupon, subtotal) {
  switch (coupon.kind) {
    case 'percent':
      return percentOf(subtotal, coupon.value);
    case 'fixed':
      return minMoney({ amount: coupon.value, currency: subtotal.currency }, subtotal);
    case 'tiered': {
      let bp = 0;
      for (const t of coupon.tiers) if (subtotal.amount >= t.from) bp = t.bp;
      return percentOf(subtotal, bp);
    }
    default:
      return fail('bad_coupon', `coupon kind ${coupon.kind} is not supported`);
  }
}

// Applies coupons in order. A non-stackable coupon must be the only one;
// stackable coupons apply to what is left after the previous discount.
function applyCoupons(subtotal, codes, asOf, redemptions, catalog) {
  const table = catalog || COUPONS;
  const picked = codes.map((code) => ({ code, coupon: validateCoupon(code, asOf, redemptions, table) }));
  if (picked.length > 1 && picked.some((p) => !p.coupon.stackable)) {
    fail('coupon_conflict', 'a non-stackable coupon cannot be combined with another');
  }
  let remaining = subtotal;
  const applied = [];
  for (const { code, coupon } of picked) {
    const off = couponAmount(coupon, remaining);
    remaining = subMoney(remaining, off);
    applied.push({ code, amount: off });
  }
  return { applied, discount: subMoney(subtotal, remaining), remaining };
}

// ---------------------------------------------------------------------------
// Plans and proration
// ---------------------------------------------------------------------------

const PLANS = {
  starter: { name: 'Starter', interval: 'month', prices: { USD: 900, EUR: 900, GBP: 800, JPY: 1200, CHF: 900 }, seats: 1 },
  team: { name: 'Team', interval: 'month', prices: { USD: 4900, EUR: 4500, GBP: 3900, JPY: 6800, CHF: 4900 }, seats: 10 },
  business: { name: 'Business', interval: 'month', prices: { USD: 19900, EUR: 18500, GBP: 15900, JPY: 27000, CHF: 19900 }, seats: 50 },
  'team-annual': { name: 'Team (annual)', interval: 'year', prices: { USD: 49000, EUR: 45000, GBP: 39000, JPY: 68000, CHF: 49000 }, seats: 10 },
};

function planPrice(planId, currency) {
  const plan = PLANS[planId];
  if (!plan) fail('unknown_plan', `no such plan ${planId}`);
  const amount = plan.prices[currency];
  if (amount === undefined) fail('no_price', `${planId} is not sold in ${currency}`);
  return money(amount, currency);
}

function periodEnd(start, interval) {
  if (interval === 'month') return addDays(addMonths(start, 1), -1);
  if (interval === 'year') return addDays(addMonths(start, 12), -1);
  if (interval === 'week') return addDays(start, 6);
  return fail('bad_interval', `unknown interval ${interval}`);
}

function periodLengthDays(start, interval) {
  return daysBetween(start, periodEnd(start, interval)) + 1;
}

// Charge for the part of a period still ahead of `from` (inclusive).
function prorateRemaining(price, periodStart, from, interval) {
  const end = periodEnd(periodStart, interval);
  const total = periodLengthDays(periodStart, interval);
  if (compareDates(from, periodStart) < 0 || compareDates(from, end) > 0) {
    fail('outside_period', `${from} is outside ${periodStart}..${end}`);
  }
  const left = daysBetween(from, end) + 1;
  return scaleMoney(price, left, total);
}

// Mid-period plan change: credit the unused part of the old plan, charge the
// remaining part of the new one. Returns both lines and the net.
function planChange(fromPlan, toPlan, currency, periodStart, changeDate) {
  const old = PLANS[fromPlan];
  const next = PLANS[toPlan];
  if (!old || !next) fail('unknown_plan', 'unknown plan in change');
  if (old.interval !== next.interval) fail('interval_change', 'plan change across intervals is not prorated');
  const credit = prorateRemaining(planPrice(fromPlan, currency), periodStart, changeDate, old.interval);
  const charge = prorateRemaining(planPrice(toPlan, currency), periodStart, changeDate, next.interval);
  return {
    credit: negateMoney(credit),
    charge,
    net: subMoney(charge, credit),
    direction: charge.amount >= credit.amount ? 'upgrade' : 'downgrade',
  };
}

// Seat changes inside a period: extra seats are charged pro rata at the
// per-seat price of the plan (price / included seats), rounded half-even.
function seatChange(planId, currency, periodStart, changeDate, extraSeats) {
  const plan = PLANS[planId];
  if (!plan) fail('unknown_plan', `no such plan ${planId}`);
  if (!Number.isInteger(extraSeats) || extraSeats === 0) fail('bad_seats', 'extraSeats must be a non-zero integer');
  const perSeat = scaleMoney(planPrice(planId, currency), 1, plan.seats);
  const full = { amount: perSeat.amount * Math.abs(extraSeats), currency };
  const part = prorateRemaining(full, periodStart, changeDate, plan.interval);
  return extraSeats > 0 ? part : negateMoney(part);
}

function trialEnd(start, trialDays) {
  return addDays(start, trialDays - 1);
}

function nextPeriodStart(start, interval) {
  return addDays(periodEnd(start, interval), 1);
}

// ---------------------------------------------------------------------------
// Invoices
// ---------------------------------------------------------------------------

let invoiceSeq = 1000;

function nextInvoiceNumber(prefix) {
  invoiceSeq += 1;
  return `${prefix || 'INV'}-${String(invoiceSeq).padStart(6, '0')}`;
}

function resetInvoiceSequence(to) {
  invoiceSeq = typeof to === 'number' ? to : 1000;
}

const PAYMENT_TERMS = { 'due-on-receipt': 0, net7: 7, net14: 14, net30: 30, net45: 45, net60: 60 };

function dueDateFor(issueDate, terms) {
  const days = PAYMENT_TERMS[terms];
  if (days === undefined) fail('bad_terms', `unknown payment terms ${terms}`);
  return addDays(issueDate, days);
}

function createInvoice({ customer, seller, currency, issueDate, terms, prefix, notes }) {
  if (!customer || !customer.id) fail('no_customer', 'an invoice needs a customer with an id');
  currencyInfo(currency);
  parseDate(issueDate);
  const zero = { amount: 0, currency };
  return {
    id: `in_${customer.id}_${issueDate.replace(/-/g, '')}_${invoiceSeq + 1}`,
    number: nextInvoiceNumber(prefix),
    customer,
    seller: seller || null,
    currency,
    issueDate,
    dueDate: dueDateFor(issueDate, terms || 'net30'),
    terms: terms || 'net30',
    status: 'draft',
    lines: [],
    coupons: [],
    subtotal: zero,
    discount: zero,
    tax: zero,
    total: zero,
    taxBreakdown: [],
    reverseCharge: false,
    payments: [],
    credits: [],
    lateFees: [],
    notes: notes || '',
  };
}

function lineAmount(unitPrice, quantity) {
  if (!Number.isInteger(quantity) && quantity !== 0) {
    // fractional quantities (e.g. usage hours) are rounded once, here.
    return { amount: divRoundHalfEven(Math.round(quantity * 1000) * unitPrice.amount, 1000), currency: unitPrice.currency };
  }
  return { amount: unitPrice.amount * quantity, currency: unitPrice.currency };
}

function addLineItem(invoice, item) {
  if (invoice.status !== 'draft') fail('not_draft', `invoice ${invoice.number} is ${invoice.status}`);
  if (!item.description) fail('no_description', 'a line item needs a description');
  const unit = money(item.unitAmount, invoice.currency);
  const qty = item.quantity === undefined ? 1 : item.quantity;
  if (qty < 0) fail('negative_quantity', 'quantity cannot be negative; use a credit');
  const line = {
    description: item.description,
    unit,
    quantity: qty,
    amount: lineAmount(unit, qty),
    taxKind: item.taxKind || 'standard',
    periodStart: item.periodStart || null,
    periodEnd: item.periodEnd || null,
  };
  return { ...invoice, lines: [...invoice.lines, line] };
}

function addPlanLine(invoice, planId, periodStart) {
  const plan = PLANS[planId];
  if (!plan) fail('unknown_plan', `no such plan ${planId}`);
  return addLineItem(invoice, {
    description: `${plan.name} plan`,
    unitAmount: planPrice(planId, invoice.currency).amount,
    quantity: 1,
    taxKind: 'digital',
    periodStart,
    periodEnd: periodEnd(periodStart, plan.interval),
  });
}

function addCoupon(invoice, code) {
  if (invoice.status !== 'draft') fail('not_draft', `invoice ${invoice.number} is ${invoice.status}`);
  if (invoice.coupons.includes(code)) fail('coupon_duplicate', `${code} is already on the invoice`);
  return { ...invoice, coupons: [...invoice.coupons, code] };
}

// Computes subtotal, discount, tax and total from the lines. Discounts apply
// before tax. Pure: returns the invoice with the totals filled in.
function computeTotals(invoice, opts = {}) {
  const zero = { amount: 0, currency: invoice.currency };
  const subtotal = invoice.lines.reduce((acc, l) => addMoney(acc, l.amount), zero);
  const asOf = opts.asOf || invoice.issueDate;
  const disc = invoice.coupons.length
    ? applyCoupons(subtotal, invoice.coupons, asOf, opts.redemptions, opts.catalog)
    : { applied: [], discount: zero, remaining: subtotal };
  // spread the discount over the lines in proportion to their amounts, so tax
  // is computed on what each line actually costs after the discount.
  let taxable = invoice.lines.map((l) => ({ ...l, amount: l.amount }));
  if (disc.discount.amount > 0 && subtotal.amount > 0) {
    const shares = allocate(disc.discount, invoice.lines.map((l) => Math.max(l.amount.amount, 0)));
    taxable = invoice.lines.map((l, i) => ({ ...l, amount: subMoney(l.amount, shares[i]) }));
  }
  const seller = invoice.seller || { region: invoice.customer.region };
  const tax = invoice.customer.region
    ? taxForLines(taxable, seller, invoice.customer, { inclusive: opts.inclusive, currency: invoice.currency })
    : { total: zero, breakdown: [], reverseCharge: false };
  const net = disc.remaining;
  const total = opts.inclusive ? net : addMoney(net, tax.total);
  return {
    ...invoice,
    subtotal,
    discount: disc.discount,
    appliedCoupons: disc.applied,
    tax: tax.total,
    taxBreakdown: tax.breakdown,
    reverseCharge: tax.reverseCharge,
    total,
  };
}

function finalizeInvoice(invoice, opts) {
  if (invoice.status !== 'draft') fail('not_draft', `invoice ${invoice.number} is ${invoice.status}`);
  if (!invoice.lines.length) fail('empty_invoice', 'cannot finalize an invoice with no lines');
  const done = computeTotals(invoice, opts);
  if (done.total.amount < 0) fail('negative_total', 'invoice total cannot be negative');
  return { ...done, status: done.total.amount === 0 ? 'paid' : 'open' };
}

function voidInvoice(invoice, reason) {
  if (invoice.status === 'paid') fail('already_paid', `invoice ${invoice.number} is paid`);
  if (invoice.payments.length) fail('has_payments', 'refund the payments before voiding');
  return { ...invoice, status: 'void', voidReason: reason || '' };
}

function sumList(list, currency) {
  return list.reduce((acc, e) => addMoney(acc, e.amount), { amount: 0, currency });
}

function lateFeesTotal(invoice) {
  return sumList(invoice.lateFees, invoice.currency);
}

function paidTotal(invoice) {
  return sumList(invoice.payments, invoice.currency);
}

function creditedTotal(invoice) {
  return sumList(invoice.credits, invoice.currency);
}

// What the customer still owes: total plus assessed late fees, less payments
// and credit notes. Never negative: an overpayment is held as a credit.
function balanceDue(invoice) {
  const owed = addMoney(invoice.total, lateFeesTotal(invoice));
  const settled = addMoney(paidTotal(invoice), creditedTotal(invoice));
  const left = subMoney(owed, settled);
  return left.amount < 0 ? { amount: 0, currency: invoice.currency } : left;
}

function overpayment(invoice) {
  const owed = addMoney(invoice.total, lateFeesTotal(invoice));
  const settled = addMoney(paidTotal(invoice), creditedTotal(invoice));
  const extra = subMoney(settled, owed);
  return extra.amount > 0 ? extra : { amount: 0, currency: invoice.currency };
}

// ---------------------------------------------------------------------------
// Late fees
// ---------------------------------------------------------------------------

// graceDays: calendar days after the due date during which nothing is owed.
// flat + percentBp of the balance is charged once the grace period has
// passed, and again every repeatEveryDays; the sum is capped at capBp of the
// invoice total. Balances under minBalance are never charged.
const DEFAULT_LATE_POLICY = {
  graceDays: 5,
  flat: 500,
  percentBp: 150,
  repeatEveryDays: 30,
  capBp: 1000,
  minBalance: 100,
};

function daysPastDue(invoice, asOf) {
  return Math.max(0, daysBetween(invoice.dueDate, asOf));
}

function latePolicy(overrides) {
  const p = { ...DEFAULT_LATE_POLICY, ...(overrides || {}) };
  if (p.graceDays < 0 || p.repeatEveryDays < 1) fail('bad_policy', 'graceDays >= 0 and repeatEveryDays >= 1 are required');
  return p;
}

function lateFeeFor(invoice, asOf, policy) {
  const p = latePolicy(policy);
  const zero = { amount: 0, currency: invoice.currency };
  if (invoice.status !== 'open') return zero;
  const balance = balanceDue(invoice);
  if (balance.amount < p.minBalance) return zero;
  const late = daysPastDue(invoice, asOf);
  if (late < p.graceDays) return zero;
  const periods = 1 + Math.floor((late - p.graceDays) / p.repeatEveryDays);
  const perPeriod = addMoney({ amount: p.flat, currency: invoice.currency }, percentOf(balance, p.percentBp));
  const cap = percentOf(invoice.total, p.capBp);
  const raw = { amount: perPeriod.amount * periods, currency: invoice.currency };
  return minMoney(raw, cap);
}

// Records the fee as of `asOf`. Idempotent: running it twice on the same day,
// or on a later day inside the same period, adds nothing new.
function assessLateFee(invoice, asOf, policy) {
  const fee = lateFeeFor({ ...invoice, lateFees: [] }, asOf, policy);
  const already = lateFeesTotal(invoice);
  const due = subMoney(fee, already);
  if (due.amount <= 0) return invoice;
  return { ...invoice, lateFees: [...invoice.lateFees, { asOf, amount: due, daysLate: daysPastDue(invoice, asOf) }] };
}

function waiveLateFees(invoice, reason) {
  if (!invoice.lateFees.length) return invoice;
  const waived = lateFeesTotal(invoice);
  return {
    ...invoice,
    lateFees: [],
    credits: [...invoice.credits, { asOf: null, amount: { amount: 0, currency: invoice.currency }, reason: reason || 'late fees waived', waived }],
  };
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------

const PAYMENT_METHODS = new Set(['card', 'bank-transfer', 'direct-debit', 'cash', 'check']);

function recordPayment(invoice, { amount, method, paidOn, reference }) {
  if (invoice.status === 'void' || invoice.status === 'draft') fail('not_payable', `invoice ${invoice.number} is ${invoice.status}`);
  if (!PAYMENT_METHODS.has(method)) fail('bad_method', `unknown payment method ${method}`);
  const m = money(amount, invoice.currency);
  if (m.amount <= 0) fail('bad_payment', 'a payment must be positive');
  parseDate(paidOn);
  const next = { ...invoice, payments: [...invoice.payments, { amount: m, method, paidOn, reference: reference || null }] };
  return { ...next, status: balanceDue(next).amount === 0 ? 'paid' : 'open' };
}

function refundPayment(invoice, index, amount) {
  const p = invoice.payments[index];
  if (!p) fail('no_payment', `no payment at index ${index}`);
  const already = (p.refunded && p.refunded.amount) || 0;
  const refund = amount === undefined ? p.amount.amount - already : amount;
  if (refund <= 0 || refund + already > p.amount.amount) fail('bad_refund', 'refund exceeds what was paid');
  const payments = invoice.payments.map((q, i) => (i === index ? { ...q, refunded: { amount: already + refund, currency: q.amount.currency }, amount: { amount: q.amount.amount - refund, currency: q.amount.currency } } : q));
  const next = { ...invoice, payments };
  return { ...next, status: balanceDue(next).amount > 0 ? 'open' : next.status };
}

function issueCreditNote(invoice, amount, reason, asOf) {
  const m = money(amount, invoice.currency);
  if (m.amount <= 0) fail('bad_credit', 'a credit note must be positive');
  const next = { ...invoice, credits: [...invoice.credits, { asOf, amount: m, reason }] };
  return { ...next, status: balanceDue(next).amount === 0 ? 'paid' : 'open' };
}

// One payment covering several invoices of the same customer and currency:
// oldest due date first, each invoice paid down fully before the next.
function allocatePayment(invoices, amount, method, paidOn, reference) {
  if (!invoices.length) fail('no_invoices', 'nothing to allocate to');
  const currency = invoices[0].currency;
  let left = money(amount, currency);
  const order = invoices
    .map((inv, i) => ({ inv, i }))
    .filter(({ inv }) => inv.status === 'open')
    .sort((a, b) => compareDates(a.inv.dueDate, b.inv.dueDate) || a.i - b.i);
  const out = invoices.slice();
  for (const { inv, i } of order) {
    if (left.amount === 0) break;
    if (inv.currency !== currency) fail('currency_mismatch', 'invoices must share a currency');
    const due = balanceDue(inv);
    const pay = minMoney(due, left);
    if (pay.amount === 0) continue;
    out[i] = recordPayment(inv, { amount: pay.amount, method, paidOn, reference });
    left = subMoney(left, pay);
  }
  return { invoices: out, unallocated: left };
}

// ---------------------------------------------------------------------------
// Dunning
// ---------------------------------------------------------------------------

const DUNNING_STEPS = [
  { afterDays: 1, action: 'reminder', template: 'friendly-reminder' },
  { afterDays: 7, action: 'reminder', template: 'second-notice' },
  { afterDays: 14, action: 'late-fee', template: 'late-fee-notice' },
  { afterDays: 30, action: 'suspend', template: 'suspension-warning' },
  { afterDays: 60, action: 'collections', template: 'final-demand' },
];

function dunningStatus(invoice, asOf, steps) {
  const schedule = steps || DUNNING_STEPS;
  if (invoice.status !== 'open') return { due: [], next: null, daysLate: 0 };
  const late = daysPastDue(invoice, asOf);
  const due = schedule.filter((s) => late >= s.afterDays);
  const next = schedule.find((s) => late < s.afterDays) || null;
  return { due, next, daysLate: late };
}

// Steps that should be sent today and have not been sent yet. `sent` is a
// list of { invoiceId, template } records kept by the caller.
function dunningToSend(invoices, asOf, sent) {
  const done = new Set((sent || []).map((s) => `${s.invoiceId}:${s.template}`));
  const out = [];
  for (const inv of invoices) {
    const st = dunningStatus(inv, asOf);
    const latest = st.due.length ? st.due[st.due.length - 1] : null;
    if (latest && !done.has(`${inv.id}:${latest.template}`)) {
      out.push({ invoiceId: inv.id, customerId: inv.customer.id, step: latest, daysLate: st.daysLate });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Reporting: aging, statements, exports
// ---------------------------------------------------------------------------

const AGING_BUCKETS = [
  { key: 'current', from: -Infinity, to: 0 },
  { key: '1-30', from: 1, to: 30 },
  { key: '31-60', from: 31, to: 60 },
  { key: '61-90', from: 61, to: 90 },
  { key: '90+', from: 91, to: Infinity },
];

function agingReport(invoices, asOf, currency) {
  const buckets = Object.fromEntries(AGING_BUCKETS.map((b) => [b.key, { amount: 0, currency, count: 0 }]));
  for (const inv of invoices) {
    if (inv.status !== 'open' || inv.currency !== currency) continue;
    const days = daysBetween(inv.dueDate, asOf);
    const bucket = AGING_BUCKETS.find((b) => days >= b.from && days <= b.to);
    const bal = balanceDue(inv);
    buckets[bucket.key].amount += bal.amount;
    buckets[bucket.key].count += 1;
  }
  const total = Object.values(buckets).reduce((a, b) => a + b.amount, 0);
  return { asOf, currency, buckets, total: { amount: total, currency } };
}

function customerStatement(invoices, customerId, from, to) {
  const mine = invoices.filter((i) => i.customer.id === customerId && i.status !== 'draft' && i.status !== 'void');
  if (!mine.length) return { customerId, entries: [], closing: null };
  const currency = mine[0].currency;
  const entries = [];
  for (const inv of mine) {
    if (compareDates(inv.issueDate, from) >= 0 && compareDates(inv.issueDate, to) <= 0) {
      entries.push({ date: inv.issueDate, kind: 'invoice', ref: inv.number, debit: inv.total.amount, credit: 0 });
    }
    for (const f of inv.lateFees) {
      if (compareDates(f.asOf, from) >= 0 && compareDates(f.asOf, to) <= 0) {
        entries.push({ date: f.asOf, kind: 'late-fee', ref: inv.number, debit: f.amount.amount, credit: 0 });
      }
    }
    for (const p of inv.payments) {
      if (compareDates(p.paidOn, from) >= 0 && compareDates(p.paidOn, to) <= 0) {
        entries.push({ date: p.paidOn, kind: 'payment', ref: p.reference || inv.number, debit: 0, credit: p.amount.amount });
      }
    }
    for (const c of inv.credits) {
      if (c.asOf && compareDates(c.asOf, from) >= 0 && compareDates(c.asOf, to) <= 0) {
        entries.push({ date: c.asOf, kind: 'credit-note', ref: inv.number, debit: 0, credit: c.amount.amount });
      }
    }
  }
  entries.sort((a, b) => compareDates(a.date, b.date) || a.kind.localeCompare(b.kind));
  let running = 0;
  for (const e of entries) {
    running += e.debit - e.credit;
    e.balance = running;
  }
  return { customerId, currency, from, to, entries, closing: { amount: running, currency } };
}

function csvCell(value) {
  const s = value === null || value === undefined ? '' : String(value);
  // quote when needed; neutralise spreadsheet formulas in text cells
  const safe = /^[=+\-@]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function invoicesToCsv(invoices) {
  const header = ['number', 'customer', 'issued', 'due', 'status', 'currency', 'subtotal', 'discount', 'tax', 'total', 'balance'];
  const rows = invoices.map((inv) => [
    inv.number,
    inv.customer.id,
    inv.issueDate,
    inv.dueDate,
    inv.status,
    inv.currency,
    formatMoney(inv.subtotal, { plain: true }),
    formatMoney(inv.discount, { plain: true }),
    formatMoney(inv.tax, { plain: true }),
    formatMoney(inv.total, { plain: true }),
    formatMoney(balanceDue(inv), { plain: true }),
  ]);
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

function renderInvoiceText(invoice) {
  const out = [];
  out.push(`Invoice ${invoice.number}`);
  out.push(`Issued ${invoice.issueDate}   Due ${invoice.dueDate} (${invoice.terms})`);
  out.push(`Bill to: ${invoice.customer.name || invoice.customer.id}`);
  out.push('');
  for (const l of invoice.lines) {
    const qty = l.quantity === 1 ? '' : ` x ${l.quantity}`;
    out.push(`  ${l.description}${qty}  ${formatMoney(l.amount)}`);
  }
  out.push('');
  out.push(`  Subtotal  ${formatMoney(invoice.subtotal)}`);
  if (invoice.discount.amount > 0) out.push(`  Discount  ${formatMoney(negateMoney(invoice.discount), { parentheses: true })}`);
  for (const b of invoice.taxBreakdown) {
    if (b.tax.amount !== 0) out.push(`  ${TAX_TABLE[b.region].label} (${(b.rateBp / 100).toFixed(2)}%)  ${formatMoney(b.tax)}`);
  }
  if (invoice.reverseCharge) out.push('  VAT reverse charge: customer accounts for the tax');
  out.push(`  Total     ${formatMoney(invoice.total)}`);
  for (const f of invoice.lateFees) out.push(`  Late fee (${f.asOf})  ${formatMoney(f.amount)}`);
  for (const p of invoice.payments) out.push(`  Paid ${p.paidOn} by ${p.method}  ${formatMoney(negateMoney(p.amount), { parentheses: true })}`);
  out.push(`  Balance due  ${formatMoney(balanceDue(invoice))}`);
  return out.join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function validateCustomer(customer) {
  const problems = [];
  if (!customer || typeof customer !== 'object') return ['customer is missing'];
  if (!customer.id) problems.push('id is required');
  if (!customer.region || !TAX_TABLE[customer.region]) problems.push(`region ${customer.region} is not supported`);
  if (customer.business && !customer.vatId && EU_REGIONS.has(customer.region)) {
    problems.push('business customers in the EU need a VAT id');
  }
  if (customer.vatId && !validVatId(customer.vatId, customer.region)) problems.push('VAT id does not look right for the region');
  if (customer.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email)) problems.push('email is not valid');
  return problems;
}

function validateInvoice(invoice) {
  const problems = [];
  if (!invoice.lines.length) problems.push('no lines');
  const sum = invoice.lines.reduce((a, l) => a + l.amount.amount, 0);
  if (invoice.status !== 'draft' && sum !== invoice.subtotal.amount) problems.push('subtotal does not match the lines');
  if (invoice.status !== 'draft') {
    const expected = invoice.subtotal.amount - invoice.discount.amount + invoice.tax.amount;
    if (expected !== invoice.total.amount && !invoice.inclusive) problems.push('total does not match subtotal - discount + tax');
  }
  if (compareDates(invoice.dueDate, invoice.issueDate) < 0) problems.push('due date is before the issue date');
  for (const p of invoice.payments) if (p.amount.amount <= 0) problems.push('a payment is not positive');
  return problems;
}

module.exports = {
  BillingError,
  CURRENCIES,
  TAX_TABLE,
  COUPONS,
  PLANS,
  PAYMENT_TERMS,
  DEFAULT_LATE_POLICY,
  DUNNING_STEPS,
  AGING_BUCKETS,
  money,
  addMoney,
  subMoney,
  negateMoney,
  sumMoney,
  minMoney,
  maxMoney,
  isZero,
  percentOf,
  scaleMoney,
  allocate,
  parseMoney,
  formatMoney,
  divRoundHalfEven,
  divRoundHalfUp,
  parseDate,
  formatDate,
  addDays,
  addMonths,
  daysBetween,
  startOfMonth,
  endOfMonth,
  compareDates,
  nextBusinessDay,
  taxRateFor,
  taxOnLine,
  taxForLines,
  isReverseCharge,
  validVatId,
  validateCoupon,
  couponAmount,
  applyCoupons,
  planPrice,
  periodEnd,
  prorateRemaining,
  planChange,
  seatChange,
  trialEnd,
  nextPeriodStart,
  createInvoice,
  addLineItem,
  addPlanLine,
  addCoupon,
  computeTotals,
  finalizeInvoice,
  voidInvoice,
  resetInvoiceSequence,
  balanceDue,
  overpayment,
  daysPastDue,
  lateFeeFor,
  assessLateFee,
  waiveLateFees,
  recordPayment,
  refundPayment,
  issueCreditNote,
  allocatePayment,
  dunningStatus,
  dunningToSend,
  agingReport,
  customerStatement,
  invoicesToCsv,
  renderInvoiceText,
  validateCustomer,
  validateInvoice,
};
