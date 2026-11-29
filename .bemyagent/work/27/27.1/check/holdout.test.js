const test = require('node:test');
const assert = require('node:assert');
const b = require('../src/billing');

function openInvoice(total, overrides = {}) {
  b.resetInvoiceSequence();
  let inv = b.createInvoice({ customer: { id: 'c1', name: 'Acme GmbH', region: 'DE' }, seller: { region: 'DE' }, currency: 'EUR', issueDate: '2026-03-01', terms: 'net30' });
  inv = b.addLineItem(inv, { description: 'Consulting', unitAmount: total, quantity: 1 });
  inv = b.computeTotals(inv);
  return { ...inv, total: b.money(total, 'EUR'), tax: b.money(0, 'EUR'), status: 'open', ...overrides };
}

// the extra amount as the customer sees it: through the nightly job and the balance, wherever the rule is applied
function extraOn(inv, day, policy) {
  return b.balanceDue(b.assessLateFee(inv, day, policy)).amount - inv.total.amount;
}

test('the default policy still allows five days', () => {
  assert.equal(b.DEFAULT_LATE_POLICY.graceDays, 5);
  assert.equal(b.daysPastDue(openInvoice(20000, { dueDate: '2026-03-31' }), '2026-04-05'), 5);
});

test('a custom period also ends on its last day', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(extraOn(inv, '2026-04-03', { graceDays: 3 }), 0);
  assert.equal(extraOn(inv, '2026-04-04', { graceDays: 3 }), 800);
});

test('another invoice and date, default policy', () => {
  const inv = openInvoice(10000, { dueDate: '2026-06-10' });
  assert.equal(extraOn(inv, '2026-06-15'), 0);
  assert.equal(extraOn(inv, '2026-06-16'), 650);
});

test('a zero-day period charges from the first day after the due date', () => {
  const inv = openInvoice(20000, { dueDate: '2026-03-31' });
  assert.equal(extraOn(inv, '2026-03-31', { graceDays: 0 }), 0);
  assert.equal(extraOn(inv, '2026-04-01', { graceDays: 0 }), 800);
});
