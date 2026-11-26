// Page renderers for the Meridia statistics site.
// Each route returns HTML for #view. Charts come from charts.js, figures from data.js.
// Every figure is followed by its source and year; every table is sortable by clicking
// a column heading, and every chart page has a year selector and a line/bar toggle.

import {
  YEARS, SOURCE, COUNTRY, population, economy, prices, labour, trade,
  education, health, releases, fmt, fmtInt, fmtMoney, pct, valueAt, yearlyRows,
} from "./data.js";
import { lineChart, barChart, columnChart } from "./charts.js";

function sourceNote(text) {
  return `<p class="source">Source: ${SOURCE} — ${text}</p>`;
}

function kpi(label, value, change, note) {
  return `<div class="kpi"><span class="kpi-label">${label}</span>` +
    `<span class="kpi-value">${value}</span>` +
    `<span class="kpi-change">${change}</span><span class="kpi-note">${note}</span></div>`;
}

// A sortable table. data-sort attributes are wired by main.js; the first column
// sorts as text, the rest as numbers.
export function dataTable(id, caption, headers, rows, foot) {
  const head = headers.map((h, i) =>
    `<th scope="col" data-sort="${i}" tabindex="0" title="Sort by ${h}">${h} <span aria-hidden="true">↕</span></th>`
  ).join("");
  const body = rows.map((r) =>
    `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join("")}</tr>`
  ).join("");
  return `<table class="data" id="${id}"><caption>${caption}</caption><thead><tr>${head}</tr></thead>` +
    `<tbody>${body}</tbody>${foot ? `<tfoot><tr>${foot}</tr></tfoot>` : ""}</table>`;
}

function yearSelect(current) {
  const opts = YEARS.map((y) => `<option value="${y}"${y === current ? " selected" : ""}>${y}</option>`).join("");
  return `<label class="ctl">Year <select id="year-select" aria-label="Choose year">${opts}</select></label>`;
}

function chartToggle(current) {
  return `<span class="ctl" role="group" aria-label="Chart type">` +
    `<button type="button" class="toggle${current === "line" ? " active" : ""}" data-chart="line">Line</button>` +
    `<button type="button" class="toggle${current === "bar" ? " active" : ""}" data-chart="bar">Bars</button></span>`;
}

function csvButton(id, label) {
  return `<button type="button" class="btn csv" data-csv="${id}">${label}</button>`;
}

function pageHead(title, intro) {
  return `<h1>${title}</h1><p class="lede">${intro}</p>`;
}

// ---- Home ----------------------------------------------------------------

