// Hand-rolled SVG chart builders. Each one is a pure function: it takes the figures the page
// already has and returns an SVG string with its own title, axis labels and <title> for
// assistive technology. There are no chart libraries and nothing is fetched.

const W = 720;

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function shortRp(value) {
  const n = Math.round(Math.abs(value));
  if (n >= 1000000) {
    const m = (n / 1000000).toFixed(2).replace(/\.?0+$/, '');
    return (value < 0 ? '-' : '') + m + 'M';
  }
  if (n >= 1000) {
    const k = Math.round(n / 1000);
    return (value < 0 ? '-' : '') + k + 'k';
  }
  return String(value);
}

function legend(entries, x) {
  let out = '';
  let cursor = x;
  for (const entry of entries) {
    out += `<rect x="${cursor}" y="14" width="11" height="11" rx="2" fill="${entry.color}"></rect>`;
    out += `<text x="${cursor + 16}" y="24" class="legend-label">${esc(entry.name)}</text>`;
    cursor += 26 + entry.name.length * 6.2;
  }
  return out;
}

export function barChart(series, opts = {}) {
  const labels = opts.labels || [];
  const yMax = opts.yMax || 15000000;
  const step = opts.step || 3000000;
  const height = opts.height || 336;
  const title = opts.title || 'Income and spending';
  const margin = { top: 44, right: 14, bottom: 52, left: 60 };
  const plotW = W - margin.left - margin.right;
  const plotH = height - margin.top - margin.bottom;
  const groupW = plotW / Math.max(labels.length, 1);
  const innerW = groupW * 0.66;
  const barW = Math.max(6, innerW / Math.max(series.length, 1) - 2);

  let grid = '';
  for (let value = 0; value <= yMax; value += step) {
    const y = margin.top + plotH - (value / yMax) * plotH;
    grid += `<line x1="${margin.left}" y1="${y.toFixed(1)}" x2="${W - margin.right}" y2="${y.toFixed(1)}" class="grid-line"></line>`;
    grid += `<text x="${margin.left - 9}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" class="axis-label">${value === 0 ? '0' : shortRp(value)}</text>`;
  }

  let bars = '';
  let xLabels = '';
  labels.forEach((label, index) => {
    const groupLeft = margin.left + groupW * index + (groupW - innerW) / 2;
    xLabels += `<text x="${(groupLeft + innerW / 2).toFixed(1)}" y="${height - 26}" text-anchor="middle" class="axis-label">${esc(label)}</text>`;
    series.forEach((s, sIndex) => {
      const value = s.values[index] || 0;
      const h = (value / yMax) * plotH;
      const x = groupLeft + sIndex * (barW + 2);
      const y = margin.top + plotH - h;
      bars += `<g><title>${esc(label)} ${esc(s.name)}: ${esc(shortRp(value))}</title>`;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(h, 0.8).toFixed(1)}" rx="2" fill="${s.color}"></rect></g>`;
    });
  });

  const legendX = W - margin.right - series.reduce((sum, s) => sum + 26 + s.name.length * 6.2, 0);
  return `<svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(title)}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
<title>${esc(title)}</title>
<text x="${margin.left}" y="26" class="chart-title">${esc(title)}</text>
${legend(series, Math.max(margin.left + 170, legendX))}
${grid}
${bars}
${xLabels}
<text x="${margin.left}" y="${height - 6}" class="axis-label">Months, January to November 2026 · amounts in rupiah</text>
</svg>`;
}

export function hbarChart(items, opts = {}) {
  const title = opts.title || 'Actual against planned spending';
  const max = opts.max || 3500000;
  const rowH = 36;
  const top = 48;
  const height = top + items.length * rowH + 26;
  const labelW = 148;
  const valueW = 88;
  const barX = labelW;
  const barW = W - barX - valueW - 10;

  let rows = '';
  items.forEach((item, index) => {
    const y = top + index * rowH;
    const plannedW = Math.max(2, (item.planned / max) * barW);
    const actualW = Math.max(2, (item.actual / max) * barW);
    rows += `<g><title>${esc(item.label)}: planned ${esc(shortRp(item.planned))}, actual ${esc(shortRp(item.actual))}</title>`;
    rows += `<text x="0" y="${y + 17}" class="row-label">${esc(item.label)}</text>`;
    rows += `<rect x="${barX}" y="${y + 5}" width="${barW}" height="8" rx="2" fill="#eee7d5"></rect>`;
    rows += `<rect x="${barX}" y="${y + 5}" width="${plannedW.toFixed(1)}" height="8" rx="2" fill="#e0a93f"></rect>`;
    rows += `<rect x="${barX}" y="${y + 18}" width="${barW}" height="8" rx="2" fill="#e7eee6"></rect>`;
    rows += `<rect x="${barX}" y="${y + 18}" width="${actualW.toFixed(1)}" height="8" rx="2" fill="#1f6b4a"></rect>`;
    rows += `<text x="${W - valueW}" y="${y + 26}" class="value-label">${esc(shortRp(item.actual))}</text></g>`;
  });

  return `<svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(title)}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
<title>${esc(title)}</title>
<text x="0" y="18" class="chart-title">${esc(title)}</text>
${legend([{ name: 'Planned', color: '#e0a93f' }, { name: 'Actual', color: '#1f6b4a' }], 300)}
${rows}
<text x="0" y="${height - 8}" class="axis-label">November 2026 · every bar starts at zero; labels show the actual amount</text>
</svg>`;
}

function arcPath(cx, cy, outer, inner, startAngle, endAngle) {
  const point = (radius, angle) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
  };
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const [x1, y1] = point(outer, startAngle);
  const [x2, y2] = point(outer, endAngle);
  const [x3, y3] = point(inner, endAngle);
  const [x4, y4] = point(inner, startAngle);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${outer} ${outer} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
}

export function donutChart(segments, opts = {}) {
  const title = opts.title || 'How the savings funds are split';
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const cx = 154;
  const cy = 148;
  const outer = 100;
  const inner = 62;
  const height = 300;
  let angle = 0;
  let paths = '';
  segments.forEach((segment) => {
    const sweep = (segment.value / total) * 359.99;
    paths += `<path d="${arcPath(cx, cy, outer, inner, angle, angle + sweep)}" fill="${segment.color}"><title>${esc(segment.label)}: ${esc(shortRp(segment.value))}</title></path>`;
    angle += sweep;
  });

  let legendRows = '';
  segments.forEach((segment, index) => {
    const y = 66 + index * 46;
    const pct = ((segment.value / total) * 100).toFixed(1).replace('.', ',');
    legendRows += `<rect x="318" y="${y - 13}" width="13" height="13" rx="3" fill="${segment.color}"></rect>`;
    legendRows += `<text x="340" y="${y - 2}" class="row-label">${esc(segment.label)}</text>`;
    legendRows += `<text x="340" y="${y + 15}" class="axis-label">${esc(shortRp(segment.value))} · ${pct}%</text>`;
  });

  return `<svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(title)}" class="chart-svg" xmlns="http://www.w3.org/2000/svg">
<title>${esc(title)}</title>
<text x="0" y="18" class="chart-title">${esc(title)}</text>
${paths}
<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${esc(shortRp(total))}</text>
<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="axis-label">three funds</text>
${legendRows}
<text x="0" y="${height - 8}" class="axis-label">Balances on 30 November 2026 · Household records, November 2026</text>
</svg>`;
}
