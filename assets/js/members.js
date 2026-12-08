document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, esc, region, modal } = window.EX;
  const { regions, categories, listings } = window.EXData;
  const query = new URLSearchParams(location.search);
  const state = {
    cat: categories.some((c) => c.id === query.get('c')) ? query.get('c') : 'rentals',
    region: query.get('r') || store.get('region', 'huahin'),
    term: '',
  };

  $('#cats').innerHTML = categories.map((c) => `<button type="button" class="ex-filter" data-cat="${c.id}">${c.name}</button>`).join('');
  $('#region-filter').innerHTML = '<option value="all">All regions</option>' + regions.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  $('#region-filter').value = state.region;
  if (!$('#region-filter').value) $('#region-filter').value = state.region = 'all';

  function draw() {
    $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
    const found = listings
      .map((l, id) => ({ id, cat: l[0], region: l[1], title: l[2], price: l[3], text: l[4] }))
      .filter((l) => l.cat === state.cat && (state.region === 'all' || l.region === state.region) && (l.title + l.text).toLowerCase().includes(state.term));
    $('#listings').innerHTML = found.map((l) => `<article class="ex-card ex-card--hover ex-listing">
      <div class="ex-listing__art"><img src="assets/img/photos/listing-${String(l.id).padStart(2, '0')}.jpg" alt="" loading="lazy"></div>
      <div class="ex-listing__body"><span class="ex-chip">${region(l.region).name}</span><h3>${l.title}</h3><p>${l.text}</p>
      <span class="ex-listing__price">${l.price}</span><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-id="${l.id}">View details</button></div></article>`).join('')
      || '<p>No sample listings match. Try another region or search term.</p>';
  }

  function gate() {
    const member = store.get('member', null);
    $('#gate').hidden = !!member;
    $('#area').hidden = !member;
    $('#member-greeting').textContent = member
      ? `Welcome, ${member.name}. Your home region is ${region(member.region).name}.`
      : 'Local listings and resources for each of the five regions.';
  }

  $('#demo-enter').addEventListener('click', () => { store.set('member', { name: 'Demo Member', region: 'huahin', plan: '12 months' }); gate(); });
  $('#demo-leave').addEventListener('click', () => { store.set('member', null); gate(); });
  $('#cats').addEventListener('click', (e) => { if (e.target.dataset.cat) { state.cat = e.target.dataset.cat; draw(); } });
  $('#region-filter').addEventListener('change', (e) => { state.region = e.target.value; draw(); });
  $('#search').addEventListener('input', (e) => { state.term = e.target.value.trim().toLowerCase(); draw(); });
  $('#listings').addEventListener('click', (e) => {
    const button = e.target.closest('[data-id]');
    if (!button) return;
    const [, regionId, title, price, text] = listings[button.dataset.id];
    const dialog = modal(`<span class="ex-chip">${region(regionId).name}</span><h3 class="ex-mt">${esc(title)}</h3><p>${esc(text)}</p><p class="ex-price">${price}</p>
      <label class="ex-field"><span>Message to the lister</span><textarea class="ex-input">Hello, is this still available?</textarea></label>
      <button type="button" class="ex-btn ex-btn--block" data-send>Send message (demo)</button>`);
    $('[data-send]', dialog.body).addEventListener('click', () => { dialog.close(); window.EX.toast('Demo only: no message was sent.'); });
  });

  gate();
  draw();
});