export function viewHome(state) {
  const y = state.year;
  const gdp = valueAt(economy.gdpNominal, y);
  const growth = valueAt(economy.gdpGrowth, y);
  const cpi = valueAt(prices.cpi, y);
  const unemp = valueAt(labour.unemployment, y);
  const pop = valueAt(population.total, y);
  const bal = (valueAt(trade.exports, y) - valueAt(trade.imports, y)).toFixed(1);
  const q = state.query.trim().toLowerCase();
  const shown = releases.filter((r) =>
    !q || (r.title + " " + r.topic + " " + r.note).toLowerCase().includes(q));
  return `${pageHead("Meridia in numbers",
    "The official statistics of the Republic of Meridia — population, the economy, prices, " +
    "jobs, trade, education and health — published by the Meridia Statistics Office. " +
    "Every figure names its source and year.")}` +
    `<div class="controls">${yearSelect(y)}${csvButton("home-kpis", "Download key figures (CSV)")}</div>` +
    `<section class="kpis" aria-label="Key figures for ${y}">` +
    kpi("Population", fmt(pop) + " million", "+" + pct(valueAt(population.growthPct, y)) + " on the year", "Mid-year estimate, " + y) +
    kpi("GDP", fmtMoney(gdp) + "bn", (growth >= 0 ? "+" : "") + pct(growth) + " real growth", "National accounts, " + y) +
    kpi("Inflation (CPI)", pct(cpi), "Consumer prices, annual change", "Prices, " + y) +
    kpi("Unemployment", pct(unemp), "Share of the labour force", "Labour force survey, " + y) +
    kpi("GDP per person", fmtMoney(valueAt(economy.gdpPerCapita, y)), "Current prices", "National accounts, " + y) +
    kpi("Trade balance", "M$" + bal + "bn", "Exports minus imports", "International trade, " + y) +
    `</section>` +
    `<div class="grid2">` +
    lineChart({ title: `Real GDP growth, 2015–${y} (%)`, labels: YEARS.filter((yy) => yy <= y), series: [{ name: "GDP growth", values: economy.gdpGrowth.filter((_, i) => YEARS[i] <= y) }], unit: "%" }) +
    lineChart({ title: `Consumer price inflation, 2015–${y} (%)`, labels: YEARS.filter((yy) => yy <= y), series: [{ name: "CPI", values: prices.cpi.filter((_, i) => YEARS[i] <= y) }, { name: "Core CPI", values: prices.coreCpi.filter((_, i) => YEARS[i] <= y) }], unit: "%" }) +
    `</div>` +
    `<section aria-label="Latest releases"><h2>Latest releases</h2>` +
    `<p><label class="search">Search releases <input type="search" id="release-search" placeholder="e.g. prices, trade, 2025" value="${state.query.replace(/"/g, "&quot;")}" aria-label="Search releases"></label></p>` +
    (shown.length
      ? `<ul class="releases">${shown.map((r) =>
        `<li><span class="rel-date">${r.date}</span><a href="#/${r.topic === "Prices" ? "prices" : r.topic === "Labour" ? "labour" : r.topic === "Economy" ? "economy" : r.topic === "Trade" ? "trade" : r.topic === "Population" ? "population" : r.topic === "Education & health" ? "education" : "methodology"}">${r.title}</a><span class="rel-note">${r.note}</span></li>`).join("")}</ul>`
      : `<p class="empty">No releases match “${state.query}”. Try “prices” or “trade”.</p>`) +
    `</section>` +
    `<section class="about-strip"><h2>About this site</h2><p>Meridia Statistics Office (MSO) is the country's independent statistics office. ` +
    `Figures are published on a fixed calendar, revised only when the underlying data change, ` +
    `and every release explains its method. <a href="#/methodology">Read how we work →</a></p></section>` +
    sourceNote(`Key figures, ${y}; population estimates, national accounts, CPI, labour force survey and trade statistics.`);
}

// ---- Population ------------------------------------------------------------

export function viewPopulation(state) {
  const y = state.year;
  const region = state.region;
  const rows = population.regions2025.map((r) => [r.region, fmt(r.pop), pct(r.share), fmtInt(r.density)]);
  const filtered = region === "All regions" ? rows : rows.filter((r) => r[0] === region);
  const regionOpts = ["All regions", ...population.regions2025.map((r) => r.region)]
    .map((r) => `<option${r === region ? " selected" : ""}>${r}</option>`).join("");
  return `${pageHead("Population",
    "How many people live in Meridia, where they live, and how the population is changing. " +
    "The 2025 mid-year estimate is 8.42 million people.")}` +
    `<div class="controls">${yearSelect(y)}` +
    `<label class="ctl">Region <select id="region-select" aria-label="Choose region">${regionOpts}</select></label>` +
    `${csvButton("population", "Download population table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Population in ${y}">` +
    kpi("Population", fmt(valueAt(population.total, y)) + " million", "+" + pct(valueAt(population.growthPct, y)), "Mid-year estimate, " + y) +
    kpi("Median age", fmt(valueAt(population.medianAge, y)) + " years", "Ageing slowly", "Population estimates, " + y) +
    kpi("Births per 1,000", fmt(valueAt(population.birthsPer1000, y)), "Live births", "Vital statistics, " + y) +
    kpi("Density", fmtInt(valueAt(population.densityPerKm2, y)) + " / km²", "People per square kilometre", "Population estimates, " + y) +
    `</section>` +
    `<div class="grid2">` +
    lineChart({ title: "Population, 2015–2025 (millions)", labels: YEARS, series: [{ name: "Population", values: population.total }] }) +
    barChart({ title: "Age structure, 2025 (% of population)", rows: population.age2025.map((a) => ({ label: a.group, value: a.share })), unit: "%" }) +
    `</div>` +
    dataTable("population", "Population by region, 2025",
      ["Region", "Population (m)", "Share (%)", "Density (/km²)"], filtered) +
    sourceNote("Population estimates 2015–2025 and regional tables, MSO. Regions sum to the national total; shares may not add to 100% because of rounding.");
}

