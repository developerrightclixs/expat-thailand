/* Small dependency-free charts: stacked columns, line with crosshair, horizontal bars.
 * Categorical order is fixed so a region or stream keeps its colour everywhere. */
window.EXCharts = (function () {
  'use strict';
  const palette = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac'];
  const NS = 'http://www.w3.org/2000/svg';
  const W = 640;
  const H = 250;
  const pad = { l: 48, r: 14, t: 10, b: 28 };

  const short = (n) => (n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? +(n / 1e3).toFixed(1) + 'k' : String(Math.round(n)));
  const niceMax = (v) => {
    const step = Math.pow(10, Math.floor(Math.log10(v / 4 || 1)));
    const unit = [1, 2, 2.5, 5, 10].find((m) => m * step * 4 >= v) * step;
    return unit * 4;
  };
  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (parent) parent.appendChild(node);
    return node;
  };

  function frame(host, labels, max, label) {
    host.innerHTML = '';
    host.classList.add('ex-chart');
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label }, host);
    const innerH = H - pad.t - pad.b;
    const y = (v) => pad.t + innerH - (v / max) * innerH;
    for (let i = 0; i <= 4; i++) {
      const v = (max / 4) * i;
      el('line', { x1: pad.l, x2: W - pad.r, y1: y(v), y2: y(v), class: 'grid' }, svg);
      el('text', { x: pad.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, svg).textContent = short(v);
    }
    const band = (W - pad.l - pad.r) / labels.length;
    const x = (i) => pad.l + band * i + band / 2;
    labels.forEach((text, i) => { el('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, svg).textContent = text; });
    const tip = document.createElement('div');
    tip.className = 'ex-tip';
    tip.hidden = true;
    host.appendChild(tip);
    const showTip = (i, html) => {
      tip.innerHTML = html;
      tip.hidden = false;
      const scale = host.clientWidth / W;
      const left = x(i) * scale + 12;
      tip.style.left = `${left + tip.offsetWidth > host.clientWidth ? left - tip.offsetWidth - 24 : left}px`;
      tip.style.top = '12px';
    };
    const hit = (i) => el('rect', { x: pad.l + band * i, y: pad.t, width: band, height: innerH, class: 'hit', tabindex: 0 }, svg);
    return { svg, x, y, band, tip, showTip, hit };
  }

  function bindHover(chart, count, render, leave) {
    for (let i = 0; i < count; i++) {
      const area = chart.hit(i);
      const on = () => render(i);
      const off = () => { chart.tip.hidden = true; if (leave) leave(); };
      area.addEventListener('pointerenter', on);
      area.addEventListener('focus', on);
      area.addEventListener('pointerleave', off);
      area.addEventListener('blur', off);
    }
  }

  function legend(series) {
    return `<div class="ex-legend">${series.map((s, i) => `<span><i style="background:${palette[i]}"></i>${s.name}</span>`).join('')}</div>`;
  }

  /* series: [{ name, values }] */
  function stacked(host, labels, series, format, label) {
    const totals = labels.map((_, i) => series.reduce((sum, s) => sum + s.values[i], 0));
    const chart = frame(host, labels, niceMax(Math.max(...totals)), label);
    const width = Math.min(26, chart.band * 0.6);
    labels.forEach((_, i) => {
      let base = 0;
      series.forEach((s, n) => {
        const top = base + s.values[i];
        const y = chart.y(top);
        const h = Math.max(chart.y(base) - y - 2, 0);
        const left = chart.x(i) - width / 2;
        const r = n === series.length - 1 ? Math.min(4, h) : 0;
        el('path', { d: `M${left} ${y + h}V${y + r}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}V${y + h}Z`, fill: palette[n] }, chart.svg);
        base = top;
      });
    });
    bindHover(chart, labels.length, (i) => chart.showTip(i,
      `<strong>${labels[i]} · ${format(totals[i])}</strong><br>${series.map((s) => `${s.name}: ${format(s.values[i])}`).join('<br>')}`));
    host.insertAdjacentHTML('afterbegin', legend(series));
  }

  function line(host, labels, values, format, label) {
    const chart = frame(host, labels, niceMax(Math.max(...values)), label);
    const points = values.map((v, i) => `${chart.x(i)},${chart.y(v)}`);
    el('path', { d: `M${chart.x(0)},${chart.y(0)}L${points.join('L')}L${chart.x(values.length - 1)},${chart.y(0)}Z`, fill: palette[0], opacity: 0.1 }, chart.svg);
    el('polyline', { points: points.join(' '), fill: 'none', stroke: palette[0], 'stroke-width': 2, 'stroke-linejoin': 'round' }, chart.svg);
    const cross = el('line', { y1: pad.t, y2: H - pad.b, stroke: '#9aa8ae', visibility: 'hidden' }, chart.svg);
    const dot = el('circle', { r: 5, fill: palette[0], stroke: '#fff', 'stroke-width': 2, cx: chart.x(values.length - 1), cy: chart.y(values[values.length - 1]) }, chart.svg);
    const last = values.length - 1;
    bindHover(chart, labels.length, (i) => {
      cross.setAttribute('x1', chart.x(i));
      cross.setAttribute('x2', chart.x(i));
      cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', chart.x(i));
      dot.setAttribute('cy', chart.y(values[i]));
      chart.showTip(i, `<strong>${labels[i]}</strong><br>${format(values[i])}`);
    }, () => {
      cross.setAttribute('visibility', 'hidden');
      dot.setAttribute('cx', chart.x(last));
      dot.setAttribute('cy', chart.y(values[last]));
    });
  }

  /* rows: [[label, value]] — single hue, values always labelled */
  function bars(host, rows, format) {
    const max = Math.max(...rows.map((r) => r[1])) || 1;
    host.innerHTML = `<div class="ex-bars">${rows.map(([name, value]) =>
      `<span>${name}</span><span class="track" title="${name}: ${format(value)}"><i style="width:${(value / max) * 100}%"></i></span><b>${format(value)}</b>`).join('')}</div>`;
  }

  return { palette, stacked, line, bars };
})();
