/* Income ledger maths shared by the dashboards.
 * Live site: compute shares from stored transactions using the agreement in force when each was earned. */
window.EXLedger = (function () {
  'use strict';
  const { series, shares } = window.EXData;
  const roles = ['hq', 'master', 'district', 'director', 'creator'];
  const sum = (list) => list.reduce((a, b) => a + b, 0);

  function split() {
    const saved = window.EX.store.get('shares', null);
    return saved || shares;
  }

  /* months: array of month indexes */
  function income(regionId, months) {
    const s = series[regionId];
    const pick = (key) => sum(months.map((i) => s[key][i]));
    const out = { membership: pick('membership'), ads: pick('ads'), cpa: pick('cpa') };
    out.total = out.membership + out.ads + out.cpa;
    return out;
  }

  function payout(regionId, months) {
    const inc = income(regionId, months);
    const rules = split();
    const out = {};
    roles.forEach((r) => { out[r] = (inc.membership + inc.cpa) * rules.standard[r] / 100 + inc.ads * rules.ads[r] / 100; });
    return out;
  }

  return { roles, sum, split, income, payout };
})();
