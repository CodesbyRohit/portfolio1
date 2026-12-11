// Run against a production preview. Optional QA packages live outside the runtime dependencies.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const qa = createRequire(resolve(process.env.QA_PACKAGE || '.qa/package.json'));
const { chromium } = qa('playwright-core');
const base = process.env.TOWN_URL || 'http://127.0.0.1:4173/';
const out = resolve(process.env.TOWN_SCREENSHOTS || '.qa/results');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const report = { browser: browser.version(), screens: [], accessibility: {}, errors: [] };
async function audit(page, label) {
  await page.addScriptTag({ path: qa.resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })
    ).violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })),
  );
  report.accessibility[label] = issues;
}
async function snap(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(out, name + '.jpg'), type: 'jpeg', quality: 83 });
  report.screens.push(name);
}
async function checkWidth(page) {
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'page overflows viewport',
  );
}
try {
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['laptop', 1024, 768],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } });
    p.on('pageerror', (e) => report.errors.push(e.message));
    await p.goto(base);
    await p.getByRole('heading', { name: 'Hey, I’m Rohit!' }).waitFor();
    await checkWidth(p);
    await snap(p, name);
    await audit(p, name);
    await p.getByRole('button', { name: 'Professional mode' }).click();
    await p.reload();
    await p.getByRole('heading', { name: 'Rohit Srivastava', exact: true }).waitFor();
    assert.equal(await p.locator('canvas').count(), 0);
    assert.ok(
      await p.evaluate(
        () =>
          !performance.getEntriesByType('resource').some((e) => e.name.includes('DeveloperTown')),
      ),
    );
    if (name === 'desktop') {
      await snap(p, 'professional');
      await audit(p, 'professional');
      await p.getByRole('button', { name: 'Read case study' }).click();
      await p.getByRole('dialog').waitFor();
      await audit(p, 'case');
      await snap(p, 'case');
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('dialog[open]').count(), 0);
      await p.getByRole('link', { name: 'Résumé' }).click();
      await p.getByRole('dialog').waitFor();
      await p.evaluate(() => {
        window.print = () => (window.printRequested = true);
      });
      await p.getByRole('button', { name: 'Print or save PDF' }).click();
      assert.equal(await p.evaluate(() => window.printRequested), true);
      await p.keyboard.press('Escape');
    }
    await p.close();
  }
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  p.on('pageerror', (e) => report.errors.push(e.message));
  await p.goto(base + '#town/gate');
  await p.locator('canvas[data-engine]').waitFor();
  await p.waitForTimeout(1800);
  await snap(p, 'gate-3d');
  await p.evaluate(() => (window.firstCanvas = document.querySelector('canvas')));
  await p.getByRole('button', { name: 'Collect stamp' }).click();
  await p.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await p.getByRole('button', { name: 'Open passport' }).click();
  await p.getByText('1 of 7 stamps collected').waitFor();
  await p.keyboard.press('Escape');
  await p
    .getByRole('navigation', { name: 'Town minimap' })
    .getByRole('link', { name: 'Rohit’s Home' })
    .click();
  await p.waitForTimeout(1200);
  assert.ok(await p.evaluate(() => window.firstCanvas === document.querySelector('canvas')));
  await snap(p, 'home-3d');
  await p.getByRole('button', { name: 'Read my story' }).click();
  await p.getByRole('dialog').getByText('Computer Engineering', { exact: true }).waitFor();
  await p.keyboard.press('Escape');
  await p.locator('dialog').waitFor({ state: 'detached' });
  await p.waitForURL('**/#town/home');
  await p.evaluate(() => window.scrollBy(0, 410));
  await p.getByRole('heading', { name: 'Builder’s Workshop', level: 1 }).waitFor();
  await p.waitForTimeout(1200);
  await snap(p, 'workshop-3d');
  await audit(p, 'workshop');
  await p.getByRole('button', { name: 'Inspect NIRNAY' }).click();
  await p.getByRole('dialog').getByText('Technical decisions', { exact: true }).waitFor();
  await p.getByRole('tab', { name: 'MediVault' }).click();
  await p.getByRole('dialog').getByText('Spring Security', { exact: true }).waitFor();
  await p.keyboard.press('Escape');
  for (const [id, heading] of [
    ['library', 'Curiosity Library'],
    ['park', 'Achievement Park'],
    ['cafe', 'Community Café'],
    ['plaza', 'Friendship Plaza'],
  ]) {
    await p.goto(base + '#town/' + id);
    await p.getByRole('heading', { name: heading, level: 1 }).waitFor();
    const retryBtn = p.getByRole('button', { name: 'Retry 3D' });
    if (await retryBtn.isVisible().catch(() => false)) {
      await retryBtn.click();
    }
    await p.locator('canvas[data-engine]').waitFor();
    await p.waitForTimeout(1200);
    await snap(p, id + '-3d');
  }
  await p.getByRole('button', { name: 'Create postcard' }).click();
  await p.locator('.postcard-canvas').waitFor();
  await p.waitForTimeout(400);
  await snap(p, 'postcard');
  await audit(p, 'postcard');
  await p.keyboard.press('Escape');
  await p.goto(base + '#town/gate');
  await p.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await p.reload();
  await p.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await p.locator('canvas[data-engine]').waitFor();
  await p.evaluate(() =>
    document
      .querySelector('canvas')
      .getContext('webgl2')
      .getExtension('WEBGL_lose_context')
      .loseContext(),
  );
  await p.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await p.getByRole('button', { name: 'Retry 3D' }).click();
  await p.locator('canvas[data-engine]').waitFor();
  await p.getByRole('button', { name: 'Switch to illustrated view' }).click();
  await p.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await p.getByRole('button', { name: 'Retry 3D' }).click();
  await p.locator('canvas[data-engine]').waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(1200);
  await checkWidth(p);
  await snap(p, 'mobile-3d');
  await p.close();
  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(base);
  await reduced.getByRole('heading', { name: 'Rohit Srivastava', exact: true }).waitFor();
  await reduced.close();
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes('webgl')) return null;
      return get.call(this, type, ...args);
    };
  });
  await fallback.goto(base + '#town/workshop');
  await fallback.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await fallback.getByRole('button', { name: 'Inspect NIRNAY' }).click();
  await fallback.getByRole('dialog').waitFor();
  await fallback.close();
  assert.deepEqual(report.errors, []);
  assert.deepEqual(Object.values(report.accessibility).flat(), []);
} finally {
  await writeFile(resolve(out, 'checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  await browser.close();
}
