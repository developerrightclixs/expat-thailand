/* Member listings: sample entries plus entries created in this browser (localStorage).
 * Live site: custom post types owned by WordPress users, with moderation and server-side permission checks. */
window.EXPosts = (function () {
  'use strict';
  const { store } = window.EX;
  const { listings } = window.EXData;

  const classifiedTypes = ['Buy', 'Sell', 'Trade'];

  /* [category, region, title, price, description, type] — all fictitious */
  const extra = [
    ['classifieds', 'bangkok', 'Wanted: second-hand air purifier', 'Up to ฿3,000', 'Looking for a clean unit with a spare filter.', 'Buy'],
    ['classifieds', 'chiangmai', 'Swap: English paperbacks for travel guides', 'Trade', 'A box of novels in good condition.', 'Trade'],
    ['classifieds', 'huahin-all', 'Wanted: folding wheelchair', 'Up to ฿4,000', 'For a visiting relative next month.', 'Buy'],
    ['employment', 'bangkok', 'Remote English copy editor (sample)', 'Part time', 'Edit web articles from home. Check work-permit rules before applying.', ''],
    ['employment', 'huahin', 'Online customer support agent (sample)', 'Shift work', 'Remote support for an overseas company.', ''],
    ['employment', 'chiangmai', 'Freelance web designer (sample)', 'Per project', 'Remote-friendly, portfolio required.', ''],
    ['employment', 'phuket', 'Virtual bookkeeping assistant (sample)', '10 hours a week', 'Work remotely for a client abroad.', ''],
    ['social', 'huahin', 'Newcomer looking for walking companions', '', 'Morning beach walks, all ages welcome.', ''],
    ['social', 'huahin', 'Quiz night team needs two more', '', 'Friendly group, English spoken.', ''],
    ['social', 'bangkok', 'Spanish and English language exchange', '', 'Coffee once a week.', ''],
    ['social', 'chiangmai', 'Photography weekend group', '', 'Sharing tips and day trips.', ''],
    ['social', 'pattaya', 'Retirees lunch club', '', 'First Friday of each month.', ''],
    ['social', 'phuket', 'Looking for a tennis partner', '', 'Intermediate level, mornings.', ''],
  ];

  const sellerType = { classifieds: 'Sell' };
  const seeds = listings.map((l, i) => ({
    id: `seed-${i}`, category: l[0], region: l[1], title: l[2], price: l[3], text: l[4], type: sellerType[l[0]] || '',
    ownerId: '', author: 'Sample member', image: `assets/img/photos/listing-${String(i).padStart(2, '0')}.jpg`,
  })).concat(extra.map((l, i) => ({
    id: `seed-x${i}`, category: l[0], region: l[1].replace('-all', ''), title: l[2], price: l[3], text: l[4], type: l[5],
    ownerId: '', author: 'Sample member', image: '',
  })));
  /* Keep the Hua Hin classifieds page showing the original two items first. */
  seeds.find((p) => p.title.startsWith('Wanted: folding')).region = 'pattaya';

  const mine = () => store.get('posts', []);
  const all = () => mine().concat(seeds);
  const find = (id) => all().find((p) => p.id === id);
  const owns = (post) => {
    const s = window.EXAuth.session();
    return !!s && window.EXAuth.can('posts.write') && post.ownerId === s.id;
  };

  /* Create or update. Only the signed-in owner may change an existing entry. */
  function save(values, id) {
    const s = window.EXAuth.session();
    if (!window.EXAuth.can('posts.write')) return { error: 'Only paid members can post. Please sign in with a member account.' };
    const list = mine();
    if (id) {
      const index = list.findIndex((p) => p.id === id);
      if (index < 0 || !owns(list[index])) return { error: 'You can only edit your own posts.' };
      list[index] = Object.assign({}, list[index], values, { edited: true });
    } else {
      if (list.length >= 100) return { error: 'The demo holds up to 100 posts. Delete one first.' };
      list.unshift(Object.assign({}, values, { id: `post-${Date.now()}`, ownerId: s.id, author: s.name, image: '' }));
    }
    store.set('posts', list);
    return {};
  }

  function remove(id) {
    const post = find(id);
    if (!post || !owns(post)) return { error: 'You can only delete your own posts.' };
    store.set('posts', mine().filter((p) => p.id !== id));
    store.set('messages', store.get('messages', []).filter((m) => m.postId !== id));
    return {};
  }

  /* Private messages are shown to the post owner and the sender; social replies to all members. */
  function messages(post) {
    const s = window.EXAuth.session();
    if (!s) return [];
    return store.get('messages', []).filter((m) => m.postId === post.id
      && (post.category === 'social' || m.fromId === s.id || post.ownerId === s.id));
  }

  function send(post, text) {
    const s = window.EXAuth.session();
    if (!window.EXAuth.can('posts.contact')) return { error: 'Only paid members can send messages.' };
    store.set('messages', store.get('messages', []).concat([{ postId: post.id, fromId: s.id, from: s.name, text, date: new Date().toISOString().slice(0, 10) }]).slice(-200));
    return {};
  }

  return { classifiedTypes, all, find, owns, save, remove, messages, send };
})();
