import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const base = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const out = process.env.TEST_OUTPUT || 'test-results/development';
const debug = process.env.TEST_DEBUG !== '0';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}),
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(8000);
const consoleErrors = [];
const warnings = [];
page.on('pageerror', error => consoleErrors.push(error.message));
page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
  if (msg.type() === 'warning') warnings.push(msg.text());
});
const report = { base, browser: await browser.version(), debug, tests: [], consoleErrors, warnings };
const phase = value => page.getByTestId('phase').filter({ hasText: value }).waitFor();
const snap = () => page.evaluate(() => window.__foundation?.snapshot());
async function test(name, body) {
  try { await body(); report.tests.push({ name, status: 'PASS' }); console.log('PASS:', name); }
  catch (error) { report.tests.push({ name, status: 'FAIL', error: String(error) }); console.log('FAIL:', name, String(error)); }
}
async function enter() {
  await page.goto(base);
  await page.getByRole('button', { name: 'Enter test scene' }).click();
  await phase('READY');
  await page.locator('canvas').waitFor();
}
try {
  await test('Menu, lazy scene load and WebGL2 rendering', async () => {
    await page.goto(base);
    await phase('MENU');
    await page.screenshot({ path: out + '/menu.png' });
    await page.getByRole('button', { name: 'Enter test scene' }).click();
    await phase('READY');
    assert.equal(await page.locator('canvas').count(), 1);
    assert.equal(await page.locator('canvas').evaluate(c => !!c.getContext('webgl2')), true);
    await page.waitForTimeout(800);
    await page.screenshot({ path: out + '/ready.png' });
    if (debug) {
      const s = await snap();
      assert.equal(s.coordinators, 1);
      assert.equal(s.inputBindings, 1);
      assert(s.calls > 0 && s.triangles > 0);
    } else {
      assert.equal(await page.locator('.debug-panel').count(), 0);
      assert.equal(await snap(), undefined);
    }
  });
  await test('Start, pause freeze, resume and reset', async () => {
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await phase('PLAYING');
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await phase('PAUSED');
    const before = debug ? (await snap()).ticks : await page.locator('output').textContent();
    await page.waitForTimeout(500);
    const after = debug ? (await snap()).ticks : await page.locator('output').textContent();
    assert.equal(before, after);
    await page.getByRole('button', { name: 'Resume', exact: true }).click();
    await phase('PLAYING');
    await page.waitForTimeout(200);
    if (debug) assert((await snap()).ticks > before);
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await phase('READY');
    if (debug) assert.equal((await snap()).ticks, 0);
  });
  await test('Keyboard pause and blur never auto-resume', async () => {
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await page.keyboard.press('p');
    await phase('PAUSED');
    await page.getByRole('button', { name: 'Resume', exact: true }).click();
    await page.keyboard.press('Escape');
    await phase('PAUSED');
    await page.getByRole('button', { name: 'Resume', exact: true }).click();
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await phase('PAUSED');
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    assert.equal(await page.getByTestId('phase').textContent(), 'PAUSED');
  });
  await test('Ten resets retain one coordinator and stable resource counts', async () => {
    const samples = [];
    for (let i = 0; i < 10; i++) {
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await phase('READY');
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await page.waitForTimeout(50);
      if (debug) samples.push(await snap());
    }
    if (debug) {
      for (const s of samples) { assert.equal(s.coordinators, 1); assert.equal(s.inputBindings, 1); }
      assert.equal(samples[0].geometries, samples.at(-1).geometries);
      assert.equal(samples[0].textures, samples.at(-1).textures);
    }
    report.resetSamples = samples;
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
  });
  await test('Orbit inspection and responsive canvas', async () => {
    await page.mouse.move(950, 450); await page.mouse.down();
    await page.mouse.move(1080, 420, { steps: 8 }); await page.mouse.up();
    await page.mouse.wheel(0, 100);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500);
    assert.equal(await page.locator('canvas').evaluate(c => c.clientWidth), 1920);
    await page.screenshot({ path: out + '/wide.png' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: out + '/narrow.png' });
    assert(await page.getByRole('button', { name: 'Resume', exact: true }).isVisible());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false);
    await page.setViewportSize({ width: 1280, height: 720 });
  });
  await test('Reduced motion and keyboard menu operation', async () => {
    await page.getByRole('button', { name: 'Main menu', exact: true }).click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Enter test scene' }).focus();
    await page.keyboard.press('Enter');
    await phase('READY');
    await page.keyboard.press('Enter');
    await phase('PLAYING');
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });
  if (debug) {
    await test('Warm baseline measurements at two resolutions', async () => {
      report.performance = [];
      for (const viewport of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
        await page.setViewportSize(viewport);
        await page.getByRole('button', { name: 'Resume', exact: true }).click();
        await page.waitForTimeout(3000);
        await page.evaluate(() => window.__foundation.resetSamples());
        await page.waitForTimeout(5000);
        report.performance.push(await snap());
        await page.getByRole('button', { name: 'Pause', exact: true }).click();
      }
    });
  }
  await test('Return to menu cleans up scene coordinator', async () => {
    await page.getByRole('button', { name: 'Main menu', exact: true }).click();
    await phase('MENU'); await page.waitForTimeout(100);
    assert.equal(await page.locator('canvas').count(), 0);
    if (debug) assert.equal((await snap()).coordinators, 0);
  });
  await test('Normal path has no browser errors', async () => { assert.deepEqual(consoleErrors, []); });
  await test('Actual WebGL context loss shows Retry and menu, then recovers', async () => {
    await enter();
    await page.locator('canvas').evaluate(canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await phase('ERROR');
    assert(await page.getByRole('button', { name: 'Retry' }).isVisible());
    await page.screenshot({ path: out + '/context-error.png' });
    await page.getByRole('button', { name: 'Retry' }).click();
    await phase('READY');
  });

  const unsupported = await browser.newPage();
  await test('WebGL2 unavailable gives actionable retry and menu', async () => {
    await unsupported.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args);
      };
    });
    await unsupported.goto(base);
    await unsupported.getByRole('button', { name: 'Enter test scene' }).click();
    await unsupported.getByRole('alert').waitFor();
    assert.match(await unsupported.getByRole('alert').textContent(), /WebGL2 is unavailable/);
    await unsupported.getByRole('button', { name: 'Retry' }).click();
    assert.equal(await unsupported.getByTestId('phase').textContent(), 'ERROR');
    await unsupported.getByRole('button', { name: 'Main menu' }).click();
    assert.equal(await unsupported.getByTestId('phase').textContent(), 'MENU');
  });
  await unsupported.close();
  const loadingPage = await browser.newPage();
  loadingPage.setDefaultTimeout(8000);
  await test('Cancelling a delayed scene load cannot revive an old session', async () => {
    await loadingPage.route(/FoundationScene.*\.(tsx|js)/, async route => {
      await new Promise(resolve => setTimeout(resolve, 500));
      await route.continue();
    });
    await loadingPage.goto(base);
    await loadingPage.getByRole('button', { name: 'Enter test scene' }).click();
    await loadingPage.getByRole('button', { name: 'Main menu' }).click();
    await loadingPage.waitForTimeout(900);
    assert.equal(await loadingPage.getByTestId('phase').textContent(), 'MENU');
    assert.equal(await loadingPage.locator('canvas').count(), 0);
  });
  await loadingPage.close();
  const failedPage = await browser.newPage();
  failedPage.setDefaultTimeout(8000);
  const injectedErrors = [];
  failedPage.on('pageerror', error => injectedErrors.push(error.message));
  failedPage.on('console', msg => { if (msg.type() === 'error') injectedErrors.push(msg.text()); });
  await test('Failed scene module displays recovery and reload retry succeeds', async () => {
    let blocked = false;
    await failedPage.route(/FoundationScene.*\.(tsx|js)/, async route => {
      if (!blocked) { blocked = true; await route.abort('failed'); }
      else await route.continue();
    });
    await failedPage.goto(base);
    await failedPage.getByRole('button', { name: 'Enter test scene' }).click();
    await failedPage.getByRole('alert').waitFor();
    assert.match(await failedPage.getByRole('alert').textContent(), /could not load/);
    await failedPage.getByRole('button', { name: 'Retry' }).click();
    await failedPage.getByRole('button', { name: 'Enter test scene' }).click();
    await failedPage.getByTestId('phase').filter({ hasText: 'READY' }).waitFor();
  });
  report.injectedFailureErrors = injectedErrors;
  await failedPage.close();
} finally {
  await fs.writeFile(out + '/results.json', JSON.stringify(report, null, 2));
  await browser.close();
}
console.log(JSON.stringify(report, null, 2));
if (report.tests.some(t => t.status === 'FAIL')) process.exitCode = 1;
