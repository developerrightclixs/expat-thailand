/* Assistance requests are sensitive: the demo keeps them in sessionStorage only (cleared when the tab closes).
 * Live site: encrypted server storage, restricted reviewers, retention policy, PDPA consent. */
window.EXCharity = (function () {
  'use strict';
  const KEY = 'ex_charity';
  const all = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  /* A member sees their own requests; HQ sees all; nobody else sees any. */
  const visible = () => {
    const s = window.EXAuth.session();
    if (!s) return [];
    return all().filter((r) => s.role === 'hq' || r.ownerId === s.id);
  };
  function add(values) {
    const s = window.EXAuth.session();
    if (!window.EXAuth.can('charity.request')) return null;
    const record = Object.assign({}, values, {
      ref: `REP-DEMO-${String(all().length + 1).padStart(4, '0')}`, ownerId: s.id, name: s.name, date: new Date().toISOString().slice(0, 10),
    });
    try { sessionStorage.setItem(KEY, JSON.stringify(all().concat([record]).slice(-20))); } catch (e) { return null; }
    return record;
  }
  return { visible, add };
})();

document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const area = document.getElementById('request-area');
  if (!area) return; // the HQ dashboard only needs EXCharity
  const { $, esc, region, toast } = window.EX;
  const { regions } = window.EXData;
  const forms = window.EXForms;
  const auth = window.EXAuth;
  const charity = window.EXCharity;

  const fields = [
    { name: 'region', label: 'Where you are in Thailand', type: 'select', required: true, options: [['', 'Choose…']].concat(regions.map((r) => [r.id, r.name]), [['other', 'Elsewhere in Thailand']]) },
    { name: 'country', label: 'Home country', required: true, min: 2, max: 60 },
    { name: 'contact', label: 'Email or phone for a reply', required: true, max: 80, pattern: /^(\S+@\S+\.\S+|\+?[\d\s()-]{7,})$/, patternMessage: 'Enter a valid email address or phone number.' },
    { name: 'details', label: 'What assistance do you need?', type: 'textarea', required: true, min: 20, max: 1000 },
    { name: 'consent', label: 'I understand this is a demonstration and no request is actually sent.', type: 'checkbox', required: true },
  ];
  const place = (id) => (id === 'other' ? 'Elsewhere in Thailand' : region(id).name);

  function drawList() {
    const list = charity.visible();
    $('#my-requests').innerHTML = list.length
      ? `<h3 class="ex-mt">${auth.session().role === 'hq' ? 'Requests in this tab' : 'Your demo requests'}</h3>${list.map((r) => `<div class="ex-update ex-update--boxed"><strong>${r.ref}</strong><small>${r.date} · ${place(r.region)} → ${esc(r.country)} · Not sent (demo)</small><p>${esc(r.details)}</p></div>`).join('')}`
      : '';
  }

  if (!auth.can('charity.request')) {
    area.innerHTML = '<p>Requests can be made from a member account. Staff accounts can read this page only.</p>';
  } else {
    area.innerHTML = `<form class="ex-card" id="charity-form" novalidate>${forms.render(fields, { region: auth.session().region })}<p class="ex-error" role="alert" data-general></p><p class="ex-success-text" role="status" data-ok></p><button class="ex-btn ex-btn--block">Submit request (demo)</button></form>`;
    const form = $('#charity-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      $('[data-ok]', form).textContent = '';
      $('[data-general]', form).textContent = '';
      const { values, ok } = forms.read(form, fields);
      if (!ok) return;
      delete values.consent;
      const record = charity.add(values);
      if (!record) { $('[data-general]', form).textContent = 'The request could not be saved. Please sign in again.'; return; }
      form.reset();
      $('[data-ok]', form).textContent = `Demo request ${record.ref} recorded. Nothing was sent.`;
      toast('Demo request recorded.');
      drawList();
    });
  }
  drawList();
});
