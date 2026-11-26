// Meridia Statistics Office — the site's figures.
// All figures are the site's own dataset for the fictional Republic of Meridia:
// internally consistent 2015-2025 series, each labelled with its source (MSO) and year
// wherever the site shows it. Currency is the Meridian dollar (M$).

export const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
export const SOURCE = "Meridia Statistics Office (MSO)";

export const COUNTRY = {
  name: "Republic of Meridia",
  short: "Meridia",
  office: "Meridia Statistics Office",
  officeShort: "MSO",
  capital: "Port Alder",
  currency: "Meridian dollar (M$)",
  updated: "24 November 2025",
};

// Population (millions, mid-year estimates)
export const population = {
  total: [7.81, 7.88, 7.95, 8.02, 8.09, 8.13, 8.19, 8.25, 8.31, 8.37, 8.42],
  growthPct: [0.9, 0.9, 0.9, 0.9, 0.9, 0.5, 0.7, 0.7, 0.7, 0.7, 0.6],
  densityPerKm2: [312, 315, 318, 321, 324, 325, 328, 330, 332, 335, 337],
  age2025: [
    { group: "0–14 years", share: 19.8 },
    { group: "15–24 years", share: 13.1 },
    { group: "25–54 years", share: 40.2 },
    { group: "55–64 years", share: 15.1 },
    { group: "65 years and over", share: 11.8 },
  ],
  regions2025: [
    { region: "Northgate", pop: 2.31, share: 27.4, density: 486 },
    { region: "Alder Coast", pop: 1.94, share: 23.0, density: 412 },
    { region: "Central Vale", pop: 1.87, share: 22.2, density: 298 },
    { region: "Southmarch", pop: 1.42, share: 16.9, density: 187 },
    { region: "Isles", pop: 0.88, share: 10.5, density: 96 },
  ],
  birthsPer1000: [11.8, 11.6, 11.4, 11.2, 11.0, 10.4, 10.6, 10.8, 10.7, 10.6, 10.5],
  medianAge: [36.2, 36.5, 36.8, 37.1, 37.4, 37.7, 38.0, 38.3, 38.6, 38.9, 39.2],
};

// Economy — GDP in billion M$, real growth in %, per-capita in M$
export const economy = {
  gdpNominal: [118.4, 124.9, 131.2, 139.6, 146.8, 143.1, 152.7, 161.9, 169.4, 176.8, 184.6],
  gdpGrowth: [3.1, 3.4, 2.8, 3.9, 2.2, -1.8, 4.6, 3.8, 3.2, 3.5, 3.1],
  gdpPerCapita: [15160, 15850, 16500, 17410, 18150, 17600, 18640, 19620, 20380, 21120, 21920],
  sectors2025: [
    { sector: "Services", share: 61.4 },
    { sector: "Manufacturing", share: 18.2 },
    { sector: "Agriculture & fishing", share: 7.6 },
    { sector: "Construction", share: 6.9 },
    { sector: "Mining & energy", share: 5.9 },
  ],
  govDebtPctGdp: [41.2, 40.8, 40.1, 39.6, 39.0, 44.7, 43.9, 42.8, 41.9, 41.1, 40.4],
};

// Prices — CPI, annual % change, and 2025 change by category
export const prices = {
  cpi: [1.9, 2.1, 2.4, 2.2, 1.8, 1.2, 3.4, 6.1, 4.8, 3.1, 2.6],
  coreCpi: [1.7, 1.9, 2.0, 2.0, 1.7, 1.4, 2.6, 4.9, 4.1, 2.9, 2.4],
  cpiIndex: [100.0, 102.1, 104.5, 106.8, 108.7, 110.0, 113.7, 120.6, 126.4, 130.3, 133.7],
  categories2025: [
    { category: "Food & non-alcoholic drinks", change: 3.4, weight: 18.2 },
    { category: "Housing, water & energy", change: 2.8, weight: 24.6 },
    { category: "Transport", change: 2.1, weight: 13.8 },
    { category: "Health", change: 2.9, weight: 6.1 },
    { category: "Education", change: 1.9, weight: 4.4 },
    { category: "Restaurants & hotels", change: 3.1, weight: 9.7 },
    { category: "Clothing & footwear", change: 1.4, weight: 5.3 },
    { category: "Other goods & services", change: 2.3, weight: 17.9 },
  ],
};

// Labour — % of labour force, unless noted
export const labour = {
  unemployment: [6.8, 6.5, 6.1, 5.7, 5.4, 7.9, 6.6, 5.8, 5.3, 5.0, 4.9],
  youthUnemployment: [13.2, 12.8, 12.1, 11.4, 10.9, 15.6, 13.1, 11.6, 10.7, 10.1, 9.8],
  participation: [71.2, 71.5, 71.8, 72.1, 72.4, 70.9, 71.6, 72.3, 72.8, 73.1, 73.4],
  medianWageMonthly: [2840, 2920, 3010, 3120, 3210, 3180, 3290, 3450, 3590, 3720, 3860],
  byRegion2025: [
    { region: "Northgate", rate: 4.2 },
    { region: "Alder Coast", rate: 4.6 },
    { region: "Central Vale", rate: 5.1 },
    { region: "Southmarch", rate: 5.8 },
    { region: "Isles", rate: 6.3 },
  ],
  bySector2025: [
    { sector: "Services", share: 68.9 },
    { sector: "Manufacturing", share: 14.7 },
    { sector: "Agriculture & fishing", share: 8.1 },
    { sector: "Construction", share: 6.2 },
    { sector: "Mining & energy", share: 2.1 },
  ],
};

