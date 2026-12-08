document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  if (!window.EXAuth.can('analytics.view')) return;
  const { $ } = window.EX;
  const { analytics: a, months } = window.EXData;
  const charts = window.EXCharts;
  const num = (n) => n.toLocaleString('en-US');
  const pct = (n) => `${n}%`;
  const visitors = a.visitors.reduce((x, y) => x + y, 0);
  const growth = Math.round((a.visitors[11] / a.visitors[10] - 1) * 100);

  $('#kpis').innerHTML = [
    ['Visitors (year)', num(visitors), `Dec up ${growth}% on Nov`],
    ['Page views', num(a.pageViews), `${(a.pageViews / visitors).toFixed(1)} per visitor`],
    ['Video views', num(a.videoViews), 'Captioned in 6 languages'],
    ['Average visit', a.avgSession, 'Time on site'],
  ].map(([label, value, note]) => `<div class="ex-kpi"><span>${label}</span><b>${value}</b><small>${note}</small></div>`).join('');

  $('#export').addEventListener('click', () => {
    const block = (title, head, rows) => [[title], head].concat(rows, [[]]);
    window.EXReports.download('website-statistics', [].concat(
      block('Monthly visitors', ['Month', 'Visitors'], months.map((m, i) => [m, a.visitors[i]])),
      block('Languages', ['Language', '% of visits'], a.languages),
      block('Countries', ['Country', '% of visits'], a.countries),
      block('Devices', ['Device', '% of visits'], a.devices),
      block('Signup funnel', ['Stage', 'People'], a.funnel),
      block('Top pages', ['Page', 'Views', 'Average time'], a.pages),
    ));
  });

  charts.line($('#visitors'), months, a.visitors, (v) => `${num(v)} visitors`, 'Monthly visitors, January to December');
  $('#visitors-table').innerHTML = `<table class="ex-table"><thead><tr><th>Month</th><th class="num">Visitors</th></tr></thead><tbody>${months.map((m, i) => `<tr><td>${m}</td><td class="num">${num(a.visitors[i])}</td></tr>`).join('')}</tbody></table>`;
  charts.bars($('#funnel'), a.funnel, num);
  charts.bars($('#languages'), a.languages, pct);
  charts.bars($('#countries'), a.countries, pct);

  $('#pages').innerHTML = `<table class="ex-table"><thead><tr><th>Page</th><th class="num">Views</th><th class="num">Avg. time</th></tr></thead><tbody>${a.pages.map((p) => `<tr><td>${p[0]}</td><td class="num">${num(p[1])}</td><td class="num">${p[2]}</td></tr>`).join('')}</tbody></table>`;

  $('#devices').innerHTML = `<div class="ex-stack">${a.devices.map((d, i) => `<i style="width:${d[1]}%;background:${charts.palette[i]}" title="${d[0]}: ${d[1]}%"></i>`).join('')}</div>
    <div class="ex-legend">${a.devices.map((d, i) => `<span><i style="background:${charts.palette[i]}"></i>${d[0]} ${d[1]}%</span>`).join('')}</div>`;
});
