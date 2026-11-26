# Meridia Statistics Office — a national statistics site

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Akhmad045/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Akhmad045/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

A [make.fun](https://make.fun/bounty/best-national-statistics-site-20261126-0539) bounty entry: a complete national statistics site for the fictional Republic of Meridia, built as plain static files that run in a browser with no network request, on a desktop and on a phone.

## The site

The Meridia Statistics Office (MSO) publishes the country's official numbers: population, the economy, prices, jobs, trade, education and health, 2015–2025. Every figure names its source and year. The site has eight linked sections — Home, Population, Economy, Prices, Labour, Trade, Education & health, Methodology — each with headline indicators, SVG charts drawn from the site's own data, and sortable tables. Every control works: a year selector re-renders the figures, a line/bar toggle re-draws the charts, a region filter narrows the population tables, a search box filters the latest releases, and each page offers a CSV download generated in the browser.

The country, the office and every figure are the entry's own invention — an original design and dataset, not a copy of any real statistics office.

## How it is built

- `app/index.html` — the shell: header, navigation, footer.
- `app/style.css` — the design: deep teal + warm amber, serif wordmark, phone layout under 720px.
- `app/data.js` — the dataset: internally consistent 2015–2025 series plus formatting helpers.
- `app/charts.js` — pure SVG line, bar and column chart builders (no libraries, no network).
- `app/views.js` — one render function per section, with shared KPI, table and control helpers.
- `app/main.js` — hash router and all control wiring (year, chart type, region, search, sort, CSV).
- `main.ts` — the entry program (Node 22, standard library only): copies `app/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library. Deterministic — two runs write identical bytes.

## Run it

```sh
node serve.ts                 # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/app, out/screenshots, out/dossier.json
```

## Bounty

- Bounty: [Make the best national statistics site](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
- Pot: $50, top 10 paid $5 each
- Deadline: 2026-11-29T05:39:00Z (29 Nov 2026, 12:39 WIB)

Referral code: `4g7knchf`

## License

MIT — see [LICENSE](LICENSE).
