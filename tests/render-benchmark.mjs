import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
const qa = createRequire(resolve(process.env.QA_PACKAGE || '.qa/package.json'));
const { chromium } = qa('playwright-core');
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.env.TOWN_NATIVE_GPU
    ? []
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const results = [];
try {
  for (const [label, width, height, dpr] of [
    ['Desktop', 1280, 800, 1],
    ['Mobile viewport', 390, 844, 2],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: dpr,
      isMobile: dpr === 2,
    });
    // Count animation frames that actually issue instanced draws. No instrumentation ships to visitors.
    await page.addInitScript(() => {
      window.townDraws = 0;
      const gl = WebGL2RenderingContext.prototype,
        draw = gl.drawElementsInstanced;
      gl.drawElementsInstanced = function (...args) {
        window.townDraws++;
        return draw.apply(this, args);
      };
    });
    await page.goto((process.env.TOWN_URL || 'http://127.0.0.1:4173/') + '#town/gate');
    await page.waitForFunction(() => window.townDraws > 0);
    await page.waitForTimeout(6500);
    const measurement = await page.evaluate(
      () =>
        new Promise((done) => {
          let last = window.townDraws,
            frames = 0;
          const start = performance.now();
          function sample(now) {
            if (window.townDraws !== last) {
              last = window.townDraws;
              frames++;
            }
            if (now - start < 5000) {
              requestAnimationFrame(sample);
              return;
            }
            const canvas = document.querySelector('canvas');
            done({
              frames,
              seconds: (now - start) / 1000,
              fps: Math.round((frames * 10000) / (now - start)) / 10,
              buffer: [canvas.width, canvas.height],
              renderer: (() => {
                const gl = canvas.getContext('webgl2'),
                  ext = gl.getExtension('WEBGL_debug_renderer_info');
                return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unspecified';
              })(),
            });
          }
          requestAnimationFrame(sample);
        }),
    );
    results.push({ label, width, height, dpr, ...measurement });
    await page.close();
  }
} finally {
  await browser.close();
}
await writeFile(
  process.env.TOWN_NATIVE_GPU ? '.qa/native-benchmark.json' : '.qa/render-benchmark.json',
  JSON.stringify(results, null, 2),
);
console.log(results);
