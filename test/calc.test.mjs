import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fhsaPlan, hbpBudget } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Spec: open 2023, contribute 0 in 2023. Room 2024 = 8000 new + 8000 carried (unused 2023) = 16000.
test('open 2023, nothing paid in 2023: room in 2024 is 16000 (spec value)', () => {
  const r = fhsaPlan({ openYear: 2023, purchaseYear: 2030, planned: 0, marginalPct: 43, returnPct: 5 });
  assert.equal(r.rows[0].room, 8000);
  assert.equal(r.rows[1].room, 16000);
});

// Carry-forward is capped at 8000, so the room stays at 16000 each year once unused room builds up.
test('paying 4000 a year leaves 8000 unused in 2024 and 16000 room in 2025', () => {
  const r = fhsaPlan({ openYear: 2023, purchaseYear: 2030, planned: 4000, marginalPct: 43, returnPct: 0 });
  assert.equal(r.rows[1].unused, 8000);
  assert.equal(r.rows[2].room, 16000);
});

// Lifetime cap: 8000 a year for 2023-2027 is 40000. From 2028 nothing is left.
test('paying the full 8000 a year stops at the 40000 lifetime cap', () => {
  const r = fhsaPlan({ openYear: 2023, purchaseYear: 2035, planned: 8000, marginalPct: 0, returnPct: 0 });
  near(r.contributed, 40000);
  assert.equal(r.rows[5].contributed, 0);
});

// 4000 a year for 2023-2030 (8 years) = 32000 contributed. Refund at 43% = 13760.
// Balance at 2030 with 5%: 4000 x (1.05^8 - 1) / 0.05 = 4000 x 9.5491089 = 38196.44.
test('default plan: 32000 contributed, 13760 refund, 38196.44 balance at 2030', () => {
  const r = fhsaPlan({ openYear: 2023, purchaseYear: 2030, planned: 4000, marginalPct: 43, returnPct: 5 });
  near(r.contributed, 32000);
  near(r.refund, 13760);
  near(r.balance, 38196.44);
  assert.equal(r.rows.length, 8);
});

test('a purchase after the 15th year is flagged and stops at 15 rows', () => {
  const r = fhsaPlan({ openYear: 2023, purchaseYear: 2045, planned: 4000, marginalPct: 43, returnPct: 0 });
  assert.equal(r.closesBy, 2037);
  assert.equal(r.capped, true);
  assert.equal(r.rows.length, 15);
});

// Balance 32000 with 0% return. RRSP HBP is capped at 60000: 32000 + 60000 = 92000.
// With only 24600 in the RRSP: 32000 + 24600 = 56600.
test('HBP budget adds the RRSP amount up to 60000', () => {
  assert.equal(hbpBudget(32000, 90000), 92000);
  assert.equal(hbpBudget(32000, 24600), 56600);
});

test('zero or junk inputs give zero totals with no NaN', () => {
  const r = fhsaPlan({ openYear: 2026, purchaseYear: 2026, planned: 'abc', marginalPct: 0, returnPct: 0 });
  assert.equal(r.contributed, 0);
  assert.equal(r.balance, 0);
  assert.equal(r.refund, 0);
});
