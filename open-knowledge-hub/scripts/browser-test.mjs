import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import fs from 'node:fs/promises';

const base = process.env.HUB_URL || 'http://127.0.0.1:8080/open-knowledge-hub/';
const report = { startedAt: new Date().toISOString(), base, checks: [], consoleErrors: [], pageErrors: [], requestFailures: [] };
const check = (name, ok, detail = '') => { report.checks.push({ name, ok: Boolean(ok), detail }); console.log(`${ok ? '✅' : '❌'} ${name}${detail ? ` — ${detail}` : ''}`); };

const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
const downloadDir = '/tmp/okh-downloads';
await fs.rm(downloadDir, { recursive: true, force: true });
await fs.mkdir(downloadDir, { recursive: true });
const cdp = await page.createCDPSession();
await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir });
page.on('console', (message) => { if (message.type() === 'error') report.consoleErrors.push(message.text()); });
page.on('pageerror', (error) => report.pageErrors.push(error.message));
page.on('requestfailed', (request) => report.requestFailures.push({ url: request.url(), error: request.failure()?.errorText }));

try {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.stats-grid', { timeout: 20000 });
  check('Dashboard renders', (await page.$eval('h1', (el) => el.textContent)).includes('Centrum'));
  check('Catalog count is real', (await page.$eval('.stats-grid', (el) => el.textContent)).includes('98'));

  const routes = [
    ['overview', 'Centrum'], ['catalog/encyclopedias', 'Encyklopedie'], ['catalog/images', 'Fotografie'], ['catalog/books', 'Książki'],
    ['catalog/archives', 'Archiwa'], ['catalog/science', 'Nauka'], ['catalog/data', 'Dane'], ['catalog/geo', 'Mapy'],
    ['catalog/programming', 'Biblioteki'], ['catalog/design', 'Ikony'], ['catalog/ai', 'Modele'], ['apis', 'Katalog API'],
    ['discover', 'Odkrywaj'], ['licenses', 'Licencje'], ['collections', 'kolekcje'], ['projects', 'Projekty'],
    ['assets', 'multimediów'], ['assistant', 'Asystent'], ['settings', 'Ustawienia'], ['search', 'Wyszukiwarka'], ['resource/wikipedia', 'Wikipedia']
  ];
  for (const [route, expected] of routes) {
    await page.evaluate((hash) => { location.hash = `#/${hash}`; }, route);
    await page.waitForSelector('#mainContent h1', { timeout: 10000 });
    const text = await page.$eval('#mainContent', (el) => el.textContent);
    check(`Route ${route}`, text.toLowerCase().includes(expected.toLowerCase()) && !text.includes('Nie udało się wyrenderować'));
  }

  await page.evaluate(() => { location.hash = '#/search'; });
  await page.waitForSelector('form[data-form="search-form"]');
  await page.type('input[name="query"]', 'historia');
  await page.select('select[name="provider"]', 'none');
  await page.click('form[data-form="search-form"] button[type="submit"]');
  await page.waitForSelector('.search-results');
  check('Local search returns results', (await page.$$('.search-results .source-card')).length > 0);

  await page.select('select[name="provider"]', 'wikipedia');
  await page.$eval('input[name="query"]', (el) => { el.value = 'Open knowledge'; });
  await page.click('form[data-form="search-form"] button[type="submit"]');
  await page.waitForFunction(() => document.querySelector('.live-results .result-card') || document.querySelector('.live-results .notice--danger'), { timeout: 20000 });
  const liveCards = await page.$$('.live-results .result-card');
  const liveError = await page.$('.live-results .notice--danger');
  check('Wikipedia live API or honest network error', liveCards.length > 0 || Boolean(liveError), liveCards.length ? `${liveCards.length} results` : liveError ? 'external network blocked; error shown honestly' : 'no results');

  await page.goto(`${base}#/resource/wikipedia`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.page-header [data-action="favorite"]');
  await page.click('.page-header [data-action="favorite"]');
  await page.waitForFunction(() => document.body.textContent.includes('W ulubionych'));
  check('Favorite persists in UI', (await page.$eval('#mainContent', (el) => el.textContent)).includes('W ulubionych'));

  await page.evaluate(() => { location.hash = '#/collections'; });
  await page.waitForSelector('.collection-grid');
  check('Favorite appears in collection manager', (await page.$eval('#mainContent', (el) => el.textContent)).includes('Wikipedia'));

  await page.click('[data-action="create-collection"]');
  await page.waitForSelector('form[data-form="collection-form"]');
  await page.type('input[name="name"]', 'TEST COLLECTION');
  await page.click('form[data-form="collection-form"] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes('TEST COLLECTION'));
  check('Create collection', true);

  await page.click('[data-action="add-custom-resource"]');
  await page.waitForSelector('form[data-form="custom-resource-form"]');
  await page.type('input[name="name"]', 'Test Resource');
  await page.type('input[name="url"]', 'https://example.com/test-resource');
  await page.type('textarea[name="description"]', 'Test zasobu lokalnego.');
  await page.click('form[data-form="custom-resource-form"] button[type="submit"]');
  await page.waitForFunction(() => document.body.textContent.includes('Test Resource'));
  check('Add custom resource', true);

  const importInput = await page.$('#resourceImport');
  await importInput.uploadFile('tests/fixtures/import.json');
  await page.waitForFunction(() => document.body.textContent.includes('Imported Test Resource'));
  check('JSON import', true);

  await page.click('[data-action="export-resources-json"]');
  let exportedFile = '';
  for (let i = 0; i < 50; i += 1) {
    const files = await fs.readdir(downloadDir);
    if (files.some((file) => file.endsWith('.json'))) { exportedFile = files.find((file) => file.endsWith('.json')); break; }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  check('JSON export downloads a real file', Boolean(exportedFile), exportedFile);

  await page.evaluate(() => { location.hash = '#/assets'; });
  await page.waitForSelector('#assetInput');
  const assetInput = await page.$('#assetInput');
  await assetInput.uploadFile('tests/fixtures/asset.txt');
  await page.waitForFunction(() => document.body.textContent.includes('asset.txt'));
  check('Local file upload', true);
  await page.click('[data-action="asset-preview"]');
  await page.waitForSelector('.asset-preview__text');
  check('Text file preview', (await page.$eval('.asset-preview__text', (el) => el.textContent)).includes('Open Knowledge Hub'));
  await page.click('[data-action="close-modal"]');

  await page.evaluate(() => { location.hash = '#/apis'; });
  await page.waitForSelector('.api-grid');
  await page.click('[data-action="api-test"]');
  await page.waitForSelector('form[data-form="api-test-form"]');
  await page.click('form[data-form="api-test-form"] button[type="submit"]');
  await page.waitForFunction(() => document.querySelector('#apiTestResult .badge') || document.querySelector('#apiTestResult .notice--danger'), { timeout: 20000 });
  const apiResultText = await page.$eval('#apiTestResult', (el) => el.textContent);
  check('API tester executes or reports network failure', apiResultText.includes('HTTP') || apiResultText.includes('Nie udało się wykonać testu'));
  await page.click('[data-action="close-modal"]');

  await page.evaluate(() => { location.hash = '#/assistant'; });
  await page.waitForSelector('form[data-form="assistant-form"]');
  await page.type('textarea[name="description"]', 'Tworzę grę przeglądarkową z miastem i dźwiękami.');
  await page.click('form[data-form="assistant-form"] button[type="submit"]');
  await page.waitForSelector('.assistant-summary');
  check('Assistant recommends game resources', (await page.$eval('.assistant-results', (el) => el.textContent)).includes('Three.js'));

  await page.close();
  const screenshotPage = await browser.newPage();
  await screenshotPage.goto(`${base}assets/favicon.svg`, { waitUntil: 'domcontentloaded' });
  await screenshotPage.evaluate(async () => {
    localStorage.clear();
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('open-knowledge-hub');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => resolve();
    });
  });
  await screenshotPage.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await screenshotPage.goto(base, { waitUntil: 'domcontentloaded' });
  await screenshotPage.waitForSelector('.stats-grid');
  await fs.mkdir('screenshots', { recursive: true });
  const desktopHeight = await screenshotPage.evaluate(() => document.documentElement.scrollHeight);
  await screenshotPage.setViewport({ width: 1440, height: desktopHeight, deviceScaleFactor: 1 });
  await screenshotPage.screenshot({ path: 'screenshots/dashboard-desktop.png', fullPage: false });

  await screenshotPage.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
  await screenshotPage.reload({ waitUntil: 'domcontentloaded' });
  await screenshotPage.waitForSelector('.stats-grid');
  const overflow = await screenshotPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('Mobile has no horizontal overflow', overflow <= 1, `overflow=${overflow}px`);
  const mobileHeight = await screenshotPage.evaluate(() => document.documentElement.scrollHeight);
  await screenshotPage.setViewport({ width: 375, height: mobileHeight, deviceScaleFactor: 1 });
  await screenshotPage.screenshot({ path: 'screenshots/dashboard-mobile.png', fullPage: false });
  await screenshotPage.click('[data-action="toggle-sidebar"]');
  check('Mobile menu opens', await screenshotPage.$eval('#sidebar', (el) => el.classList.contains('is-open')));

  check('No page errors', report.pageErrors.length === 0, report.pageErrors.join(' | '));
  const relevantConsoleErrors = report.consoleErrors.filter((text) => !text.includes('fonts.googleapis.com') && !text.includes('fonts.gstatic.com') && !text.includes('Failed to load resource: net::ERR_CONNECTION_CLOSED'));
  check('No application console errors', relevantConsoleErrors.length === 0, relevantConsoleErrors.join(' | '));
} catch (error) {
  check('Browser test completed', false, error.stack || error.message);
} finally {
  report.finishedAt = new Date().toISOString();
  report.summary = { passed: report.checks.filter((item) => item.ok).length, failed: report.checks.filter((item) => !item.ok).length };
  await fs.writeFile('browser-test-report.json', JSON.stringify(report, null, 2));
  await browser.close();
}

if (report.summary.failed) process.exit(1);
