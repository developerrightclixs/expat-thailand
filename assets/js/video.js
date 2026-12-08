/* Sample player: timed scenes + captions. In production, replace with an HTML5/hosted video and WebVTT tracks. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$ } = window.EX;
  const { captions } = window.EXData;
  const names = window.EXI18n.names;
  const SEG = 6;
  const total = captions.en.length * SEG;
  const scenes = ['region-huahin', 'listing-00', 'market', 'listing-07', 'hero', 'region-huahin'];
  const voices = { en: 'en-US', th: 'th-TH', zh: 'zh-CN', es: 'es-ES', pt: 'pt-BR', ru: 'ru-RU' };
  const state = { time: 0, playing: false, lang: store.get('lang', 'en'), cc: true, voice: false, adSeen: false, index: -1 };
  let timer;

  const select = $('#caption-lang');
  select.innerHTML = Object.entries(names).map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
  select.value = state.lang;

  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const speech = window.speechSynthesis;

  function speak(text) {
    if (!speech) return;
    speech.cancel();
    if (!state.voice || !state.playing) return;
    const line = new SpeechSynthesisUtterance(text);
    line.lang = voices[state.lang];
    speech.speak(line);
  }

  function transcript() {
    $('#transcript').innerHTML = captions[state.lang].map((line, i) => `<button type="button" data-seek="${i}">${line}</button>`).join('');
  }

  function draw(force) {
    const i = Math.min(Math.floor(state.time / SEG), captions.en.length - 1);
    const changed = i !== state.index;
    state.index = i;
    $('#bar').style.width = `${(state.time / total) * 100}%`;
    $('#time').textContent = `${clock(state.time)} / ${clock(total)}`;
    $('#caption').innerHTML = state.cc ? `<span lang="${state.lang}">${captions[state.lang][i]}</span>` : '';
    if (changed) $('#scene').src = `assets/img/photos/${scenes[i]}.jpg`;
    $$('[data-seek]').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.seek) === i));
    if (changed || force) speak(captions[state.lang][i]);
  }

  function pause() {
    state.playing = false;
    clearInterval(timer);
    if (speech) speech.cancel();
    $('#play').textContent = '▶ Play';
    $('#bigplay').hidden = false;
  }

  function play() {
    $('#bigplay').hidden = true;
    if (!state.adSeen) { $('#ad').hidden = false; return; }
    if (state.time >= total) { state.time = 0; state.index = -1; }
    state.playing = true;
    $('#play').textContent = '❚❚ Pause';
    clearInterval(timer);
    timer = setInterval(() => {
      state.time = Math.min(state.time + 0.25, total);
      draw();
      if (state.time >= total) pause();
    }, 250);
    draw(true);
  }

  $('#play').addEventListener('click', () => (state.playing ? pause() : play()));
  $('#bigplay').addEventListener('click', play);
  $('#skip').addEventListener('click', () => { state.adSeen = true; $('#ad').hidden = true; play(); });
  $('#cc').addEventListener('click', (e) => { state.cc = !state.cc; e.currentTarget.setAttribute('aria-pressed', state.cc); draw(); });
  $('#voice').addEventListener('click', (e) => { state.voice = !state.voice; e.currentTarget.setAttribute('aria-pressed', state.voice); draw(true); });
  select.addEventListener('change', () => { state.lang = select.value; transcript(); draw(true); });
  document.addEventListener('ex:language', () => { select.value = state.lang = store.get('lang', 'en'); transcript(); draw(true); });
  $('#transcript').addEventListener('click', (e) => {
    const b = e.target.closest('[data-seek]');
    if (b) { state.time = Number(b.dataset.seek) * SEG; state.adSeen = true; $('#ad').hidden = true; draw(true); }
  });

  function seek(seconds) {
    state.time = Math.min(Math.max(seconds, 0), total);
    state.adSeen = true;
    $('#ad').hidden = true;
    draw(true);
  }
  $('#seek').addEventListener('click', (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    if (e.clientX) seek(((e.clientX - box.left) / box.width) * total);
  });
  $('#seek').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); seek(state.time + SEG); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); seek(state.time - SEG); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state.playing) pause(); });

  transcript();
  draw();
});
