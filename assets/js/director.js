document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const auth = window.EXAuth;
  if (!auth.can('director.dashboard')) return;
  const { store, $, esc, baht, region, toast, modal } = window.EX;
  const data = window.EXData;
  const ledger = window.EXLedger;
  const reports = window.EXReports;
  const select = $('#region');
  const form = $('#update-form');
  const all = ledger.all;
  const session = auth.session();
  const isDirector = session.role === 'director';
  let editing = null;

  /* A Director only ever gets their own region; HQ may switch. */
  const allowed = data.regions.filter((r) => !isDirector || r.id === session.region);
  select.innerHTML = allowed.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  select.value = isDirector ? session.region : store.get('region', 'huahin');
  if (!select.value) select.value = allowed[0].id;
  select.disabled = isDirector;
  const current = () => (isDirector ? session.region : select.value);

  function table(heads, rows, empty) {
    if (!rows.length) return `<p>${empty}</p>`;
    return `<table class="ex-table"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  /* Updates posted in this browser, each with an id so it can be edited or removed. */
  function posted() {
    const list = store.get('updates', []);
    if (list.some((u) => !u.id)) {
      list.forEach((u, i) => { if (!u.id) u.id = `update-old-${i}`; });
      store.set('updates', list);
    }
    return list;
  }

  function drawUpdates(id) {
    const items = posted().concat(data.updates).filter((u) => u.region === id);
    $('#updates').innerHTML = items.map((u) => `<div class="ex-update ex-update--boxed"><strong>${esc(u.title)}</strong><small>${esc(u.date)}${u.id ? '' : ' · sample (read only)'}</small><p>${esc(u.body)}</p>
      ${u.id ? `<div class="ex-row ex-mt"><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-edit="${esc(u.id)}">Edit</button><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-delete="${esc(u.id)}">Delete</button></div>` : ''}</div>`).join('') || '<p>No updates yet.</p>';
  }

  function stopEditing() {
    editing = null;
    form.reset();
    $('#update-error').textContent = '';
    $('#form-title').textContent = 'Post local update';
    $('#publish').textContent = 'Publish update';
    $('#cancel-edit').hidden = true;
  }

  function draw() {
    const r = region(current());
    const s = data.series[r.id];
    const signups = store.get('signups', []).filter((m) => m.region === r.id);
    $('#title').textContent = `${r.name} — Director dashboard`;
    $('#subtitle').textContent = isDirector ? `${r.director}. You see your own region only.` : `${r.director}. Viewing as HQ: you can switch region.`;

    $('#kpis').innerHTML = [
      ['Members', ledger.members(r.id, all).total.toLocaleString('en-US'), `+${s.joined[11] + signups.length} this month`],
      ['Income (December)', baht(ledger.income(r.id, [11]).total), 'All sources'],
      ['Income (year)', baht(ledger.income(r.id, all).total), 'All sources'],
      ['My share (year)', baht(ledger.statement(`director-${r.id}`, all).payee.amount), 'Illustrative split'],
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

    const st = ledger.statement(`director-${r.id}`, all);
    $('#rates').textContent = `Share = ${st.rates.standard}% of membership and CPA income + ${st.rates.ads}% of video ad income (illustrative, not agreed terms). No money is transferred.`;
    $('#statement').innerHTML = `<table class="ex-table"><thead><tr><th>Month</th><th class="num">Membership &amp; CPA</th><th class="num">Video ads</th><th class="num">My share</th></tr></thead><tbody>${st.rows.map((x) => `<tr><td>${x.month}</td><td class="num">${baht(x.standard)}</td><td class="num">${baht(x.ads)}</td><td class="num">${baht(x.share)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Year</td><td></td><td></td><td class="num">${baht(st.payee.amount)}</td></tr></tfoot></table>`;
    drawUpdates(r.id);
  }

  select.addEventListener('change', () => { store.set('region', select.value); stopEditing(); draw(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!auth.can('director.dashboard')) { location.replace(auth.loginUrl('expired', 'dashboard-director.html')); return; }
    const f = new FormData(form);
    const title = f.get('title').trim();
    const body = f.get('body').trim();
    if (!title || !body) { $('#update-error').textContent = 'Add a headline and a short update.'; return; }
    if (title.length < 3 || body.length < 3) { $('#update-error').textContent = 'The headline and update need at least 3 characters.'; return; }
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const list = posted();
    const index = list.findIndex((u) => u.id === editing && u.region === current());
    if (index >= 0) list[index] = Object.assign(list[index], { title, body, date });
    else list.unshift({ id: `update-${Date.now()}`, region: current(), title, body, date });
    store.set('updates', list.slice(0, 20));
    const message = index >= 0 ? 'Update saved.' : `Published to the ${region(current()).name} page.`;
    stopEditing();
    drawUpdates(current());
    toast(message);
  });
  $('#cancel-edit').addEventListener('click', stopEditing);

  $('#updates').addEventListener('click', (e) => {
    const button = e.target.closest('[data-edit], [data-delete]');
    if (!button) return;
    const id = button.dataset.edit || button.dataset.delete;
    const item = posted().find((u) => u.id === id && u.region === current());
    if (!item) return;
    if (button.dataset.edit) {
      editing = id;
      form.elements.title.value = item.title;
      form.elements.body.value = item.body;
      $('#form-title').textContent = 'Edit local update';
      $('#publish').textContent = 'Save changes';
      $('#cancel-edit').hidden = false;
      form.elements.title.focus();
      return;
    }
    const dialog = modal(`<h3>Delete this update?</h3><p>“${esc(item.title)}” will be removed from the public page.</p><div class="ex-row"><button type="button" class="ex-btn ex-btn--ghost" data-close>Cancel</button><button type="button" class="ex-btn ex-btn--danger" data-yes>Delete</button></div>`);
    $('[data-yes]', dialog.body).addEventListener('click', () => {
      store.set('updates', posted().filter((u) => u.id !== id));
      if (editing === id) stopEditing();
      dialog.close();
      drawUpdates(current());
      toast('Update deleted.');
    });
  });

  $('#export-statement').addEventListener('click', () => {
    const st = ledger.statement(`director-${current()}`, all);
    reports.download(`${current()}-share-statement`, [['Payee', st.payee.who, st.payee.area], [], ['Month', 'Membership and CPA income (THB)', 'Video ad income (THB)', 'Share (THB)']]
      .concat(st.rows.map((x) => [x.month, x.standard, x.ads, x.share]), [['Total', '', '', st.payee.amount]]));
  });
  $('#export-income').addEventListener('click', () => {
    const s = data.series[current()];
    reports.download(`${current()}-income`, [['Month', 'Memberships (THB)', 'Video ads (THB)', 'CPA services (THB)', 'Members']]
      .concat(data.months.map((m, i) => [m, s.membership[i], s.ads[i], s.cpa[i], s.members[i]])));
  });
  $('#print').addEventListener('click', () => window.print());
  draw();
});
