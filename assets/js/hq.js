document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  if (!window.EXAuth.can('hq.dashboard')) return;
  const { store, $, $$, esc, baht, region, toast } = window.EX;
  const { regions, districts, months } = window.EXData;
  const ledger = window.EXLedger;
  const charts = window.EXCharts;
  const reports = window.EXReports;
  const videos = window.EXVideoStore;
  const all = ledger.all;
  const periods = { year: ['Full year', all], q4: ['Last quarter', [9, 10, 11]], dec: ['December', [11]] };
  const labels = { hq: 'HQ licence', master: 'Master', district: 'District', director: 'Regional Dir.', creator: 'Video creators' };
  const num = (n) => n.toLocaleString('en-US');
  const pct = (part, whole) => `${(whole ? (part / whole) * 100 : 0).toFixed(1)}%`;
  const period = () => periods[$('#period').value];

  $('#period').innerHTML = Object.entries(periods).map(([id, p]) => `<option value="${id}">${p[0]}</option>`).join('');
  $('#payee').innerHTML = ledger.people(all).map((p) => `<option value="${p.key}">${p.who} — ${p.role}${p.area === 'All' ? '' : `, ${p.area}`}</option>`).join('');

  const regionRows = (range) => regions.map((r) => ({ r, income: ledger.income(r.id, range), pay: ledger.payout(r.id, range), members: ledger.members(r.id, range) }));

  function draw() {
    const [name, range] = period();
    const rows = regionRows(range);
    const total = (pick) => ledger.sum(rows.map(pick));
    const gross = total((x) => x.income.total);
    const members = total((x) => x.members.total);
    const people = ledger.people(range);

    $('#kpis').innerHTML = [
      ['Gross income', baht(gross), name],
      ['Members', num(members), 'Year-one goal: 1,000'],
      ['HQ licence share', baht(people[0].amount), 'Expat International'],
      ['Top region', rows.slice().sort((a, b) => b.income.total - a.income.total)[0].r.name, 'By income in period'],
    ].map(([label, value, note]) => `<div class="ex-kpi"><span>${label}</span><b>${value}</b><small>${note}</small></div>`).join('');

    charts.bars($('#by-source'), [
      ['Memberships', total((x) => x.income.membership)],
      ['Video ads', total((x) => x.income.ads)],
      ['CPA services', total((x) => x.income.cpa)],
    ], baht);

    charts.bars($('#members-chart'), rows.map((x) => [x.r.name, x.members.total]), num);
    $('#members-table').innerHTML = `<table class="ex-table"><thead><tr><th>Region</th><th class="num">Members</th><th class="num">New demo sign-ups</th><th class="num">% of total</th></tr></thead><tbody>
      ${rows.map((x) => `<tr><td>${x.r.name}</td><td class="num">${num(x.members.total)}</td><td class="num">${x.members.signups}</td><td class="num">${pct(x.members.total, members)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td>All regions</td><td class="num">${num(members)}</td><td class="num">${total((x) => x.members.signups)}</td><td class="num">100.0%</td></tr></tfoot></table>`;

    const distributed = ledger.sum(people.map((p) => p.amount));
    $('#people').innerHTML = `<table class="ex-table"><thead><tr><th>Payee</th><th>Role</th><th>Area</th><th class="num">Share</th><th class="num">% of gross</th></tr></thead><tbody>
      ${people.map((p) => `<tr><td>${p.who}</td><td>${p.role}</td><td>${p.area}</td><td class="num">${baht(p.amount)}</td><td class="num">${pct(p.amount, gross)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="3">Total distributed</td><td class="num">${baht(distributed)}</td><td class="num">${pct(distributed, gross)}</td></tr></tfoot></table>`;
    drawStatement();
  }

  function drawStatement() {
    const s = ledger.statement($('#payee').value, period()[1]);
    $('#statement-rates').textContent = `Share = ${s.rates.standard}% of membership and CPA income + ${s.rates.ads}% of video ad income.`;
    $('#statement').innerHTML = `<table class="ex-table"><thead><tr><th>Month</th><th class="num">Membership &amp; CPA income</th><th class="num">Video ad income</th><th class="num">Share</th></tr></thead><tbody>
      ${s.rows.map((r) => `<tr><td>${r.month}</td><td class="num">${baht(r.standard)}</td><td class="num">${baht(r.ads)}</td><td class="num">${baht(r.share)}</td></tr>`).join('')}
      </tbody><tfoot><tr><td>Total</td><td class="num">${baht(ledger.sum(s.rows.map((r) => r.standard)))}</td><td class="num">${baht(ledger.sum(s.rows.map((r) => r.ads)))}</td><td class="num">${baht(s.payee.amount)}</td></tr></tfoot></table>`;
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

  $('#split').addEventListener('input', () => {
    const rules = { standard: {}, ads: {} };
    let outOfRange = false;
    $$('#split input').forEach((i) => {
      const value = Number(i.value);
      if (i.value === '' || value < 0 || value > 100) outOfRange = true;
      rules[i.dataset.kind][i.dataset.role] = value;
    });
    $('#split-ok').textContent = '';
    if (outOfRange) { $('#split-error').textContent = 'Each percentage must be between 0 and 100. Shares have not been changed.'; return; }
    if (!ledger.valid(rules)) {
      const bad = ['standard', 'ads'].filter((k) => ledger.sum(ledger.roles.map((r) => rules[k][r])) !== 100);
      $('#split-error').textContent = `Each column must total 100% (check: ${bad.map((k) => (k === 'ads' ? 'Video ads' : 'Memberships & CPA')).join(', ')}). Shares have not been changed.`;
      return;
    }
    $('#split-error').textContent = '';
    $('#split-ok').textContent = 'Split saved. Shares recalculated.';
    store.set('shares', rules);
    draw();
  });

  /* ----- Export ----- */
  const exporters = {
    income(range) {
      return [['Month'].concat(regions.map((r) => r.name), ['Total (THB)'])].concat(range.map((i) => {
        const values = regions.map((r) => ledger.income(r.id, [i]).total);
        return [months[i]].concat(values, [ledger.sum(values)]);
      }));
    },
    shares(range) {
      return [['Payee', 'Role', 'Area', 'Share (THB)']].concat(ledger.people(range).map((p) => [p.who, p.role, p.area, p.amount]));
    },
    members(range) {
      return [['Region', 'Members', 'Of which new demo sign-ups']].concat(regionRows(range).map((x) => [x.r.name, x.members.total, x.members.signups]));
    },
    statement(range) {
      const s = ledger.statement($('#payee').value, range);
      return [['Payee', s.payee.who, s.payee.role], ['Rates', `${s.rates.standard}% membership and CPA`, `${s.rates.ads}% video ads`], [], ['Month', 'Membership and CPA income (THB)', 'Video ad income (THB)', 'Share (THB)']]
        .concat(s.rows.map((r) => [r.month, r.standard, r.ads, r.share]), [['Total', '', '', s.payee.amount]]);
    },
  };
  $$('[data-export]').forEach((b) => b.addEventListener('click', () => {
    const [name, range] = period();
    reports.download(`${b.dataset.export}-${$('#period').value}`, [['Period', name], []].concat(exporters[b.dataset.export](range)));
  }));
  $('#print').addEventListener('click', () => window.print());

  /* ----- Video review ----- */
  let queue = [];
  function drawReview() {
    videos.visible().then((list) => {
      queue = list;
      $('#review').innerHTML = list.length ? `<table class="ex-table"><thead><tr><th>Title</th><th>Member</th><th>Region</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${list.map((v) => `<tr data-video="${v.id}"><td>${esc(v.title)}</td><td>${esc(v.ownerName)}</td><td>${region(v.region).name}</td><td>${videos.statusNames[v.status]}</td><td><div class="ex-row">
        ${['play', 'approved', 'rejected', 'remove'].map((a) => `<button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-act="${a}">${{ play: 'Play', approved: 'Approve', rejected: 'Reject', remove: 'Delete' }[a]}</button>`).join('')}</div></td></tr>`).join('')}</tbody></table>`
        : '<p>No videos are waiting.</p>';
    }).catch(() => { $('#review').innerHTML = '<p>Video storage is not available in this browser.</p>'; });
  }
  $('#review').addEventListener('click', (e) => {
    const button = e.target.closest('[data-act]');
    if (!button) return;
    const video = queue.find((v) => v.id === button.closest('[data-video]').dataset.video);
    const act = button.dataset.act;
    if (act === 'play') { videos.play(video); return; }
    if (act === 'remove') {
      const dialog = window.EX.modal(`<h3>Delete this video?</h3><p>“${esc(video.title)}” will be removed.</p><div class="ex-row"><button type="button" class="ex-btn ex-btn--ghost" data-close>Cancel</button><button type="button" class="ex-btn ex-btn--danger" data-yes>Delete</button></div>`);
      $('[data-yes]', dialog.body).addEventListener('click', () => videos.remove(video).then(() => { dialog.close(); toast('Video deleted.'); drawReview(); }).catch((err) => toast(err.message)));
      return;
    }
    videos.review(video.id, act).then(() => { toast(act === 'approved' ? 'Video approved.' : 'Video marked as not approved.'); drawReview(); }).catch((err) => toast(err.message));
  });

  const requests = window.EXCharity.visible();
  $('#charity-requests').innerHTML = requests.length ? `<table class="ex-table"><thead><tr><th>Reference</th><th>Date</th><th>Member</th><th>Location</th><th>Home country</th><th>Details</th></tr></thead><tbody>
    ${requests.map((r) => `<tr><td>${r.ref}</td><td>${r.date}</td><td>${esc(r.name)}</td><td>${r.region === 'other' ? 'Elsewhere' : region(r.region).name}</td><td>${esc(r.country)}</td><td>${esc(r.details)}</td></tr>`).join('')}</tbody></table>`
    : '<p>No demo requests in this tab.</p>';

  $('#tree').innerHTML = `<div class="ex-tree">
    <div class="ex-node ex-node--top"><strong>Expat International, LLC</strong>Parent company · IP and technology licence</div>
    <div class="ex-node ex-node--top"><strong>Thailand Master</strong>Country franchise holder</div>
    <div class="ex-branches">${districts.map((d) => `<div class="ex-branch"><div class="ex-node"><strong>${d.name.replace('District: ', '')}</strong>District Director</div>
      <div class="ex-leaves">${regions.filter((r) => r.district === d.id).map((r) => `<div class="ex-node"><strong>${r.name}</strong>Director</div>`).join('')}</div></div>`).join('')}</div></div>`;

  $('#period').addEventListener('change', draw);
  $('#payee').addEventListener('change', drawStatement);
  drawTrend();
  drawSplit();
  draw();
  drawReview();
});