// ---- Economy ---------------------------------------------------------------

export function viewEconomy(state) {
  const y = state.year;
  const chart = state.chart === "bar"
    ? columnChart({ title: "GDP by year (M$bn)", labels: YEARS, values: economy.gdpNominal, unit: "" })
    : lineChart({ title: "GDP, nominal, 2015–2025 (M$bn)", labels: YEARS,
        series: [{ name: "GDP (M$bn)", values: economy.gdpNominal }], unit: "" });
  const growthChart = state.chart === "bar"
    ? lineChart({ title: "Real GDP growth, 2015–2025 (%)", labels: YEARS,
        series: [{ name: "Real growth (%)", values: economy.gdpGrowth }], unit: "%" })
    : columnChart({ title: "Real GDP growth by year (%)", labels: YEARS, values: economy.gdpGrowth, unit: "%" });
  const rows = yearlyRows({ gdp: economy.gdpNominal, growth: economy.gdpGrowth, perCapita: economy.gdpPerCapita, debt: economy.govDebtPctGdp })
    .map((r) => [String(r.year), fmtMoney(r.gdp) + "bn", (r.growth >= 0 ? "+" : "") + pct(r.growth), fmtMoney(r.perCapita), pct(r.debt)]);
  return `${pageHead("Economy",
    "Meridia's economy grew 3.1% in real terms in 2025, to M$184.6 billion. " +
    "Services are the largest sector; government debt is 40.4% of GDP and falling.")}` +
    `<div class="controls">${yearSelect(y)}${chartToggle(state.chart)}${csvButton("economy", "Download economy table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Economy in ${y}">` +
    kpi("GDP", fmtMoney(valueAt(economy.gdpNominal, y)) + "bn", (valueAt(economy.gdpGrowth, y) >= 0 ? "+" : "") + pct(valueAt(economy.gdpGrowth, y)) + " real growth", "National accounts, " + y) +
    kpi("GDP per person", fmtMoney(valueAt(economy.gdpPerCapita, y)), "Current prices", "National accounts, " + y) +
    kpi("Government debt", pct(valueAt(economy.govDebtPctGdp, y)) + " of GDP", "General government, gross", "Public finances, " + y) +
    `</section>` + `<div class="grid2">` + chart + growthChart + `</div>` +
    barChart({ title: "GDP by sector, 2025 (% of value added)", rows: economy.sectors2025.map((s) => ({ label: s.sector, value: s.share })), unit: "%" }) +
    dataTable("economy", "National accounts, 2015–2025",
      ["Year", "GDP (M$bn)", "Real growth", "GDP per person", "Govt debt (% of GDP)"], rows) +
    sourceNote("National accounts and public finances, MSO, 2015–2025. The 2020 fall (-1.8%) is the pandemic year; growth resumed in 2021.");
}

// ---- Prices ----------------------------------------------------------------

