// FHSA room, deductions and balance year by year. Pure math, no DOM: unit-tested in Node.
import { clamp } from './fin.js';

// Government figures. Figures as of 2026. Verify for the current year.
export const RATES = {
  asOf: 2026,
  annualRoom: 8000, // new room each year
  carryMax: 8000, // most unused room that carries forward into one year
  lifetimeRoom: 40000, // total contributions over the life of the account
  maxYears: 15, // the account must close by the 15th year after opening
  hbpLimit: 60000, // RRSP Home Buyers' Plan withdrawal limit, combined with the FHSA
};

/**
 * Year-by-year FHSA plan from the opening year to the purchase year.
 * planned: contribution wanted each year. Each year is capped at the room available.
 * Room = annual room + carry-forward (unused room of the prior year, up to carryMax).
 * rate and return are percents. Deduction assumed used in the year of contribution.
 */
export function fhsaPlan({ openYear, purchaseYear, planned, marginalPct, returnPct }, rates = RATES) {
  const open = Math.round(Number(openYear)) || rates.asOf;
  const buy = Math.round(Number(purchaseYear)) || open;
  const want = Math.max(0, Number(planned) || 0);
  const t = clamp(Number(marginalPct) || 0, 0, 100) / 100;
  const r = clamp(Number(returnPct) || 0, -99, 100) / 100;
  const closesBy = open + rates.maxYears - 1;
  const last = Math.min(buy, closesBy);

  let unused = 0, contributed = 0, balance = 0, refund = 0;
  const rows = [];
  for (let y = open; y <= last; y++) {
    const carry = y === open ? 0 : Math.min(rates.carryMax, unused);
    const left = rates.lifetimeRoom - contributed;
    const room = Math.max(0, Math.min(rates.annualRoom + carry, left));
    const c = Math.min(want, room);
    unused = room - c;
    contributed += c;
    refund += c * t;
    balance += c * (1 + r) ** (buy - y); // grows until the purchase year
    rows.push({ year: y, room, contributed: c, unused, refund: c * t });
  }

  return {
    rows,
    contributed,
    refund,
    balance,
    closesBy,
    capped: buy > closesBy,
  };
}

/** Combined down-payment budget: FHSA balance plus the RRSP HBP amount (up to the HBP limit). */
export function hbpBudget(balance, rrspBalance, rates = RATES) {
  return balance + Math.min(rates.hbpLimit, Math.max(0, Number(rrspBalance) || 0));
}
