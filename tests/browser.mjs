// Run against a production preview. Optional QA packages live outside runtime dependencies.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const qa = createRequire(resolve(process.env.QA_PACKAGE || '.qa/package.json'));
const playwright = qa('playwright-core');
const base = process.env.TOWN_URL || 'http://localhost:4173/';
const out = resolve(process.env.TOWN_SCREENSHOTS || '.qa/results');
await mkdir(out, { recursive: true });

const report = {
  browser: null,
  crossBrowser: {},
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

async function runCoreInteractions(page, { checkDrag = false } = {}) {
  await page.goto(base);
  await page.getByRole('heading', { name: /Building software/i }).waitFor();
  assert.equal(await page.locator('canvas').count(), 0);
  const loaded3dOnLanding = await page.evaluate(
    () =>
      performance
        .getEntriesByType('resource')
        .some((e) => /DeveloperTown|vendor-three|vendor-r3f/i.test(e.name)) ||
      Array.from(document.querySelectorAll('link[rel="modulepreload"], script[src]')).some((el) =>
        /DeveloperTown|vendor-three|vendor-r3f/i.test(el.href || el.src || ''),
      ),
  );
  assert.equal(loaded3dOnLanding, false);

  // Verify held achievements do not leak into rendered text
  const leaked = await page.evaluate(() =>
    ['SANGYAN', 'Srimonishan', 'DSAverse', 'Weekly Contest 521'].some((term) =>
      document.body.innerText.includes(term),
    ),
  );
  assert.equal(leaked, false);

  // Bubble physics drag, keyboard arrows, category filter, list view
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.getByRole('tab', { name: 'Databases' }).click();
  if (checkDrag) {
    const bubble = page.locator('.c-bubble').first();
    const box = await bubble.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + 34, box.y + box.height / 2 + 18, {
        steps: 4,
      });
      await page.mouse.up();
    }
    await bubble.focus();
    await page.keyboard.press('ArrowRight');
  }
  await page.getByRole('button', { name: 'Accessible list view' }).click();
  await page.locator('.c-tech-list').waitFor();
  await page.getByRole('button', { name: 'Switch to physics arena' }).click();

  // Orbital timeline controls + keyboard
  await page.locator('#journey').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Next →' }).click();
  await page.getByText('02 / 07').waitFor();

  // Direct shareable case modal + browser back/forward history
  await page.evaluate(() => {
    location.hash = '#case/dastak';
  });
  await page.getByRole('dialog').getByRole('heading', { name: 'Dastak', level: 2 }).waitFor();
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !location.hash.startsWith('#case/'));
  await page.evaluate(() => history.forward());
  await page.getByRole('dialog').getByRole('heading', { name: 'Dastak', level: 2 }).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(), 0);
}

const chrome = await playwright.chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
report.browser = chrome.version();

