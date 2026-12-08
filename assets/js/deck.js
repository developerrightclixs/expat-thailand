(function () {
  'use strict';
  const slides = Array.from(document.querySelectorAll('.slide'));
  let index = Math.min(Math.max((parseInt(location.hash.slice(1), 10) || 1) - 1, 0), slides.length - 1);

  function show(i) {
    index = Math.min(Math.max(i, 0), slides.length - 1);
    slides.forEach((s, n) => s.classList.toggle('is-on', n === index));
    document.getElementById('count').textContent = `${index + 1} / ${slides.length}`;
    history.replaceState(null, '', `#${index + 1}`);
  }
  function fit() {
    document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1280, innerHeight / 720));
  }

  document.getElementById('prev').addEventListener('click', () => show(index - 1));
  document.getElementById('next').addEventListener('click', () => show(index + 1));
  document.getElementById('full').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  });
  addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(index + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); show(index - 1); }
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
  });
  let startX = null;
  addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => {
    if (startX === null) return;
    const move = e.changedTouches[0].clientX - startX;
    if (Math.abs(move) > 50) show(index + (move < 0 ? 1 : -1));
    startX = null;
  });
  addEventListener('resize', fit);
  fit();
  show(index);
})();
