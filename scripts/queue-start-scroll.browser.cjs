const assert = require('node:assert/strict');
const { chromium } = require('playwright');

/** Измеряет положение разделителя на каждом кадре реальной прокрутки Chromium. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome' });

  try {
    const page = await browser.newPage({
      viewport: { width: 1020, height: 650 }
    });
    await page.route('**/queue-start-scroll-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: `<style>
        body { height: 200vh; padding: 60px; }
        .scroll-wrapper__slot { overflow: auto; width: 750px; height: 390px; }
        table { width: 1500px; border-spacing: 0; } td { height: 45px; }
      </style>
      <div class="scroll-wrapper"><div class="scroll-wrapper__slot"><table>
        <tbody class="executive-table__body"></tbody>
      </table></div></div><div id="app"></div>`
      })
    );
    await page.goto(
      (process.env.ERP_TEST_URL || 'http://127.0.0.1:8196') +
        '/queue-start-scroll-check'
    );
    await page.evaluate(async () => {
      const path = '/src/components/ProductionTask/QueueStartBoundary.vue';
      const source = await (await fetch(path)).text();
      const vuePath = source.match(/"([^"]*\/vue\.js\?v=[a-f0-9]+)"/)[1];
      const { createApp, h } = await import(vuePath);
      const { default: Boundary } = await import(path);
      const viewport = document.querySelector('.scroll-wrapper__slot');
      const body = viewport.querySelector('tbody');
      const starts = Array.from({ length: 36 }, (_, index) => {
        const row = body.insertRow();
        row.insertCell().textContent = String(index);
        if (index === 6) row.dataset.queueStartEdge = 'before';

        return index === 9 ? null : new Date(2026, 11, 1, 8, index);
      });
      window.savedDates = [];
      createApp({
        render: () =>
          h(Boundary, {
            viewport,
            starts,
            onChange: date => window.savedDates.push(date)
          })
      }).mount('#app');
      viewport.scrollTop = 118;
    });
    const line = page.locator('.queue-start-boundary');
    await line.waitFor();
    await page.mouse.move(320, 230);
    await page.evaluate(() => {
      const row = document.querySelector('[data-queue-start-edge]');
      const line = document.querySelector('.queue-start-boundary');
      const viewport = document.querySelector('.scroll-wrapper__slot');
      window.scrollSamples = [];
      /** Учитывает кадры движения, которые пропускает замер после остановки колеса. */
      function sample() {
        const rect = line.getBoundingClientRect();
        window.scrollSamples.push({
          scroll: viewport.scrollTop,
          error: Math.abs(
            rect.top + rect.height / 2 - row.getBoundingClientRect().top
          )
        });
        window.sampleFrame = requestAnimationFrame(sample);
      }
      window.sampleFrame = requestAnimationFrame(sample);
    });
    for (const delta of [19, 19, 19, 19, -19, -19, -19, -19]) {
      await page.mouse.wheel(20, delta);
      await page.evaluate(
        () =>
          new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(resolve))
          )
      );
    }
    const samples = await page.evaluate(() => {
      cancelAnimationFrame(window.sampleFrame);
      return window.scrollSamples;
    });
    assert(new Set(samples.map(sample => sample.scroll)).size > 2);
    assert(
      Math.max(...samples.map(sample => sample.error)) <= 1,
      'Разделитель отстал от строки при прокрутке'
    );

    const grip = await line.getByRole('button').boundingBox();
    const x = grip.x + grip.width / 2;
    await page.mouse.move(x, grip.y + grip.height / 2);
    await page.mouse.down();
    const y = await page
      .locator('tbody tr')
      .nth(9)
      .evaluate(row => {
        row.scrollIntoView({ block: 'center' });
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
    await page.mouse.move(x, y, { steps: 5 });
    await page.waitForFunction(y => {
      const rect = document
        .querySelector('.queue-start-boundary_held')
        ?.getBoundingClientRect();
      return rect && Math.abs(rect.top + rect.height / 2 - y) <= 1;
    }, y);
    await page.mouse.up();
    assert.deepEqual(await page.evaluate(() => window.savedDates), []);
    console.log(
      'Граница совпала со строкой при прокрутке. Отпускание над строкой без даты сохранило прежнее начало.'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
