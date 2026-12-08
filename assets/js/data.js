/* Sample data for the prototype. Everything here is fictitious.
 * WordPress: regions -> taxonomy, listings/videos/updates -> custom post types,
 * income/members/bookings -> the membership plugin and custom tables. */
window.EXData = (function () {
  'use strict';

  const regions = [
    { id: 'huahin', name: 'Hua Hin', tag: 'Launch region', director: 'Director A (sample)', district: 'gulf',
      blurb: 'Quiet seaside city and a long-time favourite for retired expats. Operations start here.',
      points: ['Beachside neighbourhoods and condo rentals', 'Hospitals, pharmacies and vets directory', 'Visa and registration guidance'] },
    { id: 'bangkok', name: 'Bangkok', tag: 'Capital', director: 'Director B (sample)', district: 'central',
      blurb: 'The capital: work, international hospitals, transport links and city living.',
      points: ['Condo areas along BTS and MRT lines', 'Embassies, banks and professional services', 'Remote-work and business listings'] },
    { id: 'chiangmai', name: 'Chiang Mai', tag: 'Northern hills', director: 'Director C (sample)', district: 'central',
      blurb: 'Mountain city known for culture, value and a large digital-nomad community.',
      points: ['Co-working and internet workstations', 'Cost-of-living and neighbourhood guides', 'Festivals and cultural calendar'] },
    { id: 'pattaya', name: 'Pattaya', tag: 'Eastern coast', director: 'Director D (sample)', district: 'gulf',
      blurb: 'Established expat community on the eastern Gulf coast, close to Bangkok.',
      points: ['Rentals from studios to pool villas', 'Trusted local trade services', 'Safety, scams and tourist police info'] },
    { id: 'phuket', name: 'Phuket', tag: 'Andaman island', director: 'Director E (sample)', district: 'gulf',
      blurb: 'Island living on the Andaman Sea with an international airport and marinas.',
      points: ['Area-by-area living guide', 'Seasonal weather and sea safety', 'Healthcare and insurance resources'] },
  ];

  const districts = [
    { id: 'central', name: 'District: Central & North', director: 'District Director 1 (sample)' },
    { id: 'gulf', name: 'District: Gulf & South', director: 'District Director 2 (sample)' },
  ];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* Year-one scenario: 1,000+ members by month 12, Hua Hin leading. */
  const endMembers = { huahin: 318, bangkok: 262, chiangmai: 181, pattaya: 142, phuket: 117 };
  const curve = [0.06, 0.11, 0.17, 0.24, 0.31, 0.39, 0.47, 0.56, 0.66, 0.76, 0.88, 1];
  const series = {};
  regions.forEach((r) => {
    const members = curve.map((c) => Math.round(endMembers[r.id] * c));
    const joined = members.map((m, i) => m - (i ? members[i - 1] : 0));
    series[r.id] = {
      members,
      joined,
      membership: joined.map((n) => n * 3000),                 // blended plan price, THB
      ads: members.map((m, i) => m * 38 + i * 450),
      cpa: members.map((m) => Math.round(m * 0.09) * 900),
    };
  });

  /* Illustrative revenue split (percent). NOT agreed terms. */
  const shares = {
    standard: { hq: 20, master: 35, district: 10, director: 35, creator: 0 },
    ads: { hq: 20, master: 30, district: 10, director: 20, creator: 20 },
  };

  const analytics = {
    visitors: [3100, 4200, 5600, 6900, 8100, 9400, 10800, 12100, 13900, 15800, 18200, 21400],
    pageViews: 412800,
    videoViews: 86400,
    avgSession: '3m 42s',
    languages: [['English', 52], ['Chinese', 14], ['Russian', 11], ['Thai', 10], ['Spanish', 7], ['Portuguese', 6]],
    countries: [['Thailand', 38], ['United States', 17], ['United Kingdom', 11], ['China', 9], ['Australia', 7], ['Russia', 6], ['Other', 12]],
    devices: [['Mobile', 61], ['Desktop', 31], ['Tablet', 8]],
    funnel: [['Site visitors', 129500], ['Viewed membership', 18400], ['Started signup', 2900], ['Paid members', 1020]],
    pages: [['Home', 118400, '1m 05s'], ['Video library', 74200, '4m 18s'], ['Hua Hin region', 52900, '2m 40s'],
      ['Membership', 41300, '2m 02s'], ['Rentals (members)', 33800, '5m 11s'], ['CPA-Thailand', 17600, '2m 55s']],
  };

  const categories = [
    { id: 'rentals', name: 'Rentals', icon: 'home' },
    { id: 'services', name: 'Local services', icon: 'tool' },
    { id: 'classifieds', name: 'Classifieds', icon: 'tag' },
    { id: 'pets', name: 'Pets & vets', icon: 'paw' },
  ];

  /* [category, region, title, price, description] */
  const listings = [
    ['rentals', 'huahin', 'Sea-view 1-bed condo, Khao Takiab', '฿18,000 / month', 'Furnished, pool and gym, 6-month minimum lease.'],
    ['rentals', 'huahin', '3-bed house with garden, Soi 88', '฿32,000 / month', 'Quiet street, pet friendly, covered parking.'],
    ['rentals', 'bangkok', 'Studio near BTS Phra Khanong', '฿14,500 / month', 'Fitted kitchen, fibre internet ready.'],
    ['rentals', 'chiangmai', 'Nimman area apartment', '฿12,000 / month', 'Walk to cafés and co-working spaces.'],
    ['rentals', 'pattaya', 'Pool villa, East Pattaya', '฿45,000 / month', 'Three bedrooms, gated community.'],
    ['rentals', 'phuket', 'Rawai 2-bed townhouse', '฿26,000 / month', 'Ten minutes to the beach, furnished.'],
    ['services', 'huahin', 'Visa and 90-day reporting help', 'From ฿1,500', 'English-speaking assistant for paperwork.'],
    ['services', 'huahin', 'Air-conditioner servicing', '฿600 per unit', 'Local technician, same-week visits.'],
    ['services', 'bangkok', 'Bilingual accounting and tax advice', 'By quote', 'Personal and small-business filings.'],
    ['services', 'chiangmai', 'Home inspection before you rent', '฿2,500', 'Photo report in English.'],
    ['services', 'pattaya', 'Plumbing and electrical repairs', 'From ฿500', 'Independent local tradesperson.'],
    ['services', 'phuket', 'Thai language and phrase coaching', '฿400 / hour', 'Practical phrases for daily life.'],
    ['classifieds', 'huahin', 'City bicycle, very good condition', '฿3,200', 'Basket and lights included.'],
    ['classifieds', 'huahin', 'Moving sale: sofa and dining set', '฿9,000', 'Collect before end of month.'],
    ['classifieds', 'bangkok', 'Standing desk and office chair', '฿5,500', 'Ideal for remote work.'],
    ['classifieds', 'chiangmai', 'Honda scooter, one owner', '฿28,000', 'Green book available.'],
    ['classifieds', 'pattaya', 'Golf clubs, full set', '฿7,800', 'With travel bag.'],
    ['classifieds', 'phuket', 'Kayak with two paddles', '฿8,500', 'Lightly used.'],
    ['pets', 'huahin', 'Seaside Veterinary Clinic (sample)', 'Open daily', 'Vaccinations, dental care, emergencies.'],
    ['pets', 'huahin', 'Dog sitting and boarding', '฿350 / day', 'Home environment with daily walks.'],
    ['pets', 'bangkok', 'Pet relocation paperwork help', 'By quote', 'Import and export documents.'],
    ['pets', 'chiangmai', 'Mountain View Vet (sample)', 'Mon–Sat', 'English-speaking veterinarian.'],
    ['pets', 'pattaya', 'Mobile pet grooming', 'From ฿500', 'We come to your home.'],
    ['pets', 'phuket', 'Island Animal Hospital (sample)', '24 hours', 'Surgery and overnight care.'],
  ];

  const videos = [
    { title: 'Cost of living in Hua Hin', topic: 'Living', art: 'region-huahin', len: '0:36', ready: true },
    { title: 'Visa and registration basics', topic: 'Visa', art: 'region-bangkok', len: '4:10' },
    { title: 'Opening a Thai bank account', topic: 'Money', art: 'region-bangkok', len: '3:25' },
    { title: 'Hospitals and medical insurance', topic: 'Health', art: 'region-phuket', len: '5:02' },
    { title: 'Climate and seasons in the north', topic: 'Living', art: 'region-chiangmai', len: '2:48' },
    { title: 'Common scams and how to avoid them', topic: 'Safety', art: 'region-pattaya', len: '3:57' },
    { title: 'Festivals and celebrations', topic: 'Culture', art: 'region-chiangmai', len: '4:33' },
    { title: 'Public transport in Bangkok', topic: 'Living', art: 'region-bangkok', len: '3:14' },
    { title: 'Emergency numbers and tourist police', topic: 'Safety', art: 'region-huahin', len: '2:05' },
  ];

  /* Sample video narration. Machine-drafted translations: have native speakers review. */
  const captions = {
    en: ['Welcome to Hua Hin, a calm seaside city on the Gulf of Thailand.', 'Many long-stay residents rent a one-bedroom condo near the beach.', 'Local markets offer fresh food at friendly prices.', 'Electricity costs rise in the hot season, mostly from air conditioning.', 'Plan your budget around your own lifestyle and health needs.', 'Members can find rentals and services in the Members Area.'],
    th: ['ยินดีต้อนรับสู่หัวหิน เมืองชายทะเลอันเงียบสงบริมอ่าวไทย', 'ผู้พำนักระยะยาวจำนวนมากเช่าคอนโดหนึ่งห้องนอนใกล้ชายหาด', 'ตลาดท้องถิ่นมีอาหารสดในราคาย่อมเยา', 'ค่าไฟจะสูงขึ้นในฤดูร้อน ส่วนใหญ่มาจากเครื่องปรับอากาศ', 'วางแผนงบประมาณตามวิถีชีวิตและสุขภาพของคุณ', 'สมาชิกสามารถค้นหาที่เช่าและบริการได้ในพื้นที่สมาชิก'],
    zh: ['欢迎来到华欣，一座位于泰国湾的宁静海滨城市。', '许多长住居民在海滩附近租住一居室公寓。', '当地市场提供价格实惠的新鲜食材。', '炎热季节电费会上涨，主要来自空调。', '请根据自己的生活方式和健康需求规划预算。', '会员可在会员专区查找租房和各类服务。'],
    es: ['Bienvenido a Hua Hin, una tranquila ciudad costera en el golfo de Tailandia.', 'Muchos residentes de larga estancia alquilan un apartamento de un dormitorio cerca de la playa.', 'Los mercados locales ofrecen comida fresca a buen precio.', 'La electricidad sube en la estación cálida, sobre todo por el aire acondicionado.', 'Planifique su presupuesto según su estilo de vida y su salud.', 'Los miembros encuentran alquileres y servicios en el área privada.'],
    pt: ['Bem-vindo a Hua Hin, uma cidade litorânea tranquila no Golfo da Tailândia.', 'Muitos residentes de longa estadia alugam um apartamento de um quarto perto da praia.', 'Os mercados locais oferecem comida fresca a bons preços.', 'A conta de luz sobe na estação quente, principalmente pelo ar-condicionado.', 'Planeje seu orçamento conforme seu estilo de vida e sua saúde.', 'Membros encontram aluguéis e serviços na área de membros.'],
    ru: ['Добро пожаловать в Хуахин — спокойный приморский город на берегу Сиамского залива.', 'Многие долгосрочные жители снимают квартиру с одной спальней у моря.', 'На местных рынках свежие продукты по доступным ценам.', 'В жаркий сезон счета за электричество растут, в основном из-за кондиционера.', 'Планируйте бюджет с учётом своего образа жизни и здоровья.', 'Участники находят жильё и услуги в закрытом разделе.'],
  };

  const updates = [
    { region: 'huahin', title: 'Night market hours this month', body: 'Extended opening on weekends. Arrive early for parking.', date: '2026-12-01' },
    { region: 'huahin', title: 'Immigration office reminder', body: 'Bring copies of your passport pages for 90-day reporting.', date: '2026-11-24' },
    { region: 'bangkok', title: 'Members coffee morning', body: 'First Saturday of the month. Newcomers welcome.', date: '2026-11-29' },
    { region: 'chiangmai', title: 'Air-quality season', body: 'Check daily readings and keep a mask handy.', date: '2026-11-27' },
    { region: 'pattaya', title: 'Beach road works', body: 'Expect slower traffic in the afternoons.', date: '2026-11-22' },
    { region: 'phuket', title: 'High season begins', body: 'Book rentals and airport transfers early.', date: '2026-11-18' },
  ];

  const members = [
    ['R. Thompson', 'huahin', '12 months', 'Active'], ['M. Santos', 'huahin', '6 months', 'Active'],
    ['L. Wei', 'bangkok', '12 months', 'Active'], ['A. Petrova', 'phuket', '12 months', 'Active'],
    ['J. Miller', 'huahin', '12 months', 'Renewal due'], ['C. García', 'chiangmai', '6 months', 'Active'],
    ['S. Brown', 'pattaya', '12 months', 'Active'], ['D. Wilson', 'bangkok', '6 months', 'Renewal due'],
    ['K. Evans', 'chiangmai', '12 months', 'Active'], ['P. Novak', 'pattaya', '6 months', 'Active'],
    ['H. Clarke', 'phuket', '12 months', 'Active'], ['T. Anders', 'huahin', 'Free trial', 'Trial'],
  ];

  return { regions, districts, months, series, shares, analytics, categories, listings, videos, captions, updates, members };
})();
