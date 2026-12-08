/* Income ledger maths shared by the dashboards.
 * Live site: compute shares from stored transactions using the agreement in force when each was earned. */
window.EXLedger = (function () {
  'use strict';
  const { series, shares, regions, districts, months } = window.EXData;
  const roles = ['hq', 'master', 'district', 'director', 'creator'];
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const all = months.map((_, i) => i);

  /* A split is usable only when both columns total exactly 100. */
  function valid(rules) {
    return ['standard', 'ads'].every((kind) => rules && rules[kind] && Math.abs(sum(roles.map((r) => rules[kind][r])) - 100) < 1e-9);
  }

  function split() {
    const saved = window.EX.store.get('shares', null);
    return valid(saved) ? saved : shares;
  }

  /* months: array of month indexes */
  function income(regionId, range) {
    const s = series[regionId];
    const pick = (key) => sum(range.map((i) => s[key][i]));
    const out = { membership: pick('membership'), ads: pick('ads'), cpa: pick('cpa') };
    out.total = out.membership + out.ads + out.cpa;
    return out;
  }

  function payout(regionId, range) {
    const inc = income(regionId, range);
    const rules = split();
    const out = {};
    roles.forEach((r) => { out[r] = (inc.membership + inc.cpa) * rules.standard[r] / 100 + inc.ads * rules.ads[r] / 100; });
    return out;
  }

  /* Whole-baht rounding that still adds up to the total (largest remainder). */
  function allocate(values, total) {
    const out = values.map(Math.floor);
    let left = Math.round(total) - sum(out);
    values.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
      .forEach(([, i]) => { if (left > 0) { out[i] += 1; left -= 1; } });
    return out;
  }

  /* Every payee with a whole-baht amount for the period. Rows add up to gross income exactly. */
  function people(range) {
    const inRange = (ids, role) => sum(ids.map((id) => payout(id, range)[role]));
    const everyRegion = regions.map((r) => r.id);
    const list = [
      { key: 'hq', who: 'Expat International (parent)', role: 'HQ licence', roleId: 'hq', area: 'All', regions: everyRegion },
      { key: 'master', who: 'Thailand Master (sample)', role: 'Master', roleId: 'master', area: 'All', regions: everyRegion },
    ].concat(districts.map((d) => ({ key: `district-${d.id}`, who: d.director, role: 'District', roleId: 'district', area: d.name.replace('District: ', ''), regions: regions.filter((r) => r.district === d.id).map((r) => r.id) })))
      .concat(regions.map((r) => ({ key: `director-${r.id}`, who: r.director, role: 'Regional Director', roleId: 'director', area: r.name, regions: [r.id] })))
      .concat([{ key: 'creator', who: 'Member video creators (pool)', role: 'Creators', roleId: 'creator', area: 'All', regions: everyRegion }]);
    const exact = list.map((p) => inRange(p.regions, p.roleId));
    const gross = sum(everyRegion.map((id) => income(id, range).total));
    const whole = allocate(exact, gross);
    return list.map((p, i) => Object.assign(p, { amount: whole[i] }));
  }

  /* Month-by-month working for one payee. Monthly amounts add up to the period amount. */
  function statement(key, range) {
    const payee = people(range).find((p) => p.key === key);
    if (!payee) return null;
    const rules = split();
    const rows = range.map((i) => {
      const inc = payee.regions.map((id) => income(id, [i]));
      const standard = sum(inc.map((x) => x.membership + x.cpa));
      const ads = sum(inc.map((x) => x.ads));
      return { month: months[i], standard, ads, exact: standard * rules.standard[payee.roleId] / 100 + ads * rules.ads[payee.roleId] / 100 };
    });
    const whole = allocate(rows.map((r) => r.exact), payee.amount);
    rows.forEach((r, i) => { r.share = whole[i]; });
    return { payee, rows, rates: { standard: rules.standard[payee.roleId], ads: rules.ads[payee.roleId] } };
  }

  /* Sample members at the end of the period plus demo sign-ups made in this browser. */
  function members(regionId, range) {
    const base = series[regionId].members[range[range.length - 1]];
    const signups = window.EX.store.get('signups', []).filter((m) => m.region === regionId).length;
    return { base, signups, total: base + signups };
  }

  return { roles, all, sum, valid, split, income, payout, people, statement, members };
})();
