/* Draws member-submitted video cards (Members Area and video library). */
window.EXMemberVideos = (function () {
  'use strict';
  const { $, esc, region, modal, toast } = window.EX;
  const videos = window.EXVideoStore;

  const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '');

  function confirmDelete(video, after) {
    const dialog = modal(`<h3>Delete this video?</h3><p>“${esc(video.title)}” will be removed from this browser.</p>
      <div class="ex-row"><button type="button" class="ex-btn ex-btn--ghost" data-close>Cancel</button><button type="button" class="ex-btn ex-btn--danger" data-yes>Delete</button></div>`);
    $('[data-yes]', dialog.body).addEventListener('click', () => {
      videos.remove(video).then(() => { dialog.close(); toast('Video deleted.'); after(); }).catch((e) => toast(e.message));
    });
  }

  function mount(host, options) {
    const opts = options || {};
    function draw() {
      return videos.visible().then((list) => {
        const found = list.filter((v) => !opts.filter || opts.filter(v));
        host.innerHTML = found.map((v) => `<article class="ex-card ex-listing" data-video="${v.id}">
          <div class="ex-listing__art ex-listing__art--icon">▶</div>
          <div class="ex-listing__body"><span class="ex-chip${v.status === 'approved' ? '' : ' ex-chip--warm'}">${videos.statusNames[v.status]}</span>
          <h3>${esc(v.title)}</h3><p>${esc(v.description)}</p><p><small>${esc(v.ownerName)} · ${region(v.region).name} ${clock(v.duration)}</small></p>
          <div class="ex-row"><button type="button" class="ex-btn ex-btn--sm" data-act="play">Play</button>
          ${videos.owns(v) ? '<button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-act="edit">Edit</button><button type="button" class="ex-btn ex-btn--sm ex-btn--ghost" data-act="delete">Delete</button>' : ''}</div></div></article>`).join('')
          || '<p>No member videos yet. Videos you submit appear here, marked “Pending review” until HQ approves them.</p>';
        host.onclick = (e) => {
          const button = e.target.closest('[data-act]');
          if (!button) return;
          const video = found.find((v) => v.id === button.closest('[data-video]').dataset.video);
          if (button.dataset.act === 'play') videos.play(video);
          if (button.dataset.act === 'edit') videos.openForm(draw, video);
          if (button.dataset.act === 'delete') confirmDelete(video, draw);
        };
      }).catch(() => { host.innerHTML = '<p class="ex-error">Videos cannot be stored or read in this browser (private windows may block this).</p>'; });
    }
    draw();
    return draw;
  }

  return { mount };
})();
