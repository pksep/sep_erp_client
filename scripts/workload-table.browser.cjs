const { chromium } = require('playwright');
const assert = require('node:assert/strict');

/** Проверяет совместное отображение загрузки и дельты без входа в ERP. @returns {Promise<void>} */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  try {
    const page = await browser.newPage({
      viewport: { width: 1600, height: 900 }
    });
    const errors = [];
    const requests = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/erp463-workload-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="app"><div id="check"></div></div></body></html>'
      })
    );
    await page.route('**/dev-erp-api/**', route => {
      requests.push(new URL(route.request().url()).pathname);
      return route.fulfill({ json: [] });
    });
    await page.goto(
      `${process.env.ERP_TEST_URL || 'http://127.0.0.1:8463'}/erp463-workload-check`
    );
    await page.evaluate(async () => {
      const tablePath =
        '/src/components/ProductionTask/Workload/WorkloadTable.vue';
      const source =
        (await (await fetch('/src/main.ts')).text()) +
        (await (await fetch(tablePath)).text());

      /** Находит те же Vue-зависимости, которые использует Vite. @returns {string} */
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, ref, nextTick } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const { createRouter, createMemoryHistory } = await import(
        dep('vue-router')
      );
      const { default: yui } = await import(dep('@pksep_yui'));
      const { default: Table } = await import(tablePath);
      const { default: i18n } = await import('/src/langs/config.js');
      const { default: permissionDisabled } = await import(
        '/src/utils/directives/v-permission-disabled.ts'
      );
      await import('/node_modules/@pksep/yui/dist/style.css');
      await import('/src/assets/style/style.css');
      const router = createRouter({
        history: createMemoryHistory(),
        routes: []
      });
      const type = ref('metall');
      const items = [
        {
          executer: { id: 1, label: 'Контрольный ресурс ERP-463' },
          operations: [
            {
              typeOperationId: 1,
              operationName: 'Контрольная операция',
              isDebt: true
            }
          ],
          days: [
            { startWorkloadMinutes: 210, deltaTime: -90, normHours: 30 },
            { startWorkloadMinutes: 0, deltaTime: 120, normHours: 60 },
            { startWorkloadMinutes: 95, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 0, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 60, deltaTime: -30, normHours: 0 },
            { startWorkloadMinutes: 480, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 481, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 479, deltaTime: 0, normHours: 0 }
          ].map((day, index) => ({
            ...day,
            workDate: `2099-01-0${index + 1}`,
            datesToCheck: []
          }))
        }
      ];

      /** Переключает существующий компонент между режимами. @returns {Promise<void>} */
      window.setWorkloadMode = async mode => {
        type.value = mode;
        await nextTick();
      };
      createApp({
        render: () => h(Table, { items, type: type.value, isLoading: false })
      })
        .use(createPinia())
        .use(router)
        .use(i18n)
        .use(yui)
        .directive('permissionDisabled', permissionDisabled)
        .mount('#check');
    });

    const expectedHours = ['3,5', '0', '1,58', '0', '1', '8', '8,02', '7,98'];

    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => {
        document.documentElement.className = `theme-${theme}`;
      }, theme);
      for (const mode of ['metall', 'ass']) {
        await page.evaluate(mode => window.setWorkloadMode(mode), mode);
        const cells = page.locator('[data-testid*="TableRowExecuter-"]');
        assert.deepEqual(
          (await cells.locator('.workload-table__hours').allTextContents()).map(
            text => text.trim()
          ),
          expectedHours
        );
        assert.equal(await cells.locator('.workload-table__hours').count(), 8);
        assert.equal(await cells.locator('.workload-table__timing').count(), 8);
        assert.equal(await cells.locator('.workload-table__delta').count(), 3);
        assert.deepEqual(
          (
            await cells.locator('.workload-table__timing').allTextContents()
          ).map(text => text.replace(/\s+/g, ' ').trim()),
          ['0.50 / -1.50', '1.00 / 2.00', '-', '-', '0 / -0.50', '-', '-', '-']
        );
        const appearance = await cells.evaluateAll(elements =>
          elements.map(element => {
            const timing = element.querySelector('.workload-table__timing');
            const badge = element.querySelector('.workload-table__hours');
            const style = getComputedStyle(badge);
            return {
              background: style.backgroundColor,
              color: style.color,
              padding: style.padding,
              radius: style.borderRadius,
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
              gap:
                badge.getBoundingClientRect().left -
                timing.getBoundingClientRect().right
            };
          })
        );

        for (const [index, badge] of appearance.entries()) {
          assert.equal(
            badge.background,
            theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(33, 37, 49)'
          );
          assert.equal(
            badge.color,
            index === 5
              ? theme === 'light'
                ? 'rgb(15, 190, 63)'
                : 'rgb(87, 210, 120)'
              : 'rgb(255, 104, 104)'
          );
          assert.equal(badge.padding, '5px');
          assert.equal(badge.radius, '5px');
          assert.equal(badge.fontSize, '12px');
          assert.equal(badge.fontWeight, '700');
          assert.ok(
            Math.abs(badge.gap - 10) < 0.1,
            `Expected 10px gap, received ${badge.gap}`
          );
        }
        assert.equal(
          await cells
            .first()
            .evaluate(element => getComputedStyle(element).whiteSpace),
          'nowrap'
        );
        assert.match(
          await cells.nth(0).getAttribute('class'),
          /workload-table__td_red/
        );
        assert.match(
          await cells.nth(1).getAttribute('class'),
          /workload-table__td_green/
        );
        assert.ok(
          await page
            .getByText(mode === 'metall' ? 'Оборудование' : 'Исполнитель', {
              exact: true
            })
            .isVisible()
        );
      }

      if (process.env.ERP_TEST_SCREENSHOT)
        await page.screenshot({
          path: process.env.ERP_TEST_SCREENSHOT.replace(
            /\.png$/,
            `-${theme}.png`
          ),
          fullPage: true
        });
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log(
      'ERP-463: 32 cells in both modes and themes preserve original values; workload badges match exact colors, 5px padding/radius, 12px/700 text and 10px gap; only 480 minutes is green; no API requests or page errors.'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
