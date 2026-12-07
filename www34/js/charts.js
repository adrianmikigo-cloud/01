/* ==========================================================================
   www34 — Lekkie, dostępne wykresy i mapa SVG (zero zależności zewnętrznych)
   ========================================================================== */

import { clamp, escapeHtml, formatCompactPLN, formatNum, formatPct, formatPLN } from './utils.js';

/**
 * Mini sparkline SVG do kart KPI.
 */
export function sparklineChart(values = [], { color = 'var(--accent)', width = 92, height = 28 } = {}) {
  const nums = values.map((v) => Number(v) || 0);
  if (nums.length < 2) return '';
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const pad = 3;
  const step = (width - pad * 2) / (nums.length - 1);
  const pts = nums.map((v, i) => [
    pad + i * step,
    height - pad - ((v - min) / span) * (height - pad * 2),
  ]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${height} L${pts[0][0].toFixed(1)},${height} Z`;
  const last = pts[pts.length - 1];
  return `
    <svg class="sparkline" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false">
      <path d="${area}" fill="${escapeHtml(color)}" opacity="0.14"/>
      <path d="${line}" fill="none" stroke="${escapeHtml(color)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="2.7" fill="${escapeHtml(color)}"/>
    </svg>`;
}

/**
 * Półkolisty wskaźnik Perfect Store Score (0–100%).
 */
export function scoreGauge(score, { label = 'Perfect Store', size = 156 } = {}) {
  const val = clamp(Math.round(Number(score) || 0), 0, 100);
  const color = val >= 85 ? 'var(--success)' : val >= 65 ? 'var(--warning)' : 'var(--danger)';
  const R = 56;
  const arcLen = Math.PI * R;
  const dash = (val / 100) * arcLen;
  return `
    <div class="gauge-wrap" role="img" aria-label="${escapeHtml(label)}: ${val}%">
      <svg viewBox="0 0 140 86" width="${size}" height="${Math.round(size * 0.62)}">
        <path d="M 14 74 A ${R} ${R} 0 0 1 126 74" fill="none" stroke="var(--surface-3)" stroke-width="13" stroke-linecap="round"/>
        <path d="M 14 74 A ${R} ${R} 0 0 1 126 74" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round"
          stroke-dasharray="${dash.toFixed(1)} ${arcLen.toFixed(1)}"/>
        <text x="70" y="61" text-anchor="middle" font-size="25" font-weight="800" fill="var(--text)">${val}%</text>
        <text x="70" y="77" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--muted)">${escapeHtml(label)}</text>
      </svg>
    </div>`;
}

/**
 * Wykres słupkowy sprzedaży z linią celu miesięcznego.
 * data: [{ label, value, target, isCurrent }]
 */
export function salesBarChart(data, { height = 230 } = {}) {
  if (!data.length) return '';
  const W = 640;
  const H = height;
  const padL = 54;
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
  const barW = Math.min(46, slot * 0.52);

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
    const hitTarget = d.target && d.value >= d.target;
    const fill = d.isCurrent
      ? 'var(--accent)'
      : hitTarget
        ? 'color-mix(in srgb, var(--success) 68%, var(--surface))'
        : 'color-mix(in srgb, var(--accent) 52%, var(--surface))';
    const pct = d.target ? Math.round((d.value / d.target) * 100) : null;
    return `
      <g>
        <title>${escapeHtml(d.fullLabel || d.label)}: ${escapeHtml(formatPLN(d.value))}${d.target ? ` · cel ${escapeHtml(formatPLN(d.target))} (${pct}%)` : ''}</title>
        <rect x="${(cx - slot / 2 + 2).toFixed(1)}" y="${padT}" width="${(slot - 4).toFixed(1)}" height="${plotH}" rx="8" fill="${d.isCurrent ? 'var(--accent-softer)' : 'transparent'}"/>
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="7" fill="${fill}"/>
        ${ty !== null ? `<line x1="${(bx - 5).toFixed(1)}" y1="${ty.toFixed(1)}" x2="${(bx + barW + 5).toFixed(1)}" y2="${ty.toFixed(1)}" stroke="var(--warning)" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>` : ''}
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
      <span><i class="legend-swatch" style="background:var(--accent)"></i>Bieżący miesiąc</span>
      <span><i class="legend-swatch" style="background:var(--success);opacity:.72"></i>Cel osiągnięty (≥100%)</span>
      <span><i class="legend-swatch" style="background:transparent;border-top:2px dashed var(--warning);height:0;border-radius:0"></i>Cel miesięczny</span>
    </div>`;
}

/**
 * Wykres liniowy / obszarowy (np. trend Perfect Store Score lub jednostek SIM).
 * points: [{ label, value }]
 */
export function trendLineChart(points, { maxY = 100, target = null, unit = '%', color = 'var(--accent)', height = 185 } = {}) {
  if (!points.length) {
    return '<div class="empty-state" style="padding:20px"><p>Za mało danych do narysowania trendu.</p></div>';
  }
  const W = 520;
  const H = height;
  const padL = 38;
  const padR = 18;
  const padT = 22;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const topVal = Math.max(maxY, ...points.map((p) => Number(p.value) || 0), target || 0, 1);
  const y = (v) => padT + plotH - (v / topVal) * plotH;
  const x = (i) => (points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW);

  const coords = points.map((p, i) => ({ ...p, cx: x(i), cy: y(Number(p.value) || 0) }));
  const line = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ');
  const area = coords.length > 1
    ? `${line} L${coords[coords.length - 1].cx.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].cx.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
    : '';

  const grid = [0, 0.5, 1].map((f) => {
    const val = Math.round(topVal * f);
    const yy = y(val);
    return `
      <line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W - padR}" y2="${yy.toFixed(1)}" stroke="var(--border)" stroke-dasharray="${f === 0 ? '' : '3 4'}"/>
      <text x="${padL - 6}" y="${(yy + 3).toFixed(1)}" text-anchor="end" font-size="9.5" fill="var(--faint)">${val}${escapeHtml(unit)}</text>`;
  }).join('');

  return `
    <div class="chart-box" role="img" aria-label="Wykres trendu">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
        ${grid}
        ${target != null ? `
          <line x1="${padL}" y1="${y(target).toFixed(1)}" x2="${W - padR}" y2="${y(target).toFixed(1)}" stroke="var(--success)" stroke-width="1.5" stroke-dasharray="5 3"/>
          <text x="${W - padR}" y="${(y(target) - 4).toFixed(1)}" text-anchor="end" font-size="9" font-weight="700" fill="var(--success)">Cel ${target}${escapeHtml(unit)}</text>` : ''}
        ${area ? `<path d="${area}" fill="${escapeHtml(color)}" opacity="0.12"/>` : ''}
        ${coords.length > 1 ? `<path d="${line}" fill="none" stroke="${escapeHtml(color)}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${coords.map((p) => `
          <g>
            <title>${escapeHtml(p.title || p.label)}: ${p.value}${escapeHtml(unit)}</title>
            <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="4.5" fill="var(--surface)" stroke="${escapeHtml(color)}" stroke-width="2.5"/>
            <text x="${p.cx.toFixed(1)}" y="${Math.max(12, p.cy - 9).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text-2)">${p.value}${escapeHtml(unit)}</text>
            <text x="${p.cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${escapeHtml(p.label)}</text>
          </g>`).join('')}
      </svg>
    </div>`;
}

