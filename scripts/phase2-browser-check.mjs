import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const url = process.env.TEST_URL || 'http://127.0.0.1:5173/';
const out = process.env.TEST_OUTPUT || 'test-results/phase2-development';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [], warnings = [], checks = [];
const debug = process.env.TEST_DEBUG !== '0';
const performanceRuns = [];
page.setDefaultTimeout(8000);
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); if (m.type() === 'warning') warnings.push(m.text()); });
const phase = async p => page.waitForFunction(p => document.querySelector('[data-testid=phase]')?.textContent === p, p);
const snap = () => page.evaluate(() => window.__foundation?.snapshot());
async function check(name, fn) { try { await fn(); checks.push({ name, pass: true }); } catch (e) { checks.push({ name, pass: false, error: String(e) }); } }
try {
  await page.goto(url);
  await page.getByRole('button', { name: 'Enter test scene' }).click(); await phase('READY');
  await page.waitForTimeout(500); await page.screenshot({ path: out + '/ready.png' });
  await check('single runtime and loaded character', async () => { const s = await snap(); if (debug) { assert.equal(s.coordinators, 1); assert.equal(s.inputBindings, 1); assert(s.player); } else { assert.equal(s, undefined); assert.equal(await page.locator('.debug-panel').count(), 0); } });
  await check('mouse capture and ground movement', async () => {
    await page.getByRole('button', { name: 'Start', exact: true }).click(); await phase('PLAYING');
    assert(await page.evaluate(() => !!document.pointerLockElement));
    await page.keyboard.down('w'); await page.waitForTimeout(900); await page.keyboard.up('w');
    if (debug) assert((await snap()).player.position.z < 0); await page.screenshot({ path: out + '/moving.png' });
  });
  await check('jump rises and lands', async () => {
    await page.waitForTimeout(300); const y = (await snap())?.player.position.y;
    await page.keyboard.press('Space'); await page.waitForTimeout(150); if (debug) assert((await snap()).player.position.y > y + 0.3);
    await page.waitForTimeout(1000); if (debug) assert((await snap()).player.grounded);
  });
  await check('mouse look changes heading', async () => {
    const before = (await snap())?.player.yaw; await page.mouse.move(750, 300); await page.mouse.move(850, 350);
    await page.waitForTimeout(100); if (debug) assert.notEqual((await snap()).player.yaw, before);
  });
  await check('pause freezes and clears held input', async () => {
    await page.keyboard.down('w'); await page.keyboard.press('p'); await phase('PAUSED');
    const before = await snap(); await page.waitForTimeout(250); if (debug) assert.deepEqual((await snap()).player.position, before.player.position);
    assert.equal(await page.evaluate(() => !!document.pointerLockElement), false);
    await page.keyboard.up('w'); await page.waitForTimeout(1100);
    await page.getByRole('button', { name: 'Resume', exact: true }).click(); await phase('PLAYING');
    await page.keyboard.press('p'); await phase('PAUSED');
  });
  await check('reset restores spawn', async () => {
    await page.getByRole('button', { name: 'Reset', exact: true }).click(); await phase('READY');
    const s = await snap(); if (debug) { assert.equal(s.ticks, 0); assert.deepEqual(s.player.position, { x: 0, y: 0.92, z: 3 }); }
  });
  if (debug) await check('warm performance at two desktop resolutions', async () => {
    for (const viewport of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
      await page.setViewportSize(viewport); await page.waitForTimeout(1100);
      await page.getByRole('button', { name: 'Start', exact: true }).click(); await phase('PLAYING');
      await page.waitForTimeout(2000); await page.evaluate(() => window.__foundation.resetSamples());
      await page.waitForTimeout(3000); performanceRuns.push(await snap());
      await page.keyboard.press('p'); await phase('PAUSED');
      await page.getByRole('button', { name: 'Reset', exact: true }).click(); await phase('READY');
    }
  });
  await check('blocked mouse capture stays ready and explains retry', async () => {
    await page.evaluate(() => { HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new Error('test denial')); });
    await page.getByRole('button', { name: 'Start', exact: true }).click(); await phase('READY');
    await page.getByText('Mouse capture was blocked.', { exact: false }).waitFor();
  });
  await check('menu reload disposes old simulation', async () => {
    await page.getByRole('button', { name: 'Main menu', exact: true }).click(); await phase('MENU'); if (debug) assert.equal((await snap()).player, null);
    await page.getByRole('button', { name: 'Enter test scene' }).click(); await phase('READY'); if (debug) assert.equal((await snap()).coordinators, 1);
  });
  await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: out + '/narrow.png' });
  await check('no browser errors', async () => assert.deepEqual(errors, []));
} finally {
  const report = { url, browser: await browser.version(), checks, errors, warnings, performanceRuns, metrics: await snap() };
  await fs.writeFile(out + '/results.json', JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2)); await browser.close();
}
if (checks.some(c => !c.pass)) process.exitCode = 1;

