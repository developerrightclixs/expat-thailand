document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { $, $$, region } = window.EX;
  const auth = window.EXAuth;
  const accounts = auth.accounts();
  const query = new URLSearchParams(location.search);
  const next = auth.safeReturn(query.get('next'));
  const landing = { hq: 'dashboard-hq.html', director: 'dashboard-director.html', member: 'members.html', trial: 'members.html' };
  const messages = {
    signin: 'Please sign in with a demo account to open that page.',
    forbidden: 'Your current role is not allowed to open that page. Sign in with an account that is.',
    expired: 'Your session ended. Please sign in again.',
    signedout: 'You have signed out.',
  };

  const reason = messages[query.get('reason')];
  if (reason) { $('#reason').textContent = reason; $('#reason').hidden = false; }

  $('#director-account').innerHTML = accounts.filter((a) => a.role === 'director')
    .map((a) => `<option value="${a.id}">${region(a.region).name} — ${a.name}</option>`).join('');
  $('#member-account').innerHTML = accounts.filter((a) => a.role === 'member' || a.role === 'trial')
    .map((a) => `<option value="${a.id}">${a.name} (${a.plan})</option>`).join('');

  $$('[data-login]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = form.dataset.login === 'hq' ? 'hq' : new FormData(form).get('account');
    const account = accounts.find((a) => a.id === id);
    if (!account) return;
    auth.signIn(account);
    // Return to the requested page only when this role may open it.
    const needs = { 'dashboard-hq.html': 'hq.dashboard', 'dashboard-analytics.html': 'analytics.view', 'dashboard-director.html': 'director.dashboard', 'members.html': 'members.view', 'charity.html': 'members.view' };
    const page = next.split('?')[0];
    const allowed = next && (!needs[page] || auth.can(needs[page]));
    location.href = allowed ? next : landing[account.role];
  }));
});
