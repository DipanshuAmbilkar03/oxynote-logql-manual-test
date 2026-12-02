const { chromium } = require('playwright');

async function setQuery(page, text) {
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+A');
  await page.keyboard.type(text);
  await page.waitForTimeout(400);
}

async function openCompletions(page) {
  await page.keyboard.press('Control+Space');
  await page.waitForTimeout(1500);
  const labels = await page.locator('.cm-completionLabel').allInnerTexts().catch(() => []);
  const tooltip = await page.locator('.cm-tooltip-autocomplete').count().catch(() => 0);
  return { labels, tooltip };
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1100, height: 520 } });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('WebSocket')) errors.push(m.text().slice(0,300)); });
  page.on('pageerror', e => errors.push('pageerror: '+e.message.slice(0,300)));

  await page.goto('http://localhost:3000/dev-query-test', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!document.getElementById('__nuxt').__vue_app__, null, { timeout: 90000 });
  await page.locator('.cm-content').waitFor({ timeout: 15000 });

  const out = {};

  await setQuery(page, '{app=~"api|');
  out.case1 = await openCompletions(page);
  await page.screenshot({ path: '/tmp/opencode/oxynote-case1-clean.png' });

  await page.keyboard.press('Escape');
  await setQuery(page, '{app=~"a|zz"}');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  out.case2 = await openCompletions(page);
  await page.screenshot({ path: '/tmp/opencode/oxynote-case2-clean.png' });

  await page.keyboard.press('Escape');
  await setQuery(page, '{app=~"a|zz"}');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
  const open = await openCompletions(page);
  if (open.labels.includes('api')) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
  }
  out.case3 = { labels: open.labels, query: await page.locator('.cm-content').innerText() };
  await page.screenshot({ path: '/tmp/opencode/oxynote-case3-clean.png' });

  out.errors = errors.slice(0, 8);
  console.log(JSON.stringify(out, null, 2));
  await browser.close();
})();
