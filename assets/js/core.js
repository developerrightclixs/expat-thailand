/* Shared behaviour: demo storage, language switcher, menu, modal, toast, icons.
 * Nothing is sent to a server; demo entries stay in this browser's localStorage. */
window.EX = (function () {
  'use strict';
  const KEY = 'ex_demo_v1';
  let memory = {};

  const store = {
    all() {
      try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch (e) { return memory; }
    },
    get(name, fallback) {
      const value = this.all()[name];
      return value === undefined ? fallback : value;
    },
    set(name, value) {
      memory = Object.assign({}, this.all(), { [name]: value });
      try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) { /* private mode: keep in memory */ }
    },
    reset() {
      memory = {};
      try { localStorage.removeItem(KEY); } catch (e) { /* nothing to clear */ }
    },
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const baht = (n) => '฿' + Math.round(n).toLocaleString('en-US');
  const region = (id) => window.EXData.regions.find((r) => r.id === id) || window.EXData.regions[0];

  const iconPaths = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    tool: '<path d="M14.5 6a4 4 0 00-5 5L4 16.5 7.5 20 13 14.500a4 4 0 005-5l-2.500 2.500-3-.5-.5-3z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8zM7.500 8.500h.010"/>',
    paw: '<circle cx="6" cy="11" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="6" r="2"/><circle cx="19" cy="11" r="2"/><path d="M8 18c0-3 2.500-5 4.500-5s4.500 2 4.500 5-3 1-4.500 1S8 21 8 18z"/>',
    heart: '<path d="M12 20S3 14.500 3 8.500A4.500 4.500 0 0112 6a4.500 4.500 0 019 2.500C21 14.500 12 20 12 20z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
    briefcase: '<path d="M3 8h18v12H3zM9 8V4h6v4M3 13h18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z"/>',
    chart: '<path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6"/>',
    calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
    video: '<path d="M3 6h12v12H3zM15 10l6-4v12l-6-4"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || ''}</svg>`;

  /* ----- Language ----- */
  function t(key, fallback) {
    const lang = store.get('lang', 'en');
    const table = window.EXI18n.dict[lang];
    return (table && table[key]) || fallback;
  }
  function applyLanguage(lang, root) {
    const table = window.EXI18n.dict[lang] || {};
    $$('[data-i18n]', root).forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.textContent;
      el.textContent = table[el.dataset.i18n] || el.dataset.en;
    });
    document.documentElement.lang = lang;
    const note = $('.ex-lang-note');
    if (note) note.hidden = lang === 'en' || document.body.dataset.translated === 'true';
  }

  /* ----- UI helpers ----- */
  let toastTimer;
  function toast(message) {
    let el = $('.ex-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ex-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function modal(html, onClose) {
    const opener = document.activeElement;
    const wrap = document.createElement('div');
    wrap.className = 'ex-modal' + (document.body.classList.contains('ex-cpa') ? ' ex-cpa' : '');
    wrap.innerHTML = `<div class="ex-modal__box" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="ex-modal__close" aria-label="Close">×</button><div class="ex-modal__body">${html}</div></div>`;
    const close = () => {
      wrap.remove();
      document.removeEventListener('keydown', onKey);
      if (onClose) onClose();
      if (opener && opener.focus) opener.focus();
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.closest('[data-close]') || e.target.closest('.ex-modal__close')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(wrap);
    wrap.firstElementChild.focus();
    return { el: wrap, body: $('.ex-modal__body', wrap), close };
  }

  /* ----- Session indicator and sign out (demo sign-in, see auth.js) ----- */
  function showSession() {
    const s = window.EXAuth.session();
    $$('.ex-session').forEach((el) => {
      el.innerHTML = s ? `Demo sign-in: <strong>${esc(s.name)}</strong> (${window.EXAuth.roleNames[s.role]}) · <button type="button" class="ex-linkbtn" data-signout>Sign out</button>` : '';
    });
    $$('[data-perm]').forEach((el) => { el.hidden = !window.EXAuth.can(el.dataset.perm); });
  }

  function resetDemo() {
    store.reset();
    window.EXAuth.signOut();
    try { sessionStorage.clear(); } catch (e) { /* nothing to clear */ }
    const reload = () => location.reload();
    if (!window.indexedDB) { reload(); return; }
    const request = indexedDB.deleteDatabase('ex_demo_videos');
    request.onsuccess = request.onerror = request.onblocked = reload;
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-signout]')) {
      window.EXAuth.signOut();
      location.replace('login.html?reason=signedout');
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    showSession();
    const select = $('.ex-lang');
    const lang = store.get('lang', 'en');
    if (select) {
      select.innerHTML = Object.entries(window.EXI18n.names).map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
      select.value = lang;
      select.addEventListener('change', () => {
        store.set('lang', select.value);
        applyLanguage(select.value);
        document.dispatchEvent(new CustomEvent('ex:language'));
      });
    }
    applyLanguage(lang);
    $$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });

    const burger = $('.ex-burger');
    if (burger) {
      burger.addEventListener('click', () => {
        const open = $('.ex-nav').classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open);
      });
    }
    $$('[data-reset]').forEach((b) => b.addEventListener('click', resetDemo));
    $$('[data-toast]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); toast(b.dataset.toast); }));
  });

  return { store, $, $$, esc, baht, region, icon, t, applyLanguage, toast, modal, showSession };
})();
