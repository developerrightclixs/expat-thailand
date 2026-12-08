/* DEMO SIGN-IN AND ROLE PERMISSIONS. THIS IS NOT SECURITY.
 * There is no server: anyone can read these files or change browser storage and get past these checks.
 * It exists to show who may see and do what. The live site must enforce every rule on the server
 * (WordPress users, roles, capabilities) and must never send data to a user who may not see it.
 * Loaded in <head> so protected pages redirect before anything is drawn. */
window.EXAuth = (function () {
  'use strict';
  const SESSION = 'ex_session';
  const LOGOUT = 'ex_logout_at';
  const IDLE_MS = 30 * 60 * 1000;
  let memory = null;

  const permissions = {
    'members.view': ['member', 'trial', 'director', 'hq'],
    'posts.write': ['member'],
    'posts.contact': ['member'],
    'videos.submit': ['member'],
    'videos.review': ['hq'],
    'charity.request': ['member', 'trial'],
    'director.dashboard': ['director', 'hq'],
    'hq.dashboard': ['hq'],
    'analytics.view': ['hq'],
  };
  const roleNames = { member: 'Member', trial: 'Free-trial member', director: 'Regional Director', hq: 'Master (HQ)' };
  const returnPages = /^(members|charity|videos|dashboard-hq|dashboard-director|dashboard-analytics)\.html(\?[a-z]=[a-z]+)?$/;

  function accounts() {
    const members = [
      { id: 'member-demo', role: 'member', name: 'Demo Member', region: 'huahin', plan: '12 months' },
      { id: 'member-two', role: 'member', name: 'Second Demo Member', region: 'huahin', plan: '6 months' },
      { id: 'trial-demo', role: 'trial', name: 'Demo Trial Member', region: 'huahin', plan: 'Free trial' },
    ];
    const directors = window.EXData.regions.map((r) => ({ id: `director-${r.id}`, role: 'director', name: r.director, region: r.id }));
    return members.concat(directors, [{ id: 'hq', role: 'hq', name: 'HQ Administrator (sample)' }]);
  }

  function read() {
    try { return JSON.parse(sessionStorage.getItem(SESSION)) || memory; } catch (e) { return memory; }
  }
  function write(value) {
    memory = value;
    try {
      if (value) sessionStorage.setItem(SESSION, JSON.stringify(value));
      else sessionStorage.removeItem(SESSION);
    } catch (e) { /* storage blocked: keep in memory */ }
  }
  function logoutStamp() {
    try { return Number(localStorage.getItem(LOGOUT)) || 0; } catch (e) { return 0; }
  }

  /* Returns the current session, or null if signed out, idle too long, or signed out in another tab. */
  function session() {
    const s = read();
    if (!s) return null;
    if (Date.now() - s.seen > IDLE_MS || s.started <= logoutStamp() || !roleNames[s.role]) {
      write(null);
      return null;
    }
    return s;
  }

  function touch() {
    const s = session();
    if (s && Date.now() - s.seen > 10000) write(Object.assign(s, { seen: Date.now() }));
  }

  function signIn(account) {
    const now = Date.now();
    const s = { id: account.id, role: account.role, name: account.name, region: account.region, plan: account.plan, started: Math.max(now, logoutStamp() + 1), seen: now };
    write(s);
    return s;
  }

  function signOut() {
    const s = read();
    if (s) { try { localStorage.setItem(LOGOUT, String(Date.now())); } catch (e) { /* single tab only */ } }
    write(null);
  }

  function can(permission) {
    const s = session();
    return !!s && (permissions[permission] || []).includes(s.role);
  }

  const here = () => (location.pathname.split('/').pop() || 'index.html') + location.search;
  const safeReturn = (value) => (returnPages.test(value || '') ? value : '');
  function loginUrl(reason, next) {
    const q = new URLSearchParams({ reason });
    if (safeReturn(next)) q.set('next', next);
    return `login.html?${q.toString()}`;
  }

  let required = null;
  /* Call from <head> on a protected page. */
  function guard(permission) {
    required = permission;
    if (can(permission)) return true;
    document.documentElement.style.visibility = 'hidden';
    location.replace(loginUrl(session() ? 'forbidden' : 'signin', here()));
    return false;
  }

  /* Re-check while the page is open and when it is restored with the Back button. */
  const hadSession = !!read();
  function recheck() {
    if (required) { if (!can(required)) location.replace(loginUrl('expired', here())); }
    else if (hadSession && !session()) location.reload();
  }
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
  window.addEventListener('storage', (e) => { if (e.key === LOGOUT) recheck(); });
  setInterval(recheck, 15000);
  ['click', 'keydown', 'scroll', 'touchstart'].forEach((name) => window.addEventListener(name, touch, { passive: true }));

  return { IDLE_MS, roleNames, permissions, accounts, session, signIn, signOut, can, guard, safeReturn, loginUrl };
})();