/**
 * Wykres pierścieniowy (donut) z legendą.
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
        <text x="70" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="var(--text)">${escapeHtml(centerValue)}</text>
        <text x="70" y="85" text-anchor="middle" font-size="10" font-weight="600" fill="var(--muted)">${escapeHtml(centerLabel)}</text>
      </svg>
      <div class="donut-legend">${legend}</div>
    </div>`;
}

/**
 * Lejek konwersji etapów.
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
              <div style="width:${w.toFixed(1)}%;height:100%;border-radius:6px;background:${escapeHtml(s.color)};opacity:${(1 - i * 0.09).toFixed(2)}" title="${escapeHtml(s.label)}: ${s.count} szans"></div>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

/**
 * Interaktywna mapa wektorowa SVG terytorium (działa 100% offline, bez klucza API).
 */
export function territoryMapSVG(points, routeStopIds = [], {
  colorMode = 'segment',
  selectedId = null,
  startCoords = { lat: 54.352, lng: 18.6466, city: 'Start' },
} = {}) {
  const W = 720;
  const H = 400;
  const pad = 48;
  const valid = points.filter((p) => typeof p.lat === 'number' && typeof p.lng === 'number');
  if (!valid.length) {
    return '<div class="empty-state" style="padding:48px 20px"><strong>Brak punktów z lokalizacją GPS</strong><p>Dodaj klientów w bazie, aby zobaczyć ich na mapie regionu.</p></div>';
  }

  const lats = [...valid.map((p) => p.lat), startCoords.lat];
  const lngs = [...valid.map((p) => p.lng), startCoords.lng];
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.08, (maxLat - minLat) * 1.18);
  const lngSpan = Math.max(0.14, (maxLng - minLng) * 1.18);
  const cLat = (minLat + maxLat) / 2;
  const cLng = (minLng + maxLng) / 2;

  const proj = (lat, lng) => ({
    x: pad + ((lng - (cLng - lngSpan / 2)) / lngSpan) * (W - pad * 2),
    y: H - pad - ((lat - (cLat - latSpan / 2)) / latSpan) * (H - pad * 2),
  });

  const byId = new Map(valid.map((p) => [p.id, { ...p, ...proj(p.lat, p.lng) }]));
  const startPt = proj(startCoords.lat, startCoords.lng);

  // Siatka tła + dekoracyjna zatoka (subtelny akcent kartograficzny)
  const gridLines = [];
  for (let i = 1; i <= 5; i += 1) {
    const gx = (W / 6) * i;
    const gy = (H / 6) * i;
    gridLines.push(`<line x1="${gx.toFixed(0)}" y1="0" x2="${gx.toFixed(0)}" y2="${H}" stroke="var(--border)" stroke-dasharray="4 6"/>`);
    gridLines.push(`<line x1="0" y1="${gy.toFixed(0)}" x2="${W}" y2="${gy.toFixed(0)}" stroke="var(--border)" stroke-dasharray="4 6"/>`);
  }

  // Linia dzisiejszej trasy
  const routePts = [startPt, ...routeStopIds.map((id) => byId.get(id)).filter(Boolean)];
  const routePath = routePts.length > 1
    ? routePts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    : '';

  // Kolor pina wg trybu
  const pinColor = (p) => {
    if (colorMode === 'audit') {
      if (p.auditScore == null) return '#64748b';
      if (p.auditScore >= 85) return '#059669';
      if (p.auditScore >= 65) return '#d97706';
      return '#dc2626';
    }
    if (colorMode === 'stale') {
      return p.isStale ? '#dc2626' : p.inRoute ? 'var(--accent)' : '#059669';
    }
    if (p.segment === 'A') return 'var(--accent)';
    if (p.segment === 'B') return '#0284c7';
    return '#64748b';
  };

  // Etykiety miast (bez duplikatów)
  const cityLabels = new Map();
  valid.forEach((p) => {
    if (p.city && !cityLabels.has(p.city)) {
      const xy = byId.get(p.id);
      cityLabels.set(p.city, { x: xy.x, y: xy.y });
    }
  });

  const pins = [...byId.values()].map((p) => {
    const stopIdx = routeStopIds.indexOf(p.id);
    const isSel = p.id === selectedId;
    const col = pinColor(p);
    const r = isSel ? 13 : stopIdx >= 0 ? 11 : 8.5;
    return `
      <g class="map-pin ${isSel ? 'is-selected' : ''}" data-map-client="${escapeHtml(p.id)}" role="button" tabindex="0" aria-label="${escapeHtml(p.name)} (${escapeHtml(p.city || '')})">
        <title>${escapeHtml(p.name)} · ${escapeHtml(p.city || '')} · Segment ${escapeHtml(p.segment)}${p.auditScore != null ? ` · Audyt ${p.auditScore}%` : ''}</title>
        ${isSel || p.isStale ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r + 7}" fill="${col}" opacity="${isSel ? 0.24 : 0.14}"/>` : ''}
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${col}" stroke="var(--surface)" stroke-width="2.5"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="${stopIdx >= 0 ? 9.5 : 8}" font-weight="800" fill="#ffffff">${stopIdx >= 0 ? stopIdx + 1 : escapeHtml(p.segment)}</text>
        ${isSel ? `
          <g transform="translate(${clamp(p.x, 95, W - 95).toFixed(1)}, ${(p.y > 60 ? p.y - 24 : p.y + 28).toFixed(1)})">
            <rect x="-88" y="-12" width="176" height="22" rx="6" fill="var(--text)" opacity="0.92"/>
            <text x="0" y="2.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--surface)">${escapeHtml(p.name.length > 26 ? `${p.name.slice(0, 25)}…` : p.name)}</text>
          </g>` : ''}
      </g>`;
  }).join('');

  return `
    <div class="territory-map-wrap">
      <svg viewBox="0 0 ${W} ${H}" class="territory-map" role="img" aria-label="Interaktywna mapa punktów sprzedaży i trasy">
        <rect x="0" y="0" width="${W}" height="${H}" fill="var(--surface-2)"/>
        ${gridLines.join('')}
        <!-- Kompasy -->
        <g transform="translate(${W - 36}, 30)" opacity="0.55">
          <circle cx="0" cy="0" r="14" fill="var(--surface)" stroke="var(--border-strong)"/>
          <text x="0" y="3.5" text-anchor="middle" font-size="9" font-weight="800" fill="var(--text-2)">N</text>
        </g>
        <!-- Nazwy miast -->
        ${[...cityLabels.entries()].map(([city, xy]) => `
          <text x="${(xy.x + 13).toFixed(1)}" y="${(xy.y + 16).toFixed(1)}" font-size="9.5" font-weight="600" fill="var(--faint)" opacity="0.85">${escapeHtml(city)}</text>`).join('')}
        <!-- Linia trasy -->
        ${routePath ? `<path d="${routePath}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>` : ''}
        <!-- Punkt startowy -->
        <g transform="translate(${startPt.x.toFixed(1)}, ${startPt.y.toFixed(1)})">
          <title>Start trasy: ${escapeHtml(startCoords.city || 'Baza')}</title>
          <rect x="-7" y="-7" width="14" height="14" rx="3" fill="var(--text)" stroke="var(--surface)" stroke-width="2" transform="rotate(45)"/>
          <text x="0" y="-12" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--text)">START</text>
        </g>
        ${pins}
      </svg>
    </div>`;
}
