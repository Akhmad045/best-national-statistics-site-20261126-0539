// Pure SVG chart builders for the Meridia statistics site.
// No libraries, no network: each function takes labels + values and returns an
// inline <svg> string with axes, gridlines and readable value labels.

const TEAL = "#0b4f4a";
const AMBER = "#d98e1f";
const SLATE = "#5b6b70";
const GRID = "#dde5e6";
const LIGHT = "#eef4f4";

function niceMax(values) {
  const max = Math.max(...values.map(Math.abs));
  if (max <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  return Math.ceil(max / pow) * pow;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

// Line chart: labels (years), one or two series. width/height are the SVG viewBox.
export function lineChart({ title, labels, series, unit = "", height = 260 }) {
  const W = 640, H = height, padL = 52, padR = 16, padT = 14, padB = 34;
  const all = series.flatMap((s) => s.values);
  const max = niceMax(all);
  const min = Math.min(0, ...all);
  const x = (i) => padL + (i * (W - padL - padR)) / (labels.length - 1);
  const y = (v) => padT + ((max - v) / (max - min)) * (H - padT - padB);
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const v = min + (max - min) * f;
    return `<line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="${GRID}"/>` +
      `<text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${SLATE}">${Math.round(v)}${unit}</text>`;
  }).join("");
  const xLabels = labels.map((l, i) =>
    `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${SLATE}">${esc(l)}</text>`
  ).join("");
  const paths = series.map((s, si) => {
    const color = si === 0 ? TEAL : AMBER;
    const pts = s.values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const dots = s.values.map((v, i) =>
      `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="${color}"><title>${esc(labels[i])}: ${v}${unit}</title></circle>`
    ).join("");
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>${dots}`;
  }).join("");
  const legend = series.length > 1
    ? series.map((s, si) =>
      `<span class="legend-item"><i style="background:${si === 0 ? TEAL : AMBER}"></i>${esc(s.name)}</span>`
    ).join("")
    : "";
  return `<figure class="chart"><figcaption>${esc(title)}</figcaption>` +
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}" preserveAspectRatio="xMidYMid meet">` +
    `${gridLines}${xLabels}${paths}</svg>` +
    (legend ? `<div class="legend">${legend}</div>` : "") + `</figure>`;
}

// Horizontal bar chart for categories: [{label, value}]
export function barChart({ title, rows, unit = "", height = 260, color = TEAL }) {
  const W = 640, rowH = 30, padL = 190, padR = 64, padT = 10;
  const H = Math.max(height, padT + rows.length * rowH + 8);
  const max = niceMax(rows.map((r) => r.value));
  const bars = rows.map((r, i) => {
    const y = padT + i * rowH;
    const w = Math.max(2, (r.value / max) * (W - padL - padR));
    return `<text x="${padL - 10}" y="${y + 19}" text-anchor="end" font-size="12" fill="#22333a">${esc(r.label)}</text>` +
      `<rect x="${padL}" y="${y + 5}" width="${w.toFixed(1)}" height="18" rx="3" fill="${color}">` +
      `<title>${esc(r.label)}: ${r.value}${unit}</title></rect>` +
      `<text x="${padL + w + 8}" y="${y + 19}" font-size="12" fill="${SLATE}">${r.value}${unit}</text>`;
  }).join("");
  return `<figure class="chart"><figcaption>${esc(title)}</figcaption>` +
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}" preserveAspectRatio="xMidYMid meet">${bars}</svg></figure>`;
}

// Small vertical bar chart for a yearly series (used for GDP growth etc.)
export function columnChart({ title, labels, values, unit = "", height = 240 }) {
  const W = 640, H = height, padL = 52, padR = 16, padT = 14, padB = 34;
  const max = niceMax(values);
  const min = Math.min(0, ...values);
  const slot = (W - padL - padR) / labels.length;
  const bw = Math.min(34, slot * 0.62);
  const y = (v) => padT + ((max - v) / (max - min)) * (H - padT - padB);
  const zeroY = y(0);
  const gridLines = [0, 0.5, 1].map((f) => {
    const v = min + (max - min) * f;
    return `<line x1="${padL}" y1="${y(v)}" x2="${W - padR}" y2="${y(v)}" stroke="${GRID}"/>` +
      `<text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${SLATE}">${Math.round(v)}${unit}</text>`;
  }).join("");
  const cols = values.map((v, i) => {
    const x = padL + i * slot + (slot - bw) / 2;
    const top = Math.min(y(v), zeroY);
    const h = Math.max(1.5, Math.abs(y(v) - zeroY));
    const fill = v < 0 ? "#b3402e" : TEAL;
    return `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${fill}">` +
      `<title>${esc(labels[i])}: ${v}${unit}</title></rect>` +
      `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${SLATE}">${esc(String(labels[i]).slice(2))}</text>`;
  }).join("");
  return `<figure class="chart"><figcaption>${esc(title)}</figcaption>` +
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}" preserveAspectRatio="xMidYMid meet">` +
    `${gridLines}<line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="${SLATE}" stroke-width="1"/>${cols}</svg></figure>`;
}
