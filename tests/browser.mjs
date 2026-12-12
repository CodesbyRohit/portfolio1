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
  skillsComparison: {},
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
  await page.evaluate(async () => {
    await document.fonts.ready;
    const decodeWait = Promise.all(
      Array.from(document.images)
        .filter((img) => {
          const r = img.getBoundingClientRect();
          return img.loading !== 'lazy' || (r.bottom > 0 && r.top < innerHeight + 100);
        })
        .map((img) =>
          img.complete
            ? img.decode().catch(() => {})
            : new Promise((r) => {
                img.addEventListener('load', r, { once: true });
                img.addEventListener('error', r, { once: true });
              }),
        ),
    );
    await Promise.race([decodeWait, new Promise((r) => setTimeout(r, 1000))]);
  });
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

async function runCoreInteractions(page) {
  await page.goto(base);
  await page.getByRole('heading', { name: /Software built to prove/i }).waitFor();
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

  // Verify deprecated disclaimer & withheld contest names never appear
  const forbiddenText = await page.evaluate(() =>
    ['27 technologies shown', 'SANGYAN', 'Srimonishan', 'DSAverse', 'Weekly Contest 521'].some(
      (term) => document.body.innerText.includes(term),
    ),
  );
  assert.equal(forbiddenText, false);

  // Skills section: 7 primary categories shown cleanly, hover/focus/tap reveals technologies & links
  await page.locator('#skills').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('.ds-skill-cat').count(), 7);
  await page.getByRole('button', { name: /Verification & AI/i }).click();
  await page.getByText('Regression Harnesses').first().waitFor();

  // Clicking a linked project inside skills opens case study cleanly
  await page.locator('.ds-skill-tray .ds-proj-chip').first().click();
  await page.getByRole('dialog').getByRole('heading', { level: 2 }).waitFor();
  await page.keyboard.press('Escape');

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
  await page.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 0);
  assert.equal(await page.locator('dialog[open]').count(), 0);
}

const chrome = await playwright.chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
report.browser = chrome.version();

