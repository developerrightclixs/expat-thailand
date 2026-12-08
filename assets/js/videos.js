document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { $, $$, toast } = window.EX;
  const { videos } = window.EXData;
  const topics = ['All'].concat([...new Set(videos.map((v) => v.topic))]);

  function draw(topic) {
    $$('[data-topic]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.topic === topic));
    $('#videos').innerHTML = videos.filter((v) => topic === 'All' || v.topic === topic).map((v) =>
      `<a class="ex-card ex-card--hover ex-video-card" href="${v.ready ? 'video.html' : '#'}"${v.ready ? '' : ' data-soon'}>
        <div class="ex-thumb"><img src="assets/img/photos/${v.art}.jpg" alt=""></div>
        <div><span class="ex-chip${v.ready ? ' ex-chip--warm' : ''}">${v.ready ? 'Sample ready' : v.topic}</span><h3 class="ex-mt">${v.title}</h3><p>${v.len} · EN TH 中文 ES PT RU</p></div></a>`).join('');
  }

  $('#topics').innerHTML = topics.map((x) => `<button type="button" class="ex-filter" data-topic="${x}">${x}</button>`).join('');
  $('#topics').addEventListener('click', (e) => { if (e.target.dataset.topic) draw(e.target.dataset.topic); });
  $('#videos').addEventListener('click', (e) => {
    if (e.target.closest('[data-soon]')) { e.preventDefault(); toast('This video is a placeholder. Open "Cost of living in Hua Hin" for the sample.'); }
  });
  draw('All');

  const auth = window.EXAuth;
  let refresh = null;
  if (auth.can('members.view')) refresh = window.EXMemberVideos.mount($('#member-videos'));
  else $('#member-videos').innerHTML = '<p>Sign in as a member to watch member videos. <a href="login.html?reason=signin&next=videos.html">Sign in (demo)</a></p>';
  $('#submit-video').addEventListener('click', () => {
    if (auth.can('videos.submit')) window.EXVideoStore.openForm(refresh);
    else if (auth.session()) toast('Only paid members can submit videos.');
    else location.href = auth.loginUrl('signin', 'videos.html');
  });
});
