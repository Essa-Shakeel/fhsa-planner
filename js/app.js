// UI wiring for FHSA Planner.
import { $, money, kpis, table, readForm, onInput, ready } from './ui.js';
import { barChart } from './chart.js';
import { fhsaPlan, hbpBudget } from './calc.js';

function render() {
  const f = readForm($('#inputs'));
  const p = fhsaPlan(f);
  const budget = hbpBudget(p.balance, f.rrspBalance);

  kpis($('#kpis'), [
    { label: 'Contributed by purchase', value: money(p.contributed, 0) },
    { label: 'Tax refund from deductions', value: money(p.refund, 0), tone: 'good' },
    { label: 'FHSA balance at purchase', value: money(p.balance, 0), tone: 'main' },
    { label: 'Down payment with the HBP', value: money(budget, 0) },
  ]);

  $('#verdict').textContent = !p.rows.length
    ? 'The purchase year is before the account opens.'
    : p.capped
      ? `The plan runs past ${p.closesBy}, when the FHSA must close. Buy by then or move the money to an RRSP.`
      : `Contributing ${money(f.planned, 0)} a year leaves you with ${money(p.balance, 0)} in the FHSA at purchase.`;

  table($('#table'), ['Year', 'Room', 'Contributed', 'Unused', 'Tax refund'],
    p.rows.map((x) => [String(x.year), money(x.room), money(x.contributed), money(x.unused), money(x.refund)]),
    { num: [1, 2, 3, 4], tall: true });

  if (p.rows.length) {
    barChart($('#chart'), {
      labels: p.rows.map((x) => String(x.year)),
      series: [
        { name: 'Room available', data: p.rows.map((x) => x.room) },
        { name: 'Contributed', data: p.rows.map((x) => x.contributed) },
      ],
      y: (v) => money(v, 0),
    });
  }
}

onInput($('#inputs'), render);
render();
ready();
