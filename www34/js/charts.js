/* ==========================================================================
   www34 — Lekkie, dostępne wykresy SVG (zero zależności zewnętrznych)
   ========================================================================== */

import { escapeHtml, formatCompactPLN, formatNum, formatPct, formatPLN } from './utils.js';

/**
 * Wykres słupkowy sprzedaży z linią celu miesięcznego.
 * data: [{ label, value, target, isCurrent }]
 */
export function salesBarChart(data, { height = 230 } = {}) {
  if (!data.length) return '';
  const W = 640;
  const H = height;
  const padL = 52;
  const padR = 14;
  const padT = 26;
  const padB = 32;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxRaw = Math.max(...data.map((d) => Math.max(d.value || 0, d.target || 0)), 1);
  const stepMag = Math.pow(10, Math.floor(Math.log10(maxRaw)));
  const maxVal = Math.ceil((maxRaw * 1.12) / (stepMag / 2)) * (stepMag / 2);
  const y = (v) => padT + plotH - (v / maxVal) * plotH;
  const slot = plotW / data.length;
  const barW = Math.min(44, slot * 0.52);

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const val = maxVal * f;
    const yy = y(val);
    return `
      <line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W - padR}" y2="${yy.toFixed(1)}" stroke="var(--border)" stroke-width="1" ${f === 0 ? '' : 'stroke-dasharray="3 4"'}/>
      <text x="${padL - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--faint)">${escapeHtml(formatCompactPLN(val).replace(' zł', ''))}</text>`;
  }).join('');

  const bars = data.map((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const bx = cx - barW / 2;
    const by = y(d.value);
    const bh = Math.max(2, padT + plotH - by);
    const ty = d.target ? y(d.target) : null;
    const fill = d.isCurrent ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 58%, var(--surface))';
    const pct = d.target ? Math.round((d.value / d.target) * 100) : null;
    return `
      <g>
        <title>${escapeHtml(d.fullLabel || d.label)}: ${escapeHtml(formatPLN(d.value))}${d.target ? ` · cel ${escapeHtml(formatPLN(d.target))} (${pct}%)` : ''}</title>
        <rect x="${(cx - slot / 2 + 2).toFixed(1)}" y="${padT}" width="${(slot - 4).toFixed(1)}" height="${plotH}" rx="6" fill="${d.isCurrent ? 'var(--accent-softer)' : 'transparent'}"/>
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${fill}"/>
        ${ty !== null ? `<line x1="${(bx - 4).toFixed(1)}" y1="${ty.toFixed(1)}" x2="${(bx + barW + 4).toFixed(1)}" y2="${ty.toFixed(1)}" stroke="var(--warning)" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
        <text x="${cx.toFixed(1)}" y="${Math.max(12, by - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${d.isCurrent ? 'var(--accent-text)' : 'var(--text-2)'}">${escapeHtml(formatCompactPLN(d.value).replace(' zł', ''))}</text>
        <text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${d.isCurrent ? '700' : '500'}" fill="${d.isCurrent ? 'var(--text)' : 'var(--muted)'}">${escapeHtml(d.label)}</text>
      </g>`;
  }).join('');

  return `
    <div class="chart-box" role="img" aria-label="Wykres sprzedaży miesięcznej względem celu">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        ${gridLines}
        ${bars}
      </svg>
    </div>
    <div class="chart-legend">
      <span><i class="legend-swatch" style="background:var(--accent)"></i>Sprzedaż netto</span>
      <span><i class="legend-swatch" style="background:transparent;border-top:2px dashed var(--warning);height:0;border-radius:0"></i>Cel miesięczny</span>
    </div>`;
}

/**
 * Wykres pierścieniowy (donut) z legendą.
 * segments: [{ label, value, color }]
 */
export function donutChart(segments, { centerValue = '', centerLabel = '' } = {}) {
  const total = segments.reduce((s, x) => s + Math.max(0, Number(x.value) || 0), 0);
  const R = 54;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const circles = total > 0
    ? segments.filter((s) => s.value > 0).map((s) => {
      const frac = s.value / total;
      const len = Math.max(0, frac * C - 2.5);
      const el = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${escapeHtml(s.color)}" stroke-width="16"
        stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-offset * C).toFixed(2)}"
        transform="rotate(-90 70 70)"><title>${escapeHtml(s.label)}: ${formatNum(s.value)} (${formatPct(frac * 100, 1)})</title></circle>`;
      offset += frac;
      return el;
    }).join('')
    : `<circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--surface-3)" stroke-width="16"/>`;

  const legend = segments.map((s) => `
    <div class="donut-legend__row">
      <span><i class="legend-swatch" style="background:${escapeHtml(s.color)}"></i>${escapeHtml(s.label)}</span>
      <strong class="num">${formatNum(s.value)}${total ? ` <span class="muted small">(${formatPct((s.value / total) * 100, 0)})</span>` : ''}</strong>
    </div>`).join('');

  return `
    <div class="donut-wrap" role="img" aria-label="Podział: ${escapeHtml(segments.map((s) => `${s.label} ${s.value}`).join(', '))}">
      <svg viewBox="0 0 140 140">
        ${circles}
        <text x="70" y="67" text-anchor="middle" font-size="21" font-weight="800" fill="var(--text)">${escapeHtml(centerValue)}</text>
        <text x="70" y="85" text-anchor="middle" font-size="10" font-weight="600" fill="var(--muted)">${escapeHtml(centerLabel)}</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>`;
}

/**
 * Lejek konwersji etapów (poziome paski z liczbą szans i wartością).
 */
export function funnelChart(stages) {
  const maxCount = Math.max(...stages.map((s) => s.count), 1);
  return `
    <div class="stack" style="gap:10px" role="img" aria-label="Lejek sprzedażowy wg liczby szans">
      ${stages.map((s, i) => {
        const prev = i > 0 ? stages[i - 1].count : null;
        const conv = prev ? Math.round((s.count / prev) * 100) : null;
        const w = Math.max(6, (s.count / maxCount) * 100);
        return `
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;margin-bottom:4px">
              <span class="strong">${escapeHtml(s.label)}${conv !== null ? ` <span class="faint small">· ${conv}% z poprzedniego</span>` : ''}</span>
              <span class="num muted">${s.count} szans · ${escapeHtml(formatCompactPLN(s.value))}</span>
            </div>
            <div style="height:16px;border-radius:6px;background:var(--surface-3);overflow:hidden">
              <div style="width:${w.toFixed(1)}%;height:100%;border-radius:6px;background:${escapeHtml(s.color)};opacity:${(1 - i * 0.1).toFixed(2)}" title="${escapeHtml(s.label)}: ${s.count} szans"></div>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}
