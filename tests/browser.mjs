// Run against a production preview. Optional QA packages live outside runtime dependencies.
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
const report = {
  browser: browser.version(),
  screens: [],
  accessibility: {},
  brokenImages: [],
  errors: [],
};

async function audit(page, label) {
  await page.addScriptTag({ path: qa.resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      })
    ).violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      targets: v.nodes.map((n) => n.target),
    })),
  );
  report.accessibility[label] = issues;
}

async function snap(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(out, name + '.jpg'), type: 'jpeg', quality: 84 });
  report.screens.push(name);
}

async function checkWidthAndImages(page) {
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'page overflows viewport',
  );
  const broken = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img'))
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.src),
  );
  report.brokenImages.push(...broken);
}

try {
  // Multi-viewport responsive & accessibility checks
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['laptop', 1024, 768],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
    ['mobile-narrow', 360, 800],
  ]) {
    const p = await browser.newPage({ viewport: { width, height } });
    p.on('pageerror', (e) => report.errors.push(e.message));
    await p.goto(base);
    await p.getByRole('heading', { name: /Building software/i }).waitFor();
    assert.equal(await p.locator('canvas').count(), 0);
    assert.ok(
      await p.evaluate(
        () =>
          !performance.getEntriesByType('resource').some((e) => e.name.includes('DeveloperTown')),
      ),
    );
    await checkWidthAndImages(p);
    await snap(p, name);
    await audit(p, name);

    if (name === 'desktop') {
      // Scroll through major exhibition chapters & capture each
      await p.locator('#gateway').scrollIntoViewIfNeeded();
      await p.waitForTimeout(350);
      await snap(p, 'section-gateway');

      await p.locator('#achievements').scrollIntoViewIfNeeded();
      await p.waitForTimeout(550);
      await snap(p, 'section-achievements');

      await p.locator('#about').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-about');

      await p.locator('#exhibit-blastradius').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-museum');

      await p.locator('#skills').scrollIntoViewIfNeeded();
      await p.waitForTimeout(450);
      await snap(p, 'section-playground');

      // Test Playground category filtering + accessible list mode toggle
      await p.getByRole('tab', { name: 'Databases' }).click();
      await p.getByRole('button', { name: 'Accessible list view' }).click();
      await p.locator('.c-tech-list').waitFor();
      await p.getByRole('button', { name: 'Switch to physics arena' }).click();

      await p.locator('#journey').scrollIntoViewIfNeeded();
      await p.waitForTimeout(350);
      await snap(p, 'section-journey');
      await p.getByRole('button', { name: 'Next →' }).click();
      await p.getByText('02 / 07').waitFor();

      await p.locator('#explore-world').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-town-invite');

      await p.locator('#contact').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-contact');
      await checkWidthAndImages(p);

      // Interactive case study modal via exhibit button
      await p.locator('#exhibit-blastradius').scrollIntoViewIfNeeded();
      await p.getByRole('button', { name: 'Inspect full case study' }).first().click();
      await p.getByRole('dialog').waitFor();
      await audit(p, 'case');
      await snap(p, 'case');
      await p.getByRole('tab', { name: 'PatchProof AI' }).click();
      await p.getByRole('dialog').getByText('Docker Sandbox', { exact: false }).waitFor();
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('dialog[open]').count(), 0);

      // Printable Resume modal
      await p.getByRole('button', { name: 'Résumé', exact: true }).click();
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

  // Optional 3D My Little Developer Town route & fallback verification
  const town = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  town.on('pageerror', (e) => report.errors.push(e.message));
  await town.goto(base + '#town/gate');
  await town.locator('canvas[data-engine]').waitFor();
  await town.waitForTimeout(1600);
  await snap(town, 'gate-3d');
  await audit(town, 'town');
  await town.getByRole('button', { name: 'Collect stamp' }).click();
  await town.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await town.getByRole('button', { name: 'Switch to illustrated view' }).click();
  await town.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await town.close();

  // Reduced-motion check renders without animation blocks
  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(base);
  await reduced.getByRole('heading', { name: /Building software/i }).waitFor();
  await reduced.close();

  // Direct shareable case study URL + no-WebGL Town fallback check
  const directCase = await browser.newPage();
  await directCase.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes('webgl')) return null;
      return get.call(this, type, ...args);
    };
  });
  await directCase.goto(base + '#case/dastak');
  await directCase.getByRole('dialog').getByRole('heading', { name: 'Dastak', level: 2 }).waitFor();
  await directCase.goto(base + '#town/workshop');
  await directCase.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await directCase.close();

  assert.deepEqual(report.brokenImages, []);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(Object.values(report.accessibility).flat(), []);
} finally {
  await writeFile(resolve(out, 'checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  await browser.close();
}
