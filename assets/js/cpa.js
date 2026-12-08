document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, esc, region, modal } = window.EX;
  const { regions } = window.EXData;
  const form = $('#booking');
  let slot = '';

  $('#cpa-region').innerHTML = regions.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  $('#cpa-region').value = store.get('region', 'huahin');
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  $('#cpa-date').min = $('#cpa-date').value = iso(tomorrow);

  $('#slots').innerHTML = ['09:00', '10:30', '13:00', '14:30', '16:00'].map((s) => `<button type="button" class="ex-filter" aria-pressed="false" data-slot="${s}">${s}</button>`).join('');
  $('#slots').addEventListener('click', (e) => {
    if (!e.target.dataset.slot) return;
    slot = e.target.dataset.slot;
    $$('[data-slot]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.slot === slot));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const booking = { service: f.get('service'), region: f.get('region'), date: f.get('date'), time: slot, name: f.get('name').trim(), language: f.get('language') };
    if (!booking.date || !booking.time || !booking.name) {
      $('#booking-error').textContent = 'Please choose a date and time and enter a sample name.';
      return;
    }
    if (booking.date < iso(tomorrow)) {
      $('#booking-error').textContent = 'Please choose a date from tomorrow onwards.';
      return;
    }
    $('#booking-error').textContent = '';
    store.set('bookings', [booking].concat(store.get('bookings', [])).slice(0, 20));
    modal(`<div class="ex-center"><div class="ex-success">✓</div><h3>Appointment requested</h3>
      <p>${esc(booking.service)}<br><strong>${esc(booking.date)} at ${booking.time}</strong><br>${region(booking.region).name} · ${esc(booking.language)}</p>
      <p class="ex-note">Demo only. This booking now appears on the Regional Director dashboard.</p>
      <button type="button" class="ex-btn ex-btn--block" data-close>Done</button></div>`);
    form.reset();
    slot = '';
    $$('[data-slot]').forEach((b) => b.setAttribute('aria-pressed', false));
    $('#cpa-region').value = booking.region;
    $('#cpa-date').value = iso(tomorrow);
  });
});
