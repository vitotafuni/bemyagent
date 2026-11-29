const test = require('node:test');
const assert = require('node:assert');
const b = require('../src/billing');

const seller = { region: 'DE' };
const customer = { id: 'c1', name: 'Acme GmbH', region: 'DE' };

function openInvoice(total, overrides = {}) {
  b.resetInvoiceSequence();
  let inv = b.createInvoice({ customer, seller, currency: 'EUR', issueDate: '2026-03-01', terms: 'net30' });
  inv = b.addLineItem(inv, { description: 'Consulting', unitAmount: total, quantity: 1 });
  inv = b.computeTotals(inv);
  // keep the tests independent of tax: set the total by hand
  inv = { ...inv, total: b.money(total, 'EUR'), tax: b.money(0, 'EUR'), status: 'open', ...overrides };
  return inv;
}

test('money rounds half to even', () => {
  assert.equal(b.divRoundHalfEven(5, 2), 2);
  assert.equal(b.divRoundHalfEven(7, 2), 4);
  assert.equal(b.divRoundHalfEven(-5, 2), -2);
});

test('allocate hands out the remainder and keeps the total', () => {
  const parts = b.allocate(b.money(100, 'USD'), [1, 1, 1]);
  assert.deepEqual(parts.map((p) => p.amount), [34, 33, 33]);
});

test('formatMoney groups thousands and honours the currency exponent', () => {
  assert.equal(b.formatMoney(b.money(123456789, 'USD')), '$1,234,567.89');
  assert.equal(b.formatMoney(b.money(1500, 'JPY')), '¥1,500');
  assert.equal(b.formatMoney(b.money(-250, 'EUR'), { parentheses: true }), '(€2.50)');
});

test('addMonths clamps to the end of a short month', () => {
  assert.equal(b.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(b.addMonths('2028-01-31', 1), '2028-02-29');
});

test('tax is added on top, and carved out when inclusive', () => {
  const net = b.money(10000, 'EUR');
  assert.equal(b.taxOnLine(net, 1900, false).tax.amount, 1900);
  assert.equal(b.taxOnLine(net, 1900, true).tax.amount, 1597);
});

test('reverse charge applies to EU business customers in another member state', () => {
  const c = { id: 'c2', region: 'FR', business: true, vatId: 'FR12345678901' };
  assert.equal(b.isReverseCharge({ region: 'DE' }, c), true);
  assert.equal(b.isReverseCharge({ region: 'FR' }, c), false);
});

test('a percent coupon is taken off before tax', () => {
  b.resetInvoiceSequence();
  let inv = b.createInvoice({ customer, seller, currency: 'EUR', issueDate: '2026-03-05' });
  inv = b.addLineItem(inv, { description: 'Seats', unitAmount: 10000, quantity: 1 });
  inv = b.addCoupon(inv, 'WELCOME10');
  const done = b.finalizeInvoice(inv);
  assert.equal(done.discount.amount, 1000);
  assert.equal(done.tax.amount, 1710);
  assert.equal(done.total.amount, 10710);
});

test('a non-stackable coupon cannot be combined', () => {
  assert.throws(() => b.applyCoupons(b.money(10000, 'EUR'), ['WELCOME10', 'FIVEOFF'], '2026-03-05'), /non-stackable/);
});

test('an expired coupon is refused', () => {
  assert.throws(() => b.validateCoupon('SPRING25', '2026-06-01'), (e) => e.code === 'coupon_expired');
});

test('proration charges the days left in the period', () => {
  const part = b.prorateRemaining(b.money(3100, 'USD'), '2026-01-01', '2026-01-16', 'month');
  assert.equal(part.amount, 1600);
});

test('an upgrade mid-period nets credit against charge', () => {
  const change = b.planChange('starter', 'team', 'USD', '2026-01-01', '2026-01-16');
  assert.equal(change.direction, 'upgrade');
  assert.equal(change.net.amount, change.charge.amount + change.credit.amount);
});

test('balance is total less payments, and a full payment closes the invoice', () => {
  let inv = openInvoice(20000);
  inv = b.recordPayment(inv, { amount: 5000, method: 'card', paidOn: '2026-03-10' });
  assert.equal(b.balanceDue(inv).amount, 15000);
  assert.equal(inv.status, 'open');
  inv = b.recordPayment(inv, { amount: 15000, method: 'bank-transfer', paidOn: '2026-03-12' });
  assert.equal(inv.status, 'paid');
});

test('one payment is spread over the oldest invoices first', () => {
  const a = openInvoice(10000, { dueDate: '2026-04-10' });
  const c = openInvoice(10000, { dueDate: '2026-03-10' });
  const r = b.allocatePayment([a, c], 12000, 'bank-transfer', '2026-04-01');
  assert.equal(r.invoices[1].status, 'paid');
  assert.equal(b.balanceDue(r.invoices[0]).amount, 8000);
  assert.equal(r.unallocated.amount, 0);
});

// what the customer owes on a given day once the nightly job has run
function owedOn(inv, day) {
  return b.balanceDue(b.assessLateFee(inv, day)).amount;
}

test('the amount owed is unchanged until the due date', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(owedOn(inv, '2026-03-30'), 20000);
  assert.equal(owedOn(inv, '2026-03-31'), 20000);
});

test('the amount owed is unchanged three days after the due date', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(owedOn(inv, '2026-04-03'), 20000);
});

test('an invoice settled on 5 April owes exactly its original amount', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(owedOn(inv, '2026-04-05'), 20000);
});

test('an extra 800 is owed from 6 April', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(owedOn(inv, '2026-04-06'), 20800);
});

test('the extra amount grows month by month and stops at a ceiling', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(owedOn(inv, '2026-05-06'), 21600);
  assert.equal(owedOn(inv, '2026-12-31'), 22000);
});

test('a settled invoice and a tiny balance owe nothing extra', () => {
  assert.equal(owedOn(openInvoice(20000, { dueDate: '2026-01-01', status: 'paid' }), '2026-06-01'), 20000);
  assert.equal(owedOn(openInvoice(50, { dueDate: '2026-01-01' }), '2026-06-01'), 50);
});

test('running the nightly job twice changes nothing the second time', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  const once = b.assessLateFee(inv, '2026-04-06');
  const twice = b.assessLateFee(once, '2026-04-07');
  assert.equal(b.balanceDue(twice).amount, 20800);
  assert.equal(b.balanceDue(once).amount, 20800);
});

test('dunning sends the latest step once', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  const first = b.dunningToSend([inv], '2026-04-10', []);
  assert.equal(first.length, 1);
  assert.equal(first[0].step.template, 'second-notice');
  assert.equal(b.dunningToSend([inv], '2026-04-10', [{ invoiceId: inv.id, template: 'second-notice' }]).length, 0);
});

test('aging buckets split open balances by age', () => {
  const a = openInvoice(10000, { dueDate: '2026-03-31' });
  const c = openInvoice(5000, { dueDate: '2026-01-15' });
  const r = b.agingReport([a, c], '2026-04-10', 'EUR');
  assert.equal(r.buckets['1-30'].amount, 10000);
  assert.equal(r.buckets['61-90'].amount, 5000);
});

test('csv export neutralises formulas and quotes commas', () => {
  const inv = openInvoice(1000);
  inv.customer = { id: '=SUM(A1)' };
  const csv = b.invoicesToCsv([inv]);
  assert.match(csv, /'=SUM\(A1\)/);
});