try {
  // Responsive checks across 320, 375, 390, 768, 1024, 1440, 1920 px
  for (const [name, width, height] of [
    ['desktop', 1440, 900],
    ['desktop-1920', 1920, 1080],
    ['laptop', 1024, 768],
    ['tablet', 768, 1024],
    ['mobile', 390, 844],
    ['mobile-375', 375, 812],
    ['mobile-320', 320, 640],
  ]) {
    const p = await chrome.newPage({ viewport: { width, height } });
    p.on('pageerror', (e) => report.errors.push(`${name}: ${e.message}`));
    await p.goto(base);
    await p.getByRole('heading', { name: /Software built to prove/i }).waitFor();
    assert.equal(await p.locator('canvas').count(), 0);
    await checkWidthAndImages(p);
    await snap(p, name);
    await audit(p, name);

    if (name === 'desktop') {
      // Curation checks: 4 flagship exhibits visible, skills collapsed by default, minor PRs omitted
      assert.equal(await p.locator('#work article[id^="exhibit-"]').count(), 4);
      assert.equal(await p.locator('.ds-skill-item').count(), 0);
      assert.equal(await p.getByText(/Fundora|CloudLab/i).count(), 0);

      await p.locator('#work').scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await snap(p, 'section-projects');

      await p.locator('#skills').scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await snap(p, 'skills-default');
      await p.getByRole('button', { name: /Infra & Security/i }).hover();
      await p.waitForTimeout(150);
      assert.ok((await p.locator('.ds-skill-item').count()) >= 3);
      await snap(p, 'skills-grid');

      await p.locator('#explore-world').scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await snap(p, 'section-town');

      await p.locator('#about').scrollIntoViewIfNeeded();
      await p.waitForTimeout(200);
      await snap(p, 'section-contact');
      await checkWidthAndImages(p);

      // Flagship case study modal + tab switch focus preservation
      await p.locator('#work').scrollIntoViewIfNeeded();
      await p
        .getByRole('button', { name: /Case study/i })
        .first()
        .click();
      await p.getByRole('dialog').waitFor();
      await audit(p, 'case');
      await snap(p, 'case');
      await p.getByRole('tab', { name: 'PatchProof AI' }).click();
      await p.getByRole('dialog').getByText('Docker Sandbox', { exact: false }).waitFor();
      assert.equal(await p.evaluate(() => document.activeElement?.getAttribute('role')), 'tab');
      await p.keyboard.press('Escape');

      // Archive disclosure: MediVault & KrishiSync accessible inside optional archive
      await p.getByRole('button', { name: /Browse archive/i }).click();
      await p.getByRole('heading', { name: 'MediVault' }).waitFor();
      await p.getByRole('heading', { name: 'KrishiSync' }).waitFor();

      // Semantic PDF résumé links (no eager preload on landing; 200 application/pdf on request)
      const fetchedPdfOnLoad = await p.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .some((e) => e.name.includes('Rohit_Srivastava_Resume.pdf')),
      );
      assert.equal(fetchedPdfOnLoad, false);

      const navResume = p.locator('a.ds-nav-resume');
      assert.equal(await navResume.getAttribute('href'), '/Rohit_Srivastava_Resume.pdf');
      assert.equal(await navResume.getAttribute('target'), '_blank');
      assert.equal(await navResume.getAttribute('rel'), 'noopener noreferrer');

      const heroResume = p.locator('#welcome a[href="/Rohit_Srivastava_Resume.pdf"]');
      assert.equal(await heroResume.getAttribute('target'), '_blank');
      assert.equal(await heroResume.getAttribute('rel'), 'noopener noreferrer');

      const contactResume = p.locator('#contact a[download="Rohit_Srivastava_Resume.pdf"]');
      assert.equal(await contactResume.getAttribute('href'), '/Rohit_Srivastava_Resume.pdf');

      const pdfCheck = await p.evaluate(async () => {
        const res = await fetch('/Rohit_Srivastava_Resume.pdf');
        const buf = new Uint8Array(await res.arrayBuffer());
        const head = String.fromCharCode(...buf.slice(0, 5));
        return {
          status: res.status,
          contentType: res.headers.get('content-type') || '',
          head,
          size: buf.length,
        };
      });
      assert.equal(pdfCheck.status, 200);
      assert.match(pdfCheck.contentType, /application\/pdf/i);
      assert.equal(pdfCheck.head, '%PDF-');

      // Direct #resume fallback modal stays intact with print action
      await p.evaluate(() => {
        location.hash = '#resume';
      });
      await p.getByRole('dialog').waitFor();
      assert.equal(await p.locator('#resume-profile h1').count(), 0);
      await p.evaluate(() => {
        window.print = () => (window.printRequested = true);
      });
      await p.getByRole('button', { name: 'Print summary' }).click();
      assert.equal(await p.evaluate(() => window.printRequested), true);
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => document.querySelectorAll('dialog[open]').length === 0);
    }

    if (name === 'mobile-375') {
      await p.locator('#skills').scrollIntoViewIfNeeded();
      await p.getByRole('button', { name: /Verification & AI/i }).click();
      await p.getByText('Regression Harnesses').waitFor();
      await snap(p, 'skills-mobile-grid');
    }

    await p.close();
  }

  // Desktop 3D Town: bounded pointer orbit + stamp + passport + postcard
  const town = await chrome.newPage({ viewport: { width: 1280, height: 800 } });
  town.on('pageerror', (e) => report.errors.push(`town: ${e.message}`));
  await town.goto(base + '#town/gate');
  const canvas = town.locator('canvas[data-engine]');
  await canvas.waitFor();
  await town.waitForTimeout(1400);
  const cBox = await canvas.boundingBox();
  if (cBox) {
    await town.mouse.move(cBox.x + cBox.width * 0.5, cBox.y + cBox.height * 0.4);
    await town.mouse.down();
    await town.mouse.move(cBox.x + cBox.width * 0.5 + 110, cBox.y + cBox.height * 0.4 + 35, {
      steps: 6,
    });
    await town.mouse.up();
    await town.waitForTimeout(300);
  }
  await snap(town, 'gate-3d');
  await audit(town, 'town');
  await town.getByRole('button', { name: 'Collect stamp' }).click();
  await town.getByRole('button', { name: 'Stamp collected' }).waitFor();
  await town.getByRole('button', { name: 'Open passport' }).click();
  await town.getByRole('dialog').getByText('1 of 7 stamps collected').waitFor();
  await town.getByRole('button', { name: 'Customize town postcard' }).click();
  await town.getByRole('dialog').locator('canvas.postcard-canvas').waitFor();
  await town.keyboard.press('Escape');
  const switchBtn = town.getByRole('button', { name: 'Switch to illustrated view' });
  if (await switchBtn.isVisible()) await switchBtn.click();
  await town.getByRole('button', { name: 'Retry 3D' }).waitFor();
  assert.equal(
    await town
      .locator('.tour-top-right a[href="/Rohit_Srivastava_Resume.pdf"]')
      .getAttribute('target'),
    '_blank',
  );
  await town.close();

  // Mobile 3D Town: fixed camera angle & scroll-friendly touch-action: pan-y
  const mobileTownCtx = await chrome.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const mTown = await mobileTownCtx.newPage();
  await mTown.goto(base + '#town/gate');
  await mTown.locator('canvas[data-engine]').waitFor();
  await mTown.waitForTimeout(1200);
  const mobileTouchAction = await mTown
    .locator('canvas[data-engine]')
    .evaluate((el) => getComputedStyle(el).touchAction);
  assert.equal(mobileTouchAction, 'pan-y');
  await snap(mTown, 'mobile-3d');
  await mobileTownCtx.close();

  // Reduced-motion check
  const reduced = await chrome.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(base);
  await reduced.getByRole('heading', { name: /Software built to prove/i }).waitFor();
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

  // Cross-browser matrix: Chromium, Firefox, WebKit
  const browserEnv = {
    ...process.env,
    NO_PROXY: 'localhost,127.0.0.1',
    HTTP_PROXY: '',
    HTTPS_PROXY: '',
  };
  for (const [engineName, launcher] of [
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
  ]) {
    let instance = null;
    try {
      instance = await launcher();
      const page = await instance.newPage({ viewport: { width: 1280, height: 800 } });
      page.setDefaultTimeout(15000);
      const engineErrors = [];
      page.on('pageerror', (e) => engineErrors.push(e.message));
      await runCoreInteractions(page);
      await checkWidthAndImages(page);
      const touchCtx = await instance.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: engineName !== 'firefox',
      });
      const touchPage = await touchCtx.newPage();
      touchPage.setDefaultTimeout(15000);
      await touchPage.goto(base);
      await touchPage.getByRole('button', { name: 'Menu' }).click();
      await touchPage
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link', { name: 'Capabilities' })
        .waitFor();
      await touchCtx.close();
      await page.close();
      assert.deepEqual(engineErrors, []);
      report.crossBrowser[engineName] = {
        status: 'passed',
        version: instance.version(),
        errors: engineErrors,
      };
    } catch (err) {
      report.crossBrowser[engineName] = { status: 'failed', error: err.message };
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
