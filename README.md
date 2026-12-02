# FHSA Planner

Plan First Home Savings Account contributions, carry-forward and the tax refund, year by year.

**Live demo: [essa-shakeel.github.io/fhsa-planner/](https://essa-shakeel.github.io/fhsa-planner/)**

[![FHSA Planner screenshot](assets/preview.png)](https://essa-shakeel.github.io/fhsa-planner/)

[![tests](https://github.com/Essa-Shakeel/fhsa-planner/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/fhsa-planner/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #59 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Canadian Tax & Accounts.

## Features

- Works out FHSA room each year, with the 8,000 annual limit and carry-forward of unused room
- Caps contributions at the 40,000 lifetime limit and the 15-year account life
- Shows the tax refund from deductions at your marginal rate
- Projects the FHSA balance at your purchase year
- Adds the RRSP Home Buyers' Plan, up to 60,000, to the down-payment budget

## How it works

Room in a year is `min(8,000 + carry-forward, lifetime room left)`, where carry-forward is last year's unused room up to 8,000. Refund is `contributions x marginal rate`. Balance at purchase is `sum of contribution x (1 + r)^(purchase year - year)`. The down-payment budget is `FHSA balance + min(60,000, RRSP balance)`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/fhsa-planner.git
cd fhsa-planner
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