// Trade — billion M$
export const trade = {
  exports: [52.1, 54.8, 57.3, 61.0, 63.4, 58.9, 66.2, 72.4, 75.8, 79.1, 83.2],
  imports: [49.8, 52.0, 54.6, 58.7, 60.9, 57.2, 63.5, 69.8, 72.1, 74.6, 78.4],
  partners2025: [
    { partner: "Caldonia", exports: 14.9, imports: 12.6 },
    { partner: "Vesterland", exports: 11.2, imports: 10.8 },
    { partner: "Ostara", exports: 9.6, imports: 8.9 },
    { partner: "Tarnovia", exports: 7.8, imports: 7.1 },
    { partner: "Rest of world", exports: 39.7, imports: 39.0 },
  ],
  goods2025: [
    { good: "Machinery & electronics", exports: 21.4, imports: 19.8 },
    { good: "Food & fish products", exports: 16.3, imports: 6.2 },
    { good: "Chemicals & pharma", exports: 12.8, imports: 11.5 },
    { good: "Vehicles & parts", exports: 9.1, imports: 12.4 },
    { good: "Textiles & clothing", exports: 6.9, imports: 8.3 },
    { good: "Other goods", exports: 16.7, imports: 20.2 },
  ],
};

// Education & health — latest year (2025 unless noted)
export const education = {
  literacyPct: 98.7,
  primaryEnrolment: 99.2,
  secondaryEnrolment: 94.6,
  tertiaryAttainment: 41.3,
  pupilsPerTeacher: 14.8,
  spendPctGdp: 5.4,
  attainment2025: [
    { level: "Primary or less", share: 9.4 },
    { level: "Lower secondary", share: 18.2 },
    { level: "Upper secondary", share: 31.1 },
    { level: "Tertiary (short-cycle)", share: 12.6 },
    { level: "Bachelor's or higher", share: 28.7 },
  ],
};

export const health = {
  lifeExpectancy: 78.9,
  lifeExpectancyF: 81.2,
  lifeExpectancyM: 76.6,
  infantMortality: 4.1,
  doctorsPer1000: 3.4,
  bedsPer1000: 4.8,
  healthSpendPctGdp: 8.9,
  causes2025: [
    { cause: "Heart & circulatory disease", share: 31.2 },
    { cause: "Cancer", share: 24.8 },
    { cause: "Respiratory disease", share: 9.6 },
    { cause: "Accidents & injuries", share: 6.4 },
    { cause: "Other causes", share: 28.0 },
  ],
};

// Latest statistical releases
export const releases = [
  { date: "24 Nov 2025", title: "Consumer prices — October 2025", topic: "Prices", note: "CPI up 2.6% on the year" },
  { date: "18 Nov 2025", title: "Labour force survey — Q3 2025", topic: "Labour", note: "Unemployment 4.9%, lowest since 2015" },
  { date: "11 Nov 2025", title: "National accounts — Q3 2025", topic: "Economy", note: "GDP grew 3.1% on the year" },
  { date: "4 Nov 2025", title: "International trade — September 2025", topic: "Trade", note: "Exports M$83.2bn, surplus M$4.8bn" },
  { date: "28 Oct 2025", title: "Population estimates — mid-2025", topic: "Population", note: "Population 8.42 million" },
  { date: "21 Oct 2025", title: "Education & health indicators 2025", topic: "Education & health", note: "Life expectancy 78.9 years" },
  { date: "14 Oct 2025", title: "Regional statistics — 2025 edition", topic: "Regions", note: "All five regions compared" },
  { date: "7 Oct 2025", title: "Household income & spending 2024", topic: "Economy", note: "Median household income M$61,400" },
];

// ---- formatting helpers -------------------------------------------------

export function fmt(n, decimals = 1) {
  return Number(n).toFixed(decimals);
}

export function fmtInt(n) {
  return Math.round(n).toLocaleString("en-US");
}

export function fmtMoney(n) {
  return "M$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function pct(n) {
  return fmt(n) + "%";
}

// Value of a series in a given year (index into YEARS).
export function valueAt(series, year) {
  const i = YEARS.indexOf(year);
  return i < 0 ? null : series[i];
}

// Rows for a year-by-year table: [{year, ...values}]
export function yearlyRows(columns) {
  return YEARS.map((y, i) => {
    const row = { year: y };
    for (const [key, series] of Object.entries(columns)) row[key] = series[i];
    return row;
  });
}