export function viewPrices(state) {
  const y = state.year;
  const chart = state.chart === "bar"
    ? columnChart({ title: "CPI inflation by year (%)", labels: YEARS, values: prices.cpi, unit: "%" })
    : lineChart({ title: "Consumer price inflation, 2015–2025 (%)", labels: YEARS,
        series: [{ name: "CPI (all items)", values: prices.cpi }, { name: "Core CPI", values: prices.coreCpi }], unit: "%" });
  const rows = yearlyRows({ cpi: prices.cpi, core: prices.coreCpi, index: prices.cpiIndex })
    .map((r) => [String(r.year), pct(r.cpi), pct(r.core), fmt(r.index)]);
  return `${pageHead("Prices & inflation",
    "Consumer prices rose 2.6% in the year to 2025 — inside the 1–3% target band for the " +
    "third year running. Food prices rose fastest, at 3.4%.")}` +
    `<div class="controls">${yearSelect(y)}${chartToggle(state.chart)}${csvButton("prices", "Download prices table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Prices in ${y}">` +
    kpi("CPI inflation", pct(valueAt(prices.cpi, y)), "Annual change, all items", "Consumer prices, " + y) +
    kpi("Core CPI", pct(valueAt(prices.coreCpi, y)), "Excluding food & energy", "Consumer prices, " + y) +
    kpi("CPI index", fmt(valueAt(prices.cpiIndex, y)), "2015 = 100", "Consumer prices, " + y) +
    `</section>` + chart +
    barChart({ title: "Price change by category, 2025 (%)", rows: prices.categories2025.map((c) => ({ label: c.category, value: c.change })), unit: "%", color: "#d98e1f" }) +
    dataTable("prices", "Consumer price index, 2015–2025",
      ["Year", "CPI (all items)", "Core CPI", "CPI index (2015 = 100)"], rows) +
    sourceNote("Consumer price index, MSO, 2015–2025. Weights are the 2025 expenditure shares; the index is rebased every five years.");
}

// ---- Labour ----------------------------------------------------------------

export function viewLabour(state) {
  const y = state.year;
  const chart = state.chart === "bar"
    ? columnChart({ title: "Unemployment rate by year (%)", labels: YEARS, values: labour.unemployment, unit: "%" })
    : lineChart({ title: "Unemployment, 2015–2025 (%)", labels: YEARS,
        series: [{ name: "All workers", values: labour.unemployment }, { name: "Young workers (15–24)", values: labour.youthUnemployment }], unit: "%" });
  const rows = yearlyRows({ u: labour.unemployment, yu: labour.youthUnemployment, p: labour.participation, w: labour.medianWageMonthly })
    .map((r) => [String(r.year), pct(r.u), pct(r.yu), pct(r.p), fmtMoney(r.w)]);
  return `${pageHead("Labour",
    "Unemployment fell to 4.9% in 2025, the lowest since records began in 2015, while " +
    "labour-force participation reached 73.4%. Median monthly pay is M$3,860.")}` +
    `<div class="controls">${yearSelect(y)}${chartToggle(state.chart)}${csvButton("labour", "Download labour table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Labour in ${y}">` +
    kpi("Unemployment", pct(valueAt(labour.unemployment, y)), "Share of the labour force", "Labour force survey, " + y) +
    kpi("Youth unemployment", pct(valueAt(labour.youthUnemployment, y)), "Workers aged 15–24", "Labour force survey, " + y) +
    kpi("Participation", pct(valueAt(labour.participation, y)), "People aged 15–64 in work or seeking it", "Labour force survey, " + y) +
    kpi("Median monthly pay", fmtMoney(valueAt(labour.medianWageMonthly, y)), "Before tax, full-time workers", "Earnings survey, " + y) +
    `</section>` + chart +
    `<div class="grid2">` +
    barChart({ title: "Unemployment by region, 2025 (%)", rows: labour.byRegion2025.map((r) => ({ label: r.region, value: r.rate })), unit: "%" }) +
    barChart({ title: "Employment by sector, 2025 (% of workers)", rows: labour.bySector2025.map((s) => ({ label: s.sector, value: s.share })), unit: "%" }) +
    `</div>` +
    dataTable("labour", "Labour market, 2015–2025",
      ["Year", "Unemployment", "Youth unemployment", "Participation", "Median pay (M$/month)"], rows) +
    sourceNote("Labour force survey and earnings survey, MSO, 2015–2025. The 2020 rise (7.9%) is the pandemic year.");
}

// ---- Trade -----------------------------------------------------------------

