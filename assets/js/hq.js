document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, baht } = window.EX;
  const { regions, districts, months, series } = window.EXData;
  const ledger = window.EXLedger;
  const charts = window.EXCharts;
  const all = months.map((_, i) => i);
  const periods = { year: ['Full year', all], q4: ['Last quarter', [9, 10, 11]], dec: ['December', [11]] };
  const labels = { hq: 'HQ licence', master: 'Master', district: 'District', director: 'Regional Dir.', creator: 'Video creators' };

  $('#period').innerHTML = Object.entries(periods).map(([id, p]) => `<option value="${id}">${p[0]}</option>`).join('');

  function draw() {
    const [name, range] = periods[$('#period').value];
    const rows = regions.map((r) => ({ r, income: ledger.income(r.id, range), pay: ledger.payout(r.id, range) }));
    const total = (pick) => ledger.sum(rows.map(pick));
    const gross = total((x) => x.income.total);
    const members = ledger.sum(regions.map((r) => series[r.id].members[range[range.length - 1]]));

    $('#kpis').innerHTML = [
      ['Gross income', baht(gross), name],
      ['Members', members.toLocaleString('en-US'), 'Year-one goal: 1,000'],
      ['HQ licence share', baht(total((x) => x.pay.hq)), 'Expat International'],
      ['Top region', rows.slice().sort((a, b) => b.income.total - a.income.total)[0].r.name, 'By income in period'],
    ].map(([label, value, note]) => `<div class="ex-kpi"><span>${label}</span><b>${value}</b><small>${note}</small></div>`).join('');

    charts.bars($('#by-source'), [
      ['Memberships', total((x) => x.income.membership)],
      ['Video ads', total((x) => x.income.ads)],
      ['CPA services', total((x) => x.income.cpa)],
    ], baht);

    const people = [{ who: 'Expat International (parent)', role: 'HQ licence', area: 'All', amount: total((x) => x.pay.hq) },
      { who: 'Thailand Master (sample)', role: 'Master', area: 'All', amount: total((x) => x.pay.master) }]
      .concat(districts.map((d) => ({ who: d.director, role: 'District', area: d.name.replace('District: ', ''), amount: total((x) => (x.r.district === d.id ? x.pay.district : 0)) })))
      .concat(rows.map((x) => ({ who: x.r.director, role: 'Regional Director', area: x.r.name, amount: x.pay.director })))
      .concat([{ who: 'Member video creators (pool)', role: 'Creators', area: 'All', amount: total((x) => x.pay.creator) }]);

    $('#people').innerHTML = `<table class="ex-table"><thead><tr><th>Payee</th><th>Role</th><th>Area</th><th class="num">Share</th><th class="num">% of gross</th></tr></thead><tbody>
      ${people.map((p) => `<tr><td>${p.who}</td><td>${p.role}</td><td>${p.area}</td><td class="num">${baht(p.amount)}</td><td class="num">${(gross ? (p.amount / gross) * 100 : 0).toFixed(1)}%</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="3">Total distributed</td><td class="num">${baht(ledger.sum(people.map((p) => p.amount)))}</td><td class="num">${(gross ? ledger.sum(people.map((p) => p.amount)) / gross * 100 : 0).toFixed(1)}%</td></tr></tfoot></table>`;
  }

  function drawTrend() {
    const data = regions.map((r) => ({ name: r.name, values: all.map((i) => ledger.income(r.id, [i]).total) }));
    charts.stacked($('#by-region'), months, data, baht, 'Monthly income stacked by region');
    $('#by-region-table').innerHTML = `<table class="ex-table"><thead><tr><th>Month</th>${data.map((d) => `<th class="num">${d.name}</th>`).join('')}</tr></thead><tbody>${months.map((m, i) => `<tr><td>${m}</td>${data.map((d) => `<td class="num">${baht(d.values[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function drawSplit() {
    const rules = ledger.split();
    $('#split').innerHTML = `<table class="ex-table"><thead><tr><th>Party</th><th class="num">Memberships &amp; CPA %</th><th class="num">Video ads %</th></tr></thead><tbody>
      ${ledger.roles.map((role) => `<tr><td>${labels[role]}</td>${['standard', 'ads'].map((kind) => `<td class="num"><input type="number" min="0" max="100" value="${rules[kind][role]}" data-kind="${kind}" data-role="${role}" aria-label="${labels[role]} ${kind === 'ads' ? 'video ads' : 'memberships and CPA'} percent"></td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function checkSplit(rules) {
    const bad = ['standard', 'ads'].filter((k) => ledger.sum(ledger.roles.map((r) => rules[k][r])) !== 100);
    $('#split-error').textContent = bad.length ? `Each column should total 100%. Check: ${bad.map((k) => (k === 'ads' ? 'Video ads' : 'Memberships & CPA')).join(', ')}.` : '';
  }

  $('#split').addEventListener('input', () => {
    const rules = { standard: {}, ads: {} };
    $$('#split input').forEach((i) => { rules[i.dataset.kind][i.dataset.role] = Math.min(100, Math.max(0, Number(i.value) || 0)); });
    store.set('shares', rules);
    checkSplit(rules);
    draw();
  });

  $('#tree').innerHTML = `<div class="ex-tree">
    <div class="ex-node ex-node--top"><strong>Expat International, LLC</strong>Parent company · IP and technology licence</div>
    <div class="ex-node ex-node--top"><strong>Thailand Master</strong>Country franchise holder</div>
    <div class="ex-branches">${districts.map((d) => `<div class="ex-branch"><div class="ex-node"><strong>${d.name.replace('District: ', '')}</strong>District Director</div>
      <div class="ex-leaves">${regions.filter((r) => r.district === d.id).map((r) => `<div class="ex-node"><strong>${r.name}</strong>Director</div>`).join('')}</div></div>`).join('')}</div></div>`;

  $('#period').addEventListener('change', draw);
  drawTrend();
  drawSplit();
  checkSplit(ledger.split());
  draw();
});
