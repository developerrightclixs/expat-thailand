document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, esc, baht, region, toast } = window.EX;
  const data = window.EXData;
  const ledger = window.EXLedger;
  const select = $('#region');
  const all = data.months.map((_, i) => i);

  select.innerHTML = data.regions.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  select.value = store.get('region', 'huahin');

  function table(heads, rows, empty) {
    if (!rows.length) return `<p>${empty}</p>`;
    return `<table class="ex-table"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function drawUpdates(id) {
    const items = store.get('updates', []).concat(data.updates).filter((u) => u.region === id);
    $('#updates').innerHTML = items.map((u) => `<div class="ex-update" style="border:1px solid #e1e5e7"><strong>${esc(u.title)}</strong><small>${esc(u.date)}</small><p>${esc(u.body)}</p></div>`).join('') || '<p>No updates yet.</p>';
  }

  function draw() {
    const r = region(select.value);
    const s = data.series[r.id];
    const signups = store.get('signups', []).filter((m) => m.region === r.id);
    $('#title').textContent = `${r.name} — Director dashboard`;
    $('#subtitle').textContent = `${r.director}. The region switch is for the demo only; a live Director sees just their own region.`;

    $('#kpis').innerHTML = [
      ['Members', (s.members[11] + signups.length).toLocaleString('en-US'), `+${s.joined[11] + signups.length} this month`],
      ['Income (December)', baht(ledger.income(r.id, [11]).total), 'All sources'],
      ['Income (year)', baht(ledger.income(r.id, all).total), 'All sources'],
      ['My share (year)', baht(ledger.payout(r.id, all).director), 'Illustrative split'],
    ].map(([label, value, note]) => `<div class="ex-kpi"><span>${label}</span><b>${value}</b><small>${note}</small></div>`).join('');

    const streams = [{ name: 'Memberships', values: s.membership }, { name: 'Video ads', values: s.ads }, { name: 'CPA services', values: s.cpa }];
    window.EXCharts.stacked($('#income'), data.months, streams, baht, `Monthly income for ${r.name} by source`);
    $('#income-table').innerHTML = `<table class="ex-table"><thead><tr><th>Month</th>${streams.map((x) => `<th class="num">${x.name}</th>`).join('')}</tr></thead><tbody>${data.months.map((m, i) => `<tr><td>${m}</td>${streams.map((x) => `<td class="num">${baht(x.values[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

    const members = signups.map((m) => [m.name, m.plan, 'New (from demo signup)'])
      .concat(data.members.filter((m) => m[1] === r.id).map((m) => [m[0], m[2], m[3]]));
    $('#members').innerHTML = table(['Name', 'Plan', 'Status'], members, 'No sample members.');

    const bookings = store.get('bookings', []).filter((b) => b.region === r.id).map((b) => [b.name, b.service, `${b.date} ${b.time}`, b.language])
      .concat([['Sample client', 'Wellness and safety assessment', '2026-12-15 10:30', 'English']]);
    $('#bookings').innerHTML = table(['Client', 'Service', 'When', 'Language'], bookings, 'No requests yet.');
    drawUpdates(r.id);
  }

  select.addEventListener('change', () => { store.set('region', select.value); draw(); });
  $('#update-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const title = f.get('title').trim();
    const body = f.get('body').trim();
    if (!title || !body) { $('#update-error').textContent = 'Add a headline and a short update.'; return; }
    $('#update-error').textContent = '';
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    store.set('updates', [{ region: select.value, title, body, date }].concat(store.get('updates', [])).slice(0, 20));
    e.target.reset();
    drawUpdates(select.value);
    toast(`Published to the ${region(select.value).name} page.`);
  });
  draw();
});