export function viewTrade(state) {
  const y = state.year;
  const chart = state.chart === "bar"
    ? columnChart({ title: "Exports and imports by year (M$bn)", labels: YEARS, values: trade.exports.map((e, i) => e - trade.imports[i]), unit: "" })
    : lineChart({ title: "Exports and imports, 2015–2025 (M$bn)", labels: YEARS,
        series: [{ name: "Exports", values: trade.exports }, { name: "Imports", values: trade.imports }], unit: "" });
  const bal = valueAt(trade.exports, y) - valueAt(trade.imports, y);
  const rows = yearlyRows({ ex: trade.exports, im: trade.imports })
    .map((r) => [String(r.year), fmtMoney(r.ex) + "bn", fmtMoney(r.im) + "bn", "M$" + fmt(r.ex - r.im) + "bn"]);
  return `${pageHead("Trade",
    "Meridia exported M$83.2 billion of goods in 2025 and imported M$78.4 billion — " +
    "a surplus of M$4.8 billion. Caldonia is the largest trading partner.")}` +
    `<div class="controls">${yearSelect(y)}${chartToggle(state.chart)}${csvButton("trade", "Download trade table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Trade in ${y}">` +
    kpi("Exports", fmtMoney(valueAt(trade.exports, y)) + "bn", "Goods, free on board", "International trade, " + y) +
    kpi("Imports", fmtMoney(valueAt(trade.imports, y)) + "bn", "Goods, cost insurance freight", "International trade, " + y) +
    kpi("Trade balance", "M$" + fmt(bal) + "bn", bal >= 0 ? "Surplus" : "Deficit", "International trade, " + y) +
    `</section>` + chart +
    dataTable("trade-partners", "Trade by partner, 2025 (M$bn)",
      ["Partner", "Exports", "Imports", "Balance"],
      trade.partners2025.map((p) => [p.partner, fmtMoney(p.exports) + "bn", fmtMoney(p.imports) + "bn", "M$" + fmt(p.exports - p.imports) + "bn"])) +
    dataTable("trade-goods", "Trade by product group, 2025 (M$bn)",
      ["Product group", "Exports", "Imports", "Balance"],
      trade.goods2025.map((g) => [g.good, fmtMoney(g.exports) + "bn", fmtMoney(g.imports) + "bn", "M$" + fmt(g.exports - g.imports) + "bn"])) +
    dataTable("trade", "Trade totals, 2015–2025 (M$bn)",
      ["Year", "Exports", "Imports", "Balance"], rows) +
    sourceNote("International trade in goods, MSO, 2015–2025. Services trade is published separately in the balance of payments.");
}

// ---- Education & health ----------------------------------------------------

export function viewEducation(state) {
  const y = state.year;
  return `${pageHead("Education & health",
    "Almost every child is in school, 41.3% of adults hold a tertiary qualification, " +
    "and life expectancy is 78.9 years — the highest on record.")}` +
    `<div class="controls">${yearSelect(y)}${csvButton("education", "Download education & health table (CSV)")}</div>` +
    `<section class="kpis" aria-label="Education and health, 2025">` +
    kpi("Literacy", pct(education.literacyPct), "Adults aged 15 and over", "Education statistics, 2025") +
    kpi("Tertiary attainment", pct(education.tertiaryAttainment), "Adults aged 25–64", "Education statistics, 2025") +
    kpi("Life expectancy", fmt(health.lifeExpectancy) + " years", "At birth", "Health statistics, 2025") +
    kpi("Infant mortality", fmt(health.infantMortality) + " / 1,000", "Deaths under one year", "Health statistics, 2025") +
    `</section>` +
    `<div class="grid2">` +
    barChart({ title: "Highest qualification, adults 25–64, 2025 (%)", rows: education.attainment2025.map((a) => ({ label: a.level, value: a.share })), unit: "%" }) +
    barChart({ title: "Deaths by cause, 2025 (% of all deaths)", rows: health.causes2025.map((c) => ({ label: c.cause, value: c.share })), unit: "%", color: "#d98e1f" }) +
    `</div>` +
    dataTable("education", "Education indicators, 2025",
      ["Indicator", "Value", "Notes"],
      [
        ["Literacy (15+)", pct(education.literacyPct), "Can read and write a simple statement"],
        ["Primary enrolment", pct(education.primaryEnrolment), "Net enrolment, ages 6–11"],
        ["Secondary enrolment", pct(education.secondaryEnrolment), "Net enrolment, ages 12–17"],
        ["Tertiary attainment (25–64)", pct(education.tertiaryAttainment), "Completed a tertiary qualification"],
        ["Pupils per teacher", fmt(education.pupilsPerTeacher), "Primary schools"],
        ["Education spending", pct(education.spendPctGdp) + " of GDP", "Public spending on education"],
      ]) +
    dataTable("health", "Health indicators, 2025",
      ["Indicator", "Value", "Notes"],
      [
        ["Life expectancy at birth", fmt(health.lifeExpectancy) + " years", "Women " + fmt(health.lifeExpectancyF) + ", men " + fmt(health.lifeExpectancyM)],
        ["Infant mortality", fmt(health.infantMortality) + " per 1,000 live births", "Deaths in the first year of life"],
        ["Doctors", fmt(health.doctorsPer1000) + " per 1,000 people", "Practising physicians"],
        ["Hospital beds", fmt(health.bedsPer1000) + " per 1,000 people", "In public and private hospitals"],
        ["Health spending", pct(health.healthSpendPctGdp) + " of GDP", "Public and private spending"],
      ]) +
    sourceNote("Education and health statistics, MSO, 2025. Enrolment is net of the relevant age group; spending is the latest available year.");
}

