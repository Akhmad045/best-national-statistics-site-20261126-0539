// Router and controls for the Meridia statistics site.
// Hash routes (#/, #/population, ...). The year selector, chart toggle, region
// filter, release search, table sorting and CSV downloads all work without any
// network: CSV is generated in the browser from the site's own dataset.

import { ROUTES } from "./views.js";
import {
  YEARS, population, economy, prices, labour, trade, education, health, fmt, fmtMoney, pct,
} from "./data.js";

const state = { year: 2025, chart: "line", region: "All regions", query: "" };
const viewEl = document.getElementById("view");
const navEl = document.getElementById("nav");

function route() {
  const hash = location.hash.replace(/^#\/?/, "").split("?")[0];
  return ROUTES[hash] ? hash : "";
}

function render() {
  const key = route();
  const entry = ROUTES[key];
  viewEl.innerHTML = entry.view(state);
  document.title = `${entry.title} — Meridia Statistics Office`;
  for (const link of navEl.querySelectorAll("a")) {
    const href = link.getAttribute("href").replace(/^#\/?/, "");
    link.setAttribute("aria-current", href === key ? "page" : "false");
  }
  window.scrollTo(0, 0);
}

// ---- CSV downloads (generated from the site's own data, no network) --------

const CSV_BUILDERS = {
  "home-kpis": () =>
    "indicator,year,value\n" +
    YEARS.map((y, i) =>
      `population_millions,${y},${population.total[i]}\n` +
      `gdp_M_bn,${y},${economy.gdpNominal[i]}\n` +
      `cpi_inflation_pct,${y},${prices.cpi[i]}\n` +
      `unemployment_pct,${y},${labour.unemployment[i]}`).join(""),
  population: () =>
    "year,population_millions,growth_pct,median_age,births_per_1000\n" +
    YEARS.map((y, i) => `${y},${population.total[i]},${population.growthPct[i]},${population.medianAge[i]},${population.birthsPer1000[i]}`).join("\n"),
  economy: () =>
    "year,gdp_M_bn,real_growth_pct,gdp_per_capita_M,govt_debt_pct_gdp\n" +
    YEARS.map((y, i) => `${y},${economy.gdpNominal[i]},${economy.gdpGrowth[i]},${economy.gdpPerCapita[i]},${economy.govDebtPctGdp[i]}`).join("\n"),
  prices: () =>
    "year,cpi_pct,core_cpi_pct,cpi_index_2015_100\n" +
    YEARS.map((y, i) => `${y},${prices.cpi[i]},${prices.coreCpi[i]},${prices.cpiIndex[i]}`).join("\n"),
  labour: () =>
    "year,unemployment_pct,youth_unemployment_pct,participation_pct,median_pay_M_per_month\n" +
    YEARS.map((y, i) => `${y},${labour.unemployment[i]},${labour.youthUnemployment[i]},${labour.participation[i]},${labour.medianWageMonthly[i]}`).join("\n"),
  trade: () =>
    "year,exports_M_bn,imports_M_bn,balance_M_bn\n" +
    YEARS.map((y, i) => `${y},${trade.exports[i]},${trade.imports[i]},${(trade.exports[i] - trade.imports[i]).toFixed(1)}`).join("\n"),
  education: () =>
    "indicator,value,unit\n" +
    `literacy_pct,${education.literacyPct},percent\n` +
    `primary_enrolment_pct,${education.primaryEnrolment},percent\n` +
    `secondary_enrolment_pct,${education.secondaryEnrolment},percent\n` +
    `tertiary_attainment_pct,${education.tertiaryAttainment},percent\n` +
    `life_expectancy_years,${health.lifeExpectancy},years\n` +
    `infant_mortality_per_1000,${health.infantMortality},per_1000\n` +
    `doctors_per_1000,${health.doctorsPer1000},per_1000\n` +
    `health_spending_pct_gdp,${health.healthSpendPctGdp},percent\n`,
};

function downloadCsv(name) {
  const build = CSV_BUILDERS[name];
  if (!build) return;
  const blob = new Blob([build()], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `meridia-${name}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---- Table sorting ----------------------------------------------------------

function sortTable(table, colIndex) {
  const tbody = table.tBodies[0];
  const rows = [...tbody.rows];
  const numeric = colIndex > 0;
  const prevDir = table.dataset.sortCol === String(colIndex) ? table.dataset.sortDir : null;
  const dir = prevDir === "asc" ? "desc" : "asc";
  const key = (row) => {
    const text = row.cells[colIndex].textContent.replace(/[M$%,]/g, "").trim();
    return numeric ? parseFloat(text) || 0 : text.toLowerCase();
  };
  rows.sort((a, b) => {
    const ka = key(a), kb = key(b);
    const cmp = ka < kb ? -1 : ka > kb ? 1 : 0;
    return dir === "asc" ? cmp : -cmp;
  });
  for (const r of rows) tbody.appendChild(r);
  table.dataset.sortCol = String(colIndex);
  table.dataset.sortDir = dir;
  for (const th of table.querySelectorAll("th[data-sort]")) {
    th.setAttribute("aria-sort",
      th.dataset.sort === String(colIndex) ? (dir === "asc" ? "ascending" : "descending") : "none");
  }
}

// ---- Wiring (event delegation on #view, so re-renders keep working) ---------

viewEl.addEventListener("change", (e) => {
  if (e.target.id === "year-select") {
    state.year = Number(e.target.value);
    render();
  }
  if (e.target.id === "region-select") {
    state.region = e.target.value;
    render();
  }
});

viewEl.addEventListener("input", (e) => {
  if (e.target.id === "release-search") {
    state.query = e.target.value;
    const list = viewEl.querySelector(".releases");
    const empty = viewEl.querySelector(".empty");
    const q = state.query.trim().toLowerCase();
    // Re-render only the list area by re-rendering the page, keeping focus.
    render();
    const input = document.getElementById("release-search");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    void list; void empty; void q;
  }
});

viewEl.addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-chart]");
  if (toggle) {
    state.chart = toggle.dataset.chart;
    render();
    return;
  }
  const csv = e.target.closest("[data-csv]");
  if (csv) {
    downloadCsv(csv.dataset.csv);
    return;
  }
  const th = e.target.closest("th[data-sort]");
  if (th) {
    sortTable(th.closest("table"), Number(th.dataset.sort));
  }
});

viewEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("th[data-sort]")) {
    sortTable(e.target.closest("table"), Number(e.target.dataset.sort));
  }
});

// Mobile nav toggle.
document.getElementById("nav-toggle").addEventListener("click", () => {
  const open = navEl.classList.toggle("open");
  document.getElementById("nav-toggle").setAttribute("aria-expanded", String(open));
});
navEl.addEventListener("click", (e) => {
  if (e.target.tagName === "A") navEl.classList.remove("open");
});

window.addEventListener("hashchange", render);
render();
