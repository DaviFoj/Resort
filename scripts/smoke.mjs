import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const port = Number(process.env.TEST_PORT || 5199);
const baseUrl = `http://127.0.0.1:${port}`;
const previewMode = process.env.TEST_MODE === 'preview';
const candidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].filter(Boolean);
const executablePath = candidates.find(existsSync);
if (!executablePath) throw new Error('Chrome/Edge não encontrado para o smoke test.');

const viteArgs = ['node_modules/vite/bin/vite.js', ...(previewMode ? ['preview'] : []), '--host', '127.0.0.1', '--port', String(port), '--strictPort'];
const server = spawn(process.execPath, viteArgs, {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
  windowsHide: true
});
let serverLog = '';
server.stdout.on('data', (chunk) => { serverLog += chunk.toString(); });
server.stderr.on('data', (chunk) => { serverLog += chunk.toString(); });

const waitForServer = async () => {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try { const response = await fetch(baseUrl); if (response.ok) return; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Vite não iniciou. ${serverLog}`);
};

const assert = (condition, message) => { if (!condition) throw new Error(message); };
const outputDir = process.env.SCREENSHOT_DIR;
if (outputDir) mkdirSync(outputDir, { recursive: true });
let browser;

try {
  await waitForServer();
  browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  try {
    await page.waitForFunction(() => !document.querySelector('#preloader') || document.querySelector('#preloader').hidden, { timeout: 6000 });
  } catch (error) {
    console.error('Diagnóstico do carregamento:', errors);
    console.error('Estado do preloader:', await page.evaluate(() => ({ percent: document.querySelector('#load-percent')?.textContent, hidden: document.querySelector('#preloader')?.hidden, bodyLocked: document.body.classList.contains('is-locked'), ready: document.readyState })));
    throw error;
  }
  const internalLinksValid = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every((link) => link.getAttribute('href') === '#' || document.querySelector(link.getAttribute('href'))));
  assert(internalLinksValid, 'Existem links internos sem destino.');
  assert(await page.$eval('#suite-grid', (element) => element.children.length === 4), 'Cards de suíte não renderizaram.');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'Há overflow horizontal no desktop.');

  await page.click('[data-filter="aventura"]');
  await new Promise((resolve) => setTimeout(resolve, 550));
  const adventureVisible = await page.$$eval('.experience-card:not([hidden])', (items) => items.length);
  assert(adventureVisible === 3, `Filtro de experiências retornou ${adventureVisible}, esperado 3.`);

  await page.click('[data-open-modal="tasting-menu"]');
  assert(await page.$eval('#tasting-menu', (dialog) => dialog.open), 'Modal de menu não abriu.');
  assert(await page.evaluate(() => document.querySelector('#tasting-menu').contains(document.activeElement)), 'Foco não entrou no modal.');
  await page.keyboard.press('Escape');
  await new Promise((resolve) => setTimeout(resolve, 350));
  assert(!(await page.$eval('#tasting-menu', (dialog) => dialog.open)), 'Modal não fechou com Esc.');

  await page.click('[data-gallery-filter="Suítes"]');
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert(await page.$$eval('.gallery-item:not([hidden])', (items) => items.length === 2), 'Filtro de galeria falhou.');
  await page.click('.gallery-item:not([hidden])');
  assert(await page.$eval('#lightbox', (dialog) => dialog.open), 'Lightbox não abriu.');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await new Promise((resolve) => setTimeout(resolve, 320));
  assert(!(await page.$eval('#lightbox', (dialog) => dialog.open)), 'Lightbox não fechou com Esc.');

  await page.click('.booking-submit');
  assert(await page.$eval('#checkin', (input) => input.getAttribute('aria-invalid') === 'true'), 'Validação obrigatória não foi anunciada.');
  await page.$eval('#checkin', (input) => { input.value = '2026-08-10'; input.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.$eval('#checkout', (input) => { input.value = '2026-08-14'; input.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.select('#guests', '2');
  await page.select('#room', 'ocean');
  await page.click('.booking-submit');
  await page.waitForSelector('#booking-results:not([hidden])', { timeout: 3000 });
  assert(await page.$eval('#booking-results', (element) => element.textContent.includes('Suíte Oceano')), 'Resultado do formulário incorreto.');

  await page.keyboard.press('Tab');
  assert(await page.evaluate(() => document.activeElement !== document.body), 'Navegação por teclado não moveu o foco.');
  if (outputDir) {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => !document.querySelector('#preloader') || document.querySelector('#preloader').hidden, { timeout: 6000 });
    for (const selector of ['#resort', '#suites', '#experiencias', '#historia', '#gastronomia', '#galeria', '#depoimentos', '#disponibilidade', '#contato']) {
      await page.$eval(selector, (element) => element.scrollIntoView({ block: 'center' }));
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
    await page.evaluate(() => scrollTo(0, 0));
    await new Promise((resolve) => setTimeout(resolve, 300));
    await page.screenshot({ path: join(outputDir, 'aurora-desktop.png'), fullPage: true });
    await page.$eval('#suites', (element) => element.scrollIntoView({ block: 'center' }));
    await new Promise((resolve) => setTimeout(resolve, 400));
    await page.screenshot({ path: join(outputDir, 'aurora-suites.png') });
    await page.$eval('#galeria', (element) => element.scrollIntoView({ block: 'start' }));
    await new Promise((resolve) => setTimeout(resolve, 400));
    await page.screenshot({ path: join(outputDir, 'aurora-gallery.png') });
  }

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#preloader') || document.querySelector('#preloader').hidden, { timeout: 6000 });
  const mobileOverflow = await page.evaluate(() => ({
    fits: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    offenders: [...document.querySelectorAll('body *')].filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1;
    }).slice(0, 12).map((element) => ({ tag: element.tagName, className: String(element.className), left: element.getBoundingClientRect().left, right: element.getBoundingClientRect().right }))
  }));
  assert(mobileOverflow.fits, `Há overflow horizontal no mobile: ${JSON.stringify(mobileOverflow)}`);
  await page.click('.menu-toggle');
  assert(await page.$eval('.menu-toggle', (button) => button.getAttribute('aria-expanded') === 'true'), 'Menu mobile não abriu.');
  assert(await page.$eval('#mobile-menu', (menu) => menu.getAttribute('aria-hidden') === 'false'), 'Menu mobile permaneceu oculto para leitores de tela.');
  await page.keyboard.press('Escape');
  await new Promise((resolve) => setTimeout(resolve, 350));
  assert(await page.$eval('.menu-toggle', (button) => button.getAttribute('aria-expanded') === 'false'), 'Menu mobile não fechou com Esc.');
  if (outputDir) {
    await new Promise((resolve) => setTimeout(resolve, 2400));
    await page.mouse.click(200, 720);
    await page.screenshot({ path: join(outputDir, 'aurora-mobile.png'), fullPage: false });
  }

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('#preloader') || document.querySelector('#preloader').hidden, { timeout: 2000 });
  assert(await page.$eval('.hero__media', (element) => getComputedStyle(element).transform === 'none'), 'Modo de movimento reduzido não desativou o parallax.');

  const criticalErrors = errors.filter((error) => !error.includes('Failed to load resource'));
  assert(criticalErrors.length === 0, `Erros no console: ${criticalErrors.join(' | ')}`);
  console.log(JSON.stringify({ status: 'ok', mode: previewMode ? 'production-preview' : 'development', checks: 19, consoleErrors: criticalErrors.length, screenshots: Boolean(outputDir), browser: executablePath }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill();
}
