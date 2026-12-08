document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, esc, region } = window.EX;
  const { regions, updates } = window.EXData;
  const select = $('#region-select');

  select.innerHTML = regions.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  $('#region-cards').innerHTML = regions.map((r) =>
    `<button type="button" class="ex-region" data-region="${r.id}"><img src="assets/img/photos/region-${r.id}.jpg" alt=""><span>${r.name}<small>${r.tag}</small></span></button>`).join('');

  function show(id) {
    const r = region(id);
    store.set('region', r.id);
    select.value = r.id;
    $$('.ex-region').forEach((b) => b.setAttribute('aria-pressed', b.dataset.region === r.id));
    $('#region-info').innerHTML = `<span class="ex-chip ex-chip--warm">${r.tag}</span><h3 class="ex-mt">${r.name}</h3><p>${r.blurb}</p><ul class="ex-list">${r.points.map((p) => `<li>${p}</li>`).join('')}</ul><a class="ex-btn ex-btn--sm ex-mt" href="members.html?r=${r.id}">Browse ${r.name} listings</a>`;
    const items = store.get('updates', []).concat(updates).filter((u) => u.region === r.id).slice(0, 3);
    $('#region-updates').innerHTML = items.map((u) =>
      `<div class="ex-update"><strong>${esc(u.title)}</strong><small>${esc(u.date)} · ${r.director}</small><p>${esc(u.body)}</p></div>`).join('') || '<p>No updates yet.</p>';
  }

  $('#region-cards').addEventListener('click', (e) => {
    const card = e.target.closest('.ex-region');
    if (card) show(card.dataset.region);
  });
  select.addEventListener('change', () => show(select.value));
  $('#region-go').addEventListener('click', () => { show(select.value); $('#regions').scrollIntoView(); });
  show(store.get('region', 'huahin'));
});
