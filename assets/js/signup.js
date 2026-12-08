/* Mock signup: three steps and a confirmation. No password, no card data, nothing leaves the browser. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const { store, $, $$, esc, t, modal, applyLanguage, region } = window.EX;
  const { regions } = window.EXData;
  const plans = {
    free: { key: 'plan.free', label: 'Free trial', price: '฿0', short: 'Free trial' },
    six: { key: 'plan.six', label: '6 months', price: '฿2,000', short: '6 months' },
    year: { key: 'plan.year', label: '12 months + 2 free', price: '฿3,300', short: '12 months' },
  };

  function open(planId) {
    const data = { plan: planId, region: store.get('region', 'huahin'), name: '', email: '', pay: 'PromptPay QR' };
    const dialog = modal('');
    let step = 0;

    const head = () => `<h3 data-i18n="join.title">Join (demonstration)</h3><ol class="ex-steps">${['Details', 'Plan & payment', 'Done'].map((s, i) => `<li class="${i <= step ? 'is-on' : ''}">${i + 1}. ${s}</li>`).join('')}</ol>`;

    function draw() {
      const body = dialog.body;
      if (step === 0) {
        body.innerHTML = head() + `<form novalidate>
          <label class="ex-field"><span data-i18n="join.name">Full name</span><input class="ex-input" name="name" value="${esc(data.name)}" placeholder="Alex Sample" autocomplete="off"></label>
          <label class="ex-field"><span data-i18n="join.email">Email</span><input class="ex-input" type="email" name="email" value="${esc(data.email)}" placeholder="alex@example.com" autocomplete="off"></label>
          <label class="ex-field"><span data-i18n="join.region">Your region</span><select class="ex-input" name="region">${regions.map((r) => `<option value="${r.id}"${r.id === data.region ? ' selected' : ''}>${r.name}</option>`).join('')}</select></label>
          <p class="ex-error" role="alert"></p>
          <button class="ex-btn ex-btn--block" data-i18n="join.next">Next</button></form>`;
        $('form', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const f = new FormData(e.target);
          Object.assign(data, { name: f.get('name').trim(), email: f.get('email').trim(), region: f.get('region') });
          if (!data.name || !/^\S+@\S+\.\S+$/.test(data.email)) {
            $('.ex-error', body).textContent = 'Please enter a name and a valid email (any sample values will do).';
            return;
          }
          step = 1;
          draw();
        });
      } else if (step === 1) {
        body.innerHTML = head() + `<form>
          ${Object.entries(plans).map(([id, p]) => `<label class="ex-choice"><input type="radio" name="plan" value="${id}"${id === data.plan ? ' checked' : ''}><span><strong data-i18n="${p.key}">${p.label}</strong>${p.price}</span></label>`).join('')}
          <span class="ex-label ex-mt">Payment method (demo only)</span>
          ${['PromptPay QR', 'Card', 'PayPal'].map((m) => `<label class="ex-choice"><input type="radio" name="pay" value="${m}"${m === data.pay ? ' checked' : ''}><span><strong>${m}</strong></span></label>`).join('')}
          <p class="ex-note">No payment details are collected. A licensed payment provider will handle this in the live site.</p>
          <div class="ex-row"><button type="button" class="ex-btn ex-btn--ghost" data-back data-i18n="join.back">Back</button><button class="ex-btn" data-i18n="join.pay">Confirm (no charge)</button></div></form>`;
        $('[data-back]', body).addEventListener('click', () => { step = 0; draw(); });
        $('form', body).addEventListener('submit', (e) => {
          e.preventDefault();
          const f = new FormData(e.target);
          data.plan = f.get('plan');
          data.pay = f.get('pay');
          const record = { name: data.name, region: data.region, plan: plans[data.plan].short };
          window.EXAuth.signIn(Object.assign({ id: `signup-${Date.now()}`, role: data.plan === 'free' ? 'trial' : 'member' }, record));
          window.EX.showSession();
          store.set('region', data.region);
          store.set('signups', [record].concat(store.get('signups', [])).slice(0, 20));
          step = 2;
          draw();
        });
      } else {
        body.innerHTML = head() + `<div class="ex-center"><div class="ex-success">✓</div><h3 data-i18n="join.done">Welcome aboard!</h3>
          <p>${esc(data.name)} · ${region(data.region).name} · ${plans[data.plan].short}</p>
          ${data.plan === 'year' ? '<p class="ex-note">Your sample certificate for one free CPA assessment: <strong>CPA-DEMO-0001</strong></p>' : ''}
          <a class="ex-btn ex-btn--block" href="members.html" data-i18n="join.enter">Enter the Members Area</a></div>`;
      }
      applyLanguage(store.get('lang', 'en'), body);
    }
    draw();
  }

  $$('[data-plan]').forEach((b) => b.addEventListener('click', () => open(b.dataset.plan)));
});