try {
  // Multi-viewport responsive & accessibility checks across all 7 requested widths
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['desktop-1920', 1920, 1080],
    ['ultrawide-2560', 2560, 1440],
    ['laptop', 1024, 768],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
    ['mobile-narrow', 360, 800],
  ]) {
    const p = await chrome.newPage({ viewport: { width, height } });
    p.on('pageerror', (e) => report.errors.push(`${name}: ${e.message}`));
    await p.goto(base);
    await p.getByRole('heading', { name: /Building software/i }).waitFor();
    assert.equal(await p.locator('canvas').count(), 0);
    await checkWidthAndImages(p);
    await snap(p, name);
    await audit(p, name);

    if (name === 'desktop') {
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

      await p.locator('#exhibit-patchproof').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-patchproof');

      await p.locator('#exhibit-dastak').scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await snap(p, 'section-dastak');

      await p.locator('#skills').scrollIntoViewIfNeeded();
      await p.waitForTimeout(450);
      await snap(p, 'section-playground');

      await p.locator('#journey').scrollIntoViewIfNeeded();
      await p.waitForTimeout(350);
      await snap(p, 'section-journey');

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
      const patchTab = p.getByRole('tab', { name: 'PatchProof AI' });
      await patchTab.click();
      await p.getByRole('dialog').getByText('Docker Sandbox', { exact: false }).waitFor();
      assert.equal(
        await p.evaluate(() => document.activeElement?.getAttribute('role')),
        'tab',
        'tab switching inside case modal must preserve tab focus',
      );
      await p.keyboard.press('Escape');
      assert.equal(await p.locator('dialog[open]').count(), 0);

      // Printable Resume modal
      await p.getByRole('button', { name: 'Résumé', exact: true }).click();
      await p.getByRole('dialog').waitFor();
      assert.equal(
        await p.locator('#resume-profile h1').count(),
        0,
        'printable profile inside modal must not inject duplicate h1',
      );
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
  const town = await chrome.newPage({ viewport: { width: 1280, height: 800 } });
  town.on('pageerror', (e) => report.errors.push(`town: ${e.message}`));
  await town.goto(base + '#town/gate');
  await town.locator('canvas[data-engine]').waitFor();
  await town.waitForTimeout(1600);
  await snap(town, 'gate-3d');
  await audit(town, 'town');
  await town.getByRole('button', { name: 'Collect stamp' }).click();
  await town.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await town.getByRole('button', { name: 'Open passport' }).click();
  await town.getByRole('dialog').getByText('1 of 7 stamps collected').waitFor();
  await town.getByRole('button', { name: 'Customize town postcard' }).click();
  await town.getByRole('dialog').locator('canvas.postcard-canvas').waitFor();
  await town.keyboard.press('Escape');
  await town.getByRole('button', { name: 'Switch to illustrated view' }).click();
  await town.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await town.close();

  // 200% zoom / narrow 640px desktop reflow check
  const zoom = await chrome.newPage({ viewport: { width: 640, height: 450 } });
  await zoom.goto(base);
  await zoom.getByRole('heading', { name: /Building software/i }).waitFor();
  await checkWidthAndImages(zoom);
  await zoom.close();

  // Reduced-motion check
  const reduced = await chrome.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(base);
  await reduced.getByRole('heading', { name: /Building software/i }).waitFor();
  await reduced.close();

  // Direct WebGL-disabled fallback check
  const noWebGL = await chrome.newPage();
  await noWebGL.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes('webgl')) return null;
      return get.call(this, type, ...args);
    };
  });
  await noWebGL.goto(base + '#town/workshop');
  await noWebGL.getByRole('button', { name: 'Retry 3D' }).waitFor();
  await noWebGL.close();

  // Cross-browser functional matrix: Chromium, Firefox, WebKit
  const browserEnv = {
    ...process.env,
    NO_PROXY: 'localhost,127.0.0.1',
    HTTP_PROXY: '',
    HTTPS_PROXY: '',
  };
  const engines = [
    [
      'chromium',
      async () =>
        playwright.chromium.launch({
          channel: 'chrome',
          headless: true,
          timeout: 20000,
          env: browserEnv,
        }),
    ],
    [
      'firefox',
      async () => playwright.firefox.launch({ headless: true, timeout: 20000, env: browserEnv }),
    ],
    [
      'webkit',
      async () => playwright.webkit.launch({ headless: true, timeout: 20000, env: browserEnv }),
    ],
  ];
  for (const [engineName, launcher] of engines) {
    let instance = null;
    try {
      instance = await launcher();
      const page = await instance.newPage({ viewport: { width: 1280, height: 800 } });
      page.setDefaultTimeout(15000);
      const engineErrors = [];
      page.on('pageerror', (e) => engineErrors.push(e.message));
      await runCoreInteractions(page, { checkDrag: true });
      await checkWidthAndImages(page);
      // Test touch mobile context per engine
      const touchCtx = await instance.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: engineName !== 'firefox',
      });
      const touchPage = await touchCtx.newPage();
      touchPage.setDefaultTimeout(15000);
      await touchPage.goto(base);
      await touchPage.getByRole('button', { name: 'Menu' }).click();
      await touchPage.getByRole('link', { name: 'Achievements' }).waitFor();
      await touchCtx.close();
      await page.close();
      assert.deepEqual(engineErrors, []);
      report.crossBrowser[engineName] = {
        status: 'passed',
        version: instance.version(),
        errors: engineErrors,
      };
    } catch (err) {
      report.crossBrowser[engineName] = {
        status: 'failed',
        error: err.message,
      };
      report.errors.push(`${engineName}: ${err.message}`);
    } finally {
      await instance?.close();
    }
  }

  assert.deepEqual(report.brokenImages, []);
  assert.deepEqual(report.errors, []);
  assert.deepEqual(Object.values(report.accessibility).flat(), []);
} finally {
  await writeFile(resolve(out, 'checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
  await chrome.close();
}
