/* Member video submissions. Files are kept in this browser's IndexedDB: nothing is uploaded anywhere.
 * Live site: upload to server or video host, virus/format checks, moderation, captions and translation. */
window.EXVideoStore = (function () {
  'use strict';
  const { $, esc, region, modal, toast } = window.EX;
  const { regions } = window.EXData;
  const auth = window.EXAuth;
  const MAX_BYTES = 100 * 1024 * 1024; // prototype limit, not a client requirement
  const topics = ['Expat adventures', 'Living', 'Visa', 'Money', 'Health', 'Safety', 'Culture'];
  const statusNames = { pending: 'Pending review', approved: 'Approved', rejected: 'Not approved' };

  function open() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error('This browser cannot store videos.')); return; }
      const request = indexedDB.open('ex_demo_videos', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('videos', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  function run(mode, action) {
    return open().then((db) => new Promise((resolve, reject) => {
      const tx = db.transaction('videos', mode);
      const request = action(tx.objectStore('videos'));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    }));
  }

  const everything = () => run('readonly', (s) => s.getAll());
  const owns = (video) => {
    const s = auth.session();
    return !!s && auth.can('videos.submit') && video.ownerId === s.id;
  };
  /* Approved videos are visible to members; others only to their owner and HQ. */
  const visible = () => everything().then((list) => list
    .filter((v) => auth.can('members.view') && (v.status === 'approved' || owns(v) || auth.can('videos.review')))
    .sort((a, b) => b.created - a.created));

  function review(id, status) {
    if (!auth.can('videos.review') || !statusNames[status]) return Promise.reject(new Error('Not allowed.'));
    return everything().then((list) => {
      const video = list.find((v) => v.id === id);
      if (!video) throw new Error('Video not found.');
      return run('readwrite', (s) => s.put(Object.assign(video, { status })));
    });
  }
  function remove(video) {
    if (!owns(video) && !auth.can('videos.review')) return Promise.reject(new Error('Not allowed.'));
    return run('readwrite', (s) => s.delete(video.id));
  }

  /* Confirms the browser can actually decode the file, and returns its length in seconds. */
  function probe(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const el = document.createElement('video');
      const done = (fn, value) => { clearTimeout(timer); el.removeAttribute('src'); URL.revokeObjectURL(url); fn(value); };
      const fail = () => done(reject, new Error('This file cannot be played. Please choose a valid MP4 or WebM video.'));
      const timer = setTimeout(fail, 10000);
      el.preload = 'metadata';
      el.onloadedmetadata = () => (el.videoWidth ? done(resolve, el.duration) : fail());
      el.onerror = fail;
      el.src = url;
    });
  }

  function play(video) {
    const url = URL.createObjectURL(video.blob);
    const dialog = modal(`<h3>${esc(video.title)}</h3><video class="ex-video-el" controls playsinline autoplay muted></video>
      <p class="ex-mt">${esc(video.description)}</p><p><small>By ${esc(video.ownerName)} · ${region(video.region).name} · ${esc(video.topic)}</small></p>
      <p class="ex-error" role="alert"></p>`, () => URL.revokeObjectURL(url));
    const el = $('video', dialog.body);
    el.onerror = () => { $('.ex-error', dialog.body).textContent = 'This video could not be played in your browser.'; };
    el.src = url;
  }

  /* Submission and edit form. */
  function openForm(onSaved, existing) {
    if (!auth.can('videos.submit')) { toast('Only paid members can submit videos.'); return; }
    const fields = [
      { name: 'title', label: 'Title', required: true, min: 5, max: 80 },
      { name: 'topic', label: 'Topic', type: 'select', options: topics.map((t) => [t, t]), required: true },
      { name: 'region', label: 'Region', type: 'select', options: regions.map((r) => [r.id, r.name]), required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true, min: 10, max: 400 },
    ];
    if (!existing) {
      fields.push(
        { name: 'file', label: 'Video file', type: 'file', accept: 'video/mp4,video/webm,.mp4,.webm', required: true, hint: 'MP4 or WebM, up to 100 MB. It stays in this browser only.' },
        { name: 'rights', label: 'I filmed this or hold the rights to it.', type: 'checkbox', required: true },
        { name: 'music', label: 'It contains no copyrighted music.', type: 'checkbox', required: true },
        { name: 'human', label: 'It is not AI-generated.', type: 'checkbox', required: true },
        { name: 'sponsor', label: 'It is not sponsored by any business shown in it.', type: 'checkbox', required: true },
        { name: 'terms', label: 'I understand published videos are intended to belong to the parent company (final terms to be confirmed).', type: 'checkbox', required: true },
      );
    }
    const session = auth.session();
    const dialog = modal(`<h3>${existing ? 'Edit video details' : 'Submit a video'}</h3>
      <form novalidate>${window.EXForms.render(fields, existing || { region: session.region })}
      <p class="ex-error" role="alert" data-general></p>
      <button class="ex-btn ex-btn--block">${existing ? 'Save changes' : 'Submit for review'}</button></form>`);
    const form = $('form', dialog.body);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { values, ok } = window.EXForms.read(form, fields);
      const general = $('[data-general]', form);
      const button = $('button', form);
      general.textContent = '';
      if (!ok) return;
      const file = values.file;
      if (file && !/\.(mp4|webm)$/i.test(file.name)) { general.textContent = 'Only MP4 or WebM files are accepted.'; return; }
      if (file && file.size > MAX_BYTES) { general.textContent = 'The file is larger than 100 MB.'; return; }
      button.disabled = true;
      const details = { title: values.title, topic: values.topic, region: values.region, description: values.description };
      const work = existing
        ? Promise.resolve(Object.assign({}, existing, details, { status: 'pending' }))
        : probe(file).then((duration) => Object.assign(details, {
          id: `video-${Date.now()}`, ownerId: session.id, ownerName: session.name, status: 'pending', created: Date.now(), duration, size: file.size, blob: file,
        }));
      work.then((record) => {
        if (!owns(record)) throw new Error('Your session ended. Please sign in again.');
        return run('readwrite', (s) => s.put(record));
      }).then(() => {
        dialog.close();
        toast(existing ? 'Saved. The video is pending review again.' : 'Video submitted for HQ review.');
        if (onSaved) onSaved();
      }).catch((error) => {
        button.disabled = false;
        general.textContent = error && error.name === 'QuotaExceededError' ? 'This browser has no room for that file.' : (error && error.message) || 'The video could not be saved.';
      });
    });
  }

  return { topics, statusNames, MAX_BYTES, visible, owns, review, remove, play, openForm };
})();
