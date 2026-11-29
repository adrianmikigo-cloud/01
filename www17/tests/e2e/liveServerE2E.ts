const BASE = 'http://127.0.0.1:8094';

function assert(cond: unknown, msg: string) {
  if (!cond) {
    throw new Error(`E2E ASSERTION FAILED: ${msg}`);
  }
}

async function runE2E() {
  console.log('1. Verifying Home SSR (/), Dynamic PostgreSQL Categories & JSON-LD...');
  const homeRes = await fetch(`${BASE}/`);
  assert(homeRes.status === 200, `Home status=${homeRes.status}`);
  const homeHtml = await homeRes.text();
  assert(homeHtml.includes('PriceRadar'), 'Home renders PriceRadar brand');
  assert(homeHtml.includes('application/ld+json'), 'Home includes Schema.org JSON-LD');
  assert(homeHtml.includes('/kategoria/elektronika'), 'Home renders dynamic DB categories');

  console.log('2. Verifying Live Autocomplete & Typo-Tolerant Search...');
  const autoRes = await fetch(`${BASE}/api/search?autocomplete=1&q=8806095851234`);
  assert(autoRes.status === 200, 'Autocomplete 200');
  const autoJson = await autoRes.json();
  assert(autoJson.products?.[0]?.slug === 'samsung-galaxy-s25-256gb', 'Autocomplete finds S25 by exact EAN');

  const searchRes = await fetch(`${BASE}/szukaj?q=samsng+galaksy`);
  assert(searchRes.status === 200, 'Search SSR 200');
  const searchHtml = await searchRes.text();
  assert(searchHtml.includes('Samsung Galaxy S25'), 'Typo-tolerant SSR search finds Galaxy S25');

  console.log('3. Verifying Product Page (/produkt/samsung-galaxy-s25-256gb), Offers, History & JSON-LD...');
  const prodRes = await fetch(`${BASE}/produkt/samsung-galaxy-s25-256gb`);
  assert(prodRes.status === 200, 'Product SSR 200');
  const prodHtml = await prodRes.text();
  assert(prodHtml.includes('8806095851234'), 'Product page displays EAN');
  assert(prodHtml.includes('AggregateOffer'), 'Product page renders truthful AggregateOffer JSON-LD');
  assert(prodHtml.includes('/go/off-'), 'Offers link through /go/{offerId}');

  const histRes = await fetch(`${BASE}/api/products/samsung-galaxy-s25-256gb/history?days=90`);
  assert(histRes.status === 200, 'History API 200');
  const histJson = await histRes.json();
  assert(histJson.points.length >= 3, 'History API returns recorded time-series points');

  console.log('4. Verifying Category (/kategoria/elektronika), Brand (/marka/samsung), Sitemap & Robots...');
  const [catRes, brandRes, smRes, robRes] = await Promise.all([
    fetch(`${BASE}/kategoria/elektronika`),
    fetch(`${BASE}/marka/samsung`),
    fetch(`${BASE}/sitemap.xml`),
    fetch(`${BASE}/robots.txt`)
  ]);
  assert(catRes.status === 200, 'Category SSR 200');
  assert(brandRes.status === 200, 'Brand SSR 200');
  assert(smRes.status === 200, 'Sitemap 200');
  assert(robRes.status === 200, 'Robots 200');

  console.log('5. Verifying /go/{offerId} Central Affiliate Redirect & Anti-Open-Redirect...');
  const goValid = await fetch(`${BASE}/go/off-001?src=/produkt/samsung-galaxy-s25-256gb`, {
    redirect: 'manual'
  });
  assert(goValid.status === 302, `/go/off-001 returned 302 redirect (got ${goValid.status})`);
  const loc = goValid.headers.get('location') || '';
  assert(loc.includes('/przekierowanie-demo') && loc.includes('clickId='), 'Redirects cleanly with clickId');

  const goAttack = await fetch(`${BASE}/go/https%3A%2F%2Fevil.example.com`, { redirect: 'manual' });
  assert(goAttack.status === 400, `Blocked malicious open-redirect payload (status=${goAttack.status})`);

  console.log('6. Verifying RBAC Admin Protection & Authenticated Admin Snapshot...');
  const unauthAdmin = await fetch(`${BASE}/api/admin`);
  assert(unauthAdmin.status === 403, 'Unauthenticated /api/admin returns 403');

  const loginRes = await fetch(`${BASE}/api/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'login',
      email: 'admin@priceradar.pl',
      password: 'PriceRadarAdmin!2026'
    })
  });
  assert(loginRes.status === 200, 'Admin login 200');
  const setCookie = loginRes.headers.get('set-cookie') || '';
  assert(setCookie.includes('priceradar_session='), 'HttpOnly session cookie issued');

  const authAdmin = await fetch(`${BASE}/api/admin`, {
    headers: { Cookie: setCookie.split(';')[0] }
  });
  assert(authAdmin.status === 200, 'Authenticated /api/admin returns 200');
  const adminSnap = await authAdmin.json();
  console.log('   Admin KPIs:', JSON.stringify(adminSnap.kpis));
  assert(adminSnap.kpis.productsCount >= 10, 'Admin KPIs show 10+ active products');
  assert(adminSnap.kpis.clicksCount >= 1, 'Admin KPIs reflect recorded /go/off-001 click');

  console.log('✓ ALL 6 HTTP E2E SCENARIOS PASSED SUCCESSFULLY ON PORT 8094!');
}

runE2E().catch((err) => {
  console.error(err);
  process.exit(1);
});