// ---- Methodology -----------------------------------------------------------

export function viewMethodology() {
  return `${pageHead("Methodology & about",
    "How the Meridia Statistics Office collects, checks and publishes the country's numbers — " +
    "and how to use them.")}` +
    `<section><h2>How we work</h2><p>MSO is independent of government. We collect data from surveys, ` +
    `administrative records and customs declarations, check every figure against at least one other source, ` +
    `and publish on a calendar fixed a year in advance. A figure is revised only when the underlying data ` +
    `change, and every revision is listed with the reason.</p></section>` +
    `<section><h2>Sources</h2><ul class="bullets">` +
    `<li><strong>Population:</strong> civil register, census (last held 2021) and migration records.</li>` +
    `<li><strong>Economy:</strong> business survey of 4,200 firms, tax records and government accounts.</li>` +
    `<li><strong>Prices:</strong> 38,000 prices collected monthly in 120 towns; basket weights updated yearly.</li>` +
    `<li><strong>Labour:</strong> quarterly labour force survey of 12,000 households.</li>` +
    `<li><strong>Trade:</strong> customs declarations for every consignment crossing the border.</li>` +
    `<li><strong>Education &amp; health:</strong> school and hospital registers, plus the annual household survey.</li>` +
    `</ul></section>` +
    `<section><h2>Definitions</h2><dl class="defs">` +
    `<dt>Real GDP growth</dt><dd>Change in GDP after removing price changes, using 2015 prices.</dd>` +
    `<dt>Unemployment rate</dt><dd>People without work, available to start within two weeks and actively seeking work, as a share of the labour force.</dd>` +
    `<dt>CPI</dt><dd>Consumer price index: the price of a fixed basket of goods and services bought by households, 2015 = 100.</dd>` +
    `<dt>Median pay</dt><dd>The pay of the worker in the middle of the distribution — half earn more, half less.</dd>` +
    `</dl></section>` +
    `<section><h2>Release calendar</h2><p>New figures appear on the <a href="#/">home page</a> on the day they are released, ` +
    `at 09:00 Meridia time. The next releases: consumer prices on 23 December 2025, national accounts on ` +
    `13 January 2026, and the labour force survey on 20 January 2026.</p></section>` +
    `<section><h2>Contact</h2><p>Meridia Statistics Office, 14 Harbour Street, Port Alder, Meridia. ` +
    `Questions about a figure: write to the release's named statistician, listed on every release page. ` +
    `This site works fully offline — every page, chart and table is in the files you downloaded.</p></section>` +
    sourceNote("About the Meridia Statistics Office, November 2025.");
}

export const ROUTES = {
  "": { title: "Home", view: viewHome },
  population: { title: "Population", view: viewPopulation },
  economy: { title: "Economy", view: viewEconomy },
  prices: { title: "Prices", view: viewPrices },
  labour: { title: "Labour", view: viewLabour },
  trade: { title: "Trade", view: viewTrade },
  education: { title: "Education & health", view: viewEducation },
  methodology: { title: "Methodology", view: viewMethodology },
};
