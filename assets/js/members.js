document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, esc, region, icon, modal, toast } = window.EX;
  const { regions, categories } = window.EXData;
  const auth = window.EXAuth;
  const posts = window.EXPosts;
  const forms = window.EXForms;

  const sections = categories.concat([
    { id: 'employment', name: 'Employment', icon: 'briefcase' },
    { id: 'social', name: 'Social network', icon: 'user' },
    { id: 'videos', name: 'Member videos', icon: 'video' },
  ]);
  const section = (id) => sections.find((s) => s.id === id);
  const query = new URLSearchParams(location.search);
  const state = {
    cat: section(query.get('c')) ? query.get('c') : 'rentals',
    region: query.get('r') || store.get('region', 'huahin'),
    term: '',
    type: '',
    mine: false,
  };

  $('#cats').innerHTML = sections.map((c) => `<button type="button" class="ex-filter" data-cat="${c.id}">${c.name}</button>`).join('');
  $('#region-filter').innerHTML = '<option value="all">All regions</option>' + regions.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
  $('#region-filter').value = state.region;
  if (!$('#region-filter').value) $('#region-filter').value = state.region = 'all';
  $('#type-filter').innerHTML = '<option value="">Buy, sell and trade</option>' + posts.classifiedTypes.map((t) => `<option value="${t}">${t}</option>`).join('');

  const art = (post) => (post.image
    ? `<div class="ex-listing__art"><img src="${post.image}" alt="" loading="lazy"></div>`
    : `<div class="ex-listing__art ex-listing__art--icon">${icon(section(post.category).icon)}</div>`);

  function draw() {
    if (!auth.can('members.view')) return;
    $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
    const isVideos = state.cat === 'videos';
    $('#type-filter').hidden = state.cat !== 'classifieds';
    $('#mine-wrap').hidden = !auth.can('posts.write');
    const canAdd = auth.can(isVideos ? 'videos.submit' : 'posts.write');
    $('#new-post').hidden = !canAdd;
    $('#new-post').textContent = isVideos ? '+ Submit a video' : state.cat === 'social' ? '+ New social post' : '+ New post';

    const matches = (p, text) => (state.region === 'all' || p.region === state.region)
      && text.toLowerCase().includes(state.term)
      && (!state.mine || p.ownerId === auth.session().id);

    $('#listings').hidden = isVideos;
    $('#member-video-list').hidden = !isVideos;
    if (isVideos) {
      window.EXMemberVideos.mount($('#member-video-list'), { filter: (v) => matches(v, v.title + v.description) });
      return;
    }
    $('#listings').onclick = onCard;
    const found = posts.all().filter((p) => p.category === state.cat && matches(p, p.title + p.text)
      && (state.cat !== 'classifieds' || !state.type || p.type === state.type));
    $('#listings').innerHTML = found.map((p) => `<article class="ex-card ex-card--hover ex-listing">
      ${art(p)}
      <div class="ex-listing__body"><div class="ex-chips"><span class="ex-chip">${region(p.region).name}</span>${p.type ? `<span class="ex-chip ex-chip--warm">${esc(p.type)}</span>` : ''}${posts.owns(p) ? '<span class="ex-chip ex-chip--warm">Your post</span>' : ''}</div>
      <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>
      <span class="ex-listing__price">${esc(p.price || '')}</span>
      <div class="ex-row"><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-id="${p.id}">View details</button>
      ${posts.owns(p) ? `<button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-edit="${p.id}">Edit</button><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-delete="${p.id}">Delete</button>` : ''}</div></div></article>`).join('')
      || '<p>Nothing matches. Try another region or search term.</p>';
  }

  /* ----- Details and messages ----- */
  function openDetails(post) {
    const social = post.category === 'social';
    const list = posts.messages(post);
    const own = posts.owns(post);
    const thread = list.length
      ? `<h4>${social ? 'Replies' : own ? 'Messages received' : 'Your messages'}</h4>${list.map((m) => `<div class="ex-update ex-update--boxed"><strong>${esc(m.from)}</strong><small>${esc(m.date)}</small><p>${esc(m.text)}</p></div>`).join('')}`
      : '';
    const label = social ? 'Your reply' : post.category === 'employment' ? 'Message to the advertiser' : 'Message to the lister';
    let action = '';
    if (!auth.can('posts.contact')) action = '<p class="ex-note">Messaging is available to paid members.</p>';
    else if (!own || social) {
      action = `<form novalidate>${forms.render([{ name: 'message', label, type: 'textarea', max: 500 }], { message: social ? '' : 'Hello, is this still available?' })}
        <button class="ex-btn ex-btn--block">${social ? 'Post reply' : 'Send message (demo)'}</button></form>`;
    }
    const dialog = modal(`<span class="ex-chip">${region(post.region).name}</span><h3 class="ex-mt">${esc(post.title)}</h3><p>${esc(post.text)}</p>
      ${post.price ? `<p class="ex-price">${esc(post.price)}</p>` : ''}<p><small>Posted by ${esc(post.author)}</small></p>${thread}${action}`);
    const form = $('form', dialog.body);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fields = [{ name: 'message', label: 'Message', required: true, min: 2 }];
      const { values, ok } = forms.read(form, fields);
      if (!ok) return;
      const result = posts.send(post, values.message);
      if (result.error) { toast(result.error); return; }
      dialog.close();
      toast(social ? 'Reply posted.' : 'Message saved in the demo. Nothing was emailed.');
    });
  }

  /* ----- Create and edit ----- */
  function openForm(post) {
    const category = post ? post.category : state.cat;
    const fields = [
      { name: 'title', label: 'Title', required: true, min: 5, max: 80 },
      { name: 'region', label: 'Region', type: 'select', options: regions.map((r) => [r.id, r.name]), required: true },
    ];
    if (category === 'classifieds') fields.push({ name: 'type', label: 'Type', type: 'select', required: true, options: [['', 'Choose…']].concat(posts.classifiedTypes.map((t) => [t, t])) });
    if (category !== 'social') fields.push({ name: 'price', label: category === 'employment' ? 'Pay or terms' : 'Price', max: 40 });
    fields.push({ name: 'text', label: 'Description', type: 'textarea', required: true, min: 10, max: 500 });

    const home = state.region !== 'all' ? state.region : auth.session().region;
    const dialog = modal(`<h3>${post ? 'Edit' : 'New'} — ${section(category).name}</h3>
      <form novalidate>${forms.render(fields, post || { region: home })}<p class="ex-error" role="alert" data-general></p>
      <button class="ex-btn ex-btn--block">${post ? 'Save changes' : 'Publish'}</button></form>`);
    const form = $('form', dialog.body);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { values, ok } = forms.read(form, fields);
      if (!ok) return;
      const result = posts.save(Object.assign({ category, type: '', price: '' }, values), post && post.id);
      if (result.error) { $('[data-general]', form).textContent = result.error; return; }
      dialog.close();
      state.region = values.region;
      state.type = '';
      state.term = '';
      $('#region-filter').value = values.region;
      $('#type-filter').value = '';
      $('#search').value = '';
      draw();
      toast(post ? 'Changes saved.' : 'Your post is published.');
    });
  }

  function confirmDelete(post) {
    const dialog = modal(`<h3>Delete this post?</h3><p>“${esc(post.title)}” and its messages will be removed.</p>
      <div class="ex-row"><button type="button" class="ex-btn ex-btn--ghost" data-close>Cancel</button><button type="button" class="ex-btn ex-btn--danger" data-yes>Delete</button></div>`);
    $('[data-yes]', dialog.body).addEventListener('click', () => {
      const result = posts.remove(post.id);
      dialog.close();
      draw();
      toast(result.error || 'Post deleted.');
    });
  }

  function onCard(e) {
    const button = e.target.closest('[data-id], [data-edit], [data-delete]');
    if (!button) return;
    const { id, edit } = button.dataset;
    const post = posts.find(id || edit || button.dataset.delete);
    if (!post) return;
    if (id) openDetails(post);
    else if (edit) openForm(post);
    else confirmDelete(post);
  }

  function gate() {
    const session = auth.session();
    const allowed = auth.can('members.view');
    $('#gate').hidden = allowed;
    $('#area').hidden = !allowed;
    if (!allowed) $('#listings').innerHTML = $('#member-video-list').innerHTML = '';
    $('#member-greeting').textContent = allowed
      ? `Welcome, ${session.name}.${session.region ? ` Your home region is ${region(session.region).name}.` : ''}`
      : 'Local listings and resources for each of the five regions.';
    const note = {
      trial: 'Free-trial preview: you can browse. Posting, messaging and video submission need a paid plan.',
      director: 'Staff view: read only.',
      hq: 'Staff view: read only. Review submitted videos on the HQ dashboard.',
    }[session && session.role];
    $('#role-note').textContent = note || '';
    $('#role-note').hidden = !note;
    window.EX.showSession();
    draw();
  }

  $('#demo-enter').addEventListener('click', () => { auth.signIn(auth.accounts()[0]); gate(); });
  $('#demo-leave').addEventListener('click', () => { auth.signOut(); state.mine = false; $('#mine').checked = false; gate(); });
  $('#cats').addEventListener('click', (e) => { if (e.target.dataset.cat) { state.cat = e.target.dataset.cat; draw(); } });
  $('#region-filter').addEventListener('change', (e) => { state.region = e.target.value; draw(); });
  $('#type-filter').addEventListener('change', (e) => { state.type = e.target.value; draw(); });
  $('#mine').addEventListener('change', (e) => { state.mine = e.target.checked; draw(); });
  $('#search').addEventListener('input', (e) => { state.term = e.target.value.trim().toLowerCase(); draw(); });
  $('#new-post').addEventListener('click', () => {
    if (state.cat === 'videos') window.EXVideoStore.openForm(draw);
    else openForm();
  });

  gate();
});
