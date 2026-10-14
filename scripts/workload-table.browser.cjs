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
        body: '<html><body><div id="app"><div id="check"></div><div id="detail-check"></div></div></body></html>'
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
      const detailTablePath =
        '/src/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
      const detailMapperPath =
        '/src/components/ProductionTask/Workload/extension/use-workload-executer-table.ts';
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
      const { default: DetailTable } = await import(detailTablePath);
      const { getWorkloadExecuters } = await import(detailMapperPath);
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
            {
              startWorkloadMinutes: 210,
              deltaTime: -6140,
              normHours: 1650
            },
            { startWorkloadMinutes: 0, deltaTime: 120, normHours: 60 },
            { startWorkloadMinutes: 95, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 0, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 60, deltaTime: -30, normHours: 0 },
            { startWorkloadMinutes: 480, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 481, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 479, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 239, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 10, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 59.6, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 1530, deltaTime: 0, normHours: 0 },
            { startWorkloadMinutes: 510, deltaTime: 0, normHours: 0 }
          ].map((day, index) => ({
            ...day,
            workDate: `2099-01-${String(index + 1).padStart(2, '0')}`,
            datesToCheck: []
          }))
        }
      ];
      const workloadResponse = [
        {
          responsibleInfo: {
            id: 1,
            login: 'Контрольный ресурс ERP-463'
          },
          deltaByDate: items[0].days.map(day => ({
            workDate: day.workDate,
            delta: day.deltaTime
          })),
          operationWorkload: [
            {
              operationName: 'Контрольная операция',
              typeOperationId: 1,
              debt: true,
              positionsByDate: items[0].days.map(day => ({
                workDate: day.workDate,
                positions: {
                  startWorkloadMinutes: day.startWorkloadMinutes,
                  deltaTime: day.deltaTime,
                  normHours: day.normHours,
                  datesToCheck: []
                }
              }))
            },
            {
              operationName: 'Дополнительная операция',
              typeOperationId: 2,
              debt: false,
              positionsByDate: items[0].days.map((day, index) => ({
                workDate: day.workDate,
                positions: {
                  startWorkloadMinutes: index === 0 ? 5 : 0,
                  deltaTime: 0,
                  normHours: 0,
                  datesToCheck: []
                }
              }))
            }
          ]
        }
      ];
      const detailItems = getWorkloadExecuters(workloadResponse);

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
      createApp({
        render: () =>
          h(DetailTable, {
            dataTestid: 'DetailWorkload',
            executers: detailItems,
            showStartWorkload: true,
            type: type.value
          })
      })
        .use(createPinia())
        .use(router)
        .use(i18n)
        .use(yui)
        .directive('permissionDisabled', permissionDisabled)
        .mount('#detail-check');
    });

    const expectedHours = [
      '3:30 ч',
      '0:00 ч',
      '1:35 ч',
      '0:00 ч',
      '1:00 ч',
      '8:00 ч',
      '8:01 ч',
      '7:59 ч',
      '3:59 ч',
      '0:10 ч',
      '1:00 ч',
      '25:30 ч',
      '8:30 ч'
    ];

    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => {
        document.documentElement.className = `theme-${theme}`;
      }, theme);
      for (const mode of ['metall', 'ass']) {
        await page.evaluate(mode => window.setWorkloadMode(mode), mode);
        const cells = page.locator('#check [data-testid*="TableRowExecuter-"]');
        assert.deepEqual(
          (await cells.locator('.workload-hours-badge').allTextContents()).map(
            text => text.trim()
          ),
          expectedHours
        );
        assert.equal(await cells.locator('.workload-hours-badge').count(), 13);
        assert.equal(
          await cells.locator('.workload-hours-badge_full').count(),
          1
        );
        assert.equal(
          await cells.locator('.workload-table__timing').count(),
          13
        );
        assert.equal(await cells.locator('.workload-table__delta').count(), 3);
        assert.deepEqual(
          (
            await cells.locator('.workload-table__timing').allTextContents()
          ).map(text => text.replace(/\s+/g, ' ').trim()),
          [
            '27.50 / -102.33',
            '1.00 / 2.00',
            '-',
            '-',
            '0 / -0.50',
            '-',
            '-',
            '-',
            '-',
            '-',
            '-',
            '-',
            '-'
          ]
        );
        const appearance = await cells.evaluateAll(elements =>
          elements.map(element => {
            const timing = element.querySelector('.workload-table__timing');
            const badge = element.querySelector('.workload-hours-badge');
            const style = getComputedStyle(badge);
            return {
              background: style.backgroundColor,
              color: style.color,
              padding: style.padding,
              radius: style.borderRadius,
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
              leftInset:
                timing.getBoundingClientRect().left -
                element.getBoundingClientRect().left,
              rightInset:
                element.getBoundingClientRect().right -
                badge.getBoundingClientRect().right,
              gap:
                badge.getBoundingClientRect().left -
                timing.getBoundingClientRect().right
            };
          })
        );
        const semanticColors = await page.evaluate(() => {
          /** Возвращает вычисленный цвет семантической CSS-переменной. @param {string} variable @returns {string} */
          const resolveColor = variable => {
            const probe = document.createElement('span');
            probe.style.color = `var(${variable})`;
            document.body.append(probe);
            const color = getComputedStyle(probe).color;
            probe.remove();

            return color;
          };

          return {
            neutral: resolveColor('--text-primary'),
            full: resolveColor('--status-success')
          };
        });

        for (const [index, badge] of appearance.entries()) {
          assert.equal(
            badge.background,
            theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(33, 37, 49)'
          );
          assert.equal(
            badge.color,
            index === 5 ? semanticColors.full : semanticColors.neutral
          );
          assert.equal(badge.padding, '5px');
          assert.equal(badge.radius, '5px');
          assert.equal(badge.fontSize, '12px');
          assert.equal(badge.fontWeight, '700');
          assert.ok(
            badge.leftInset >= 0,
            `Old values overflow their cell by ${-badge.leftInset}px`
          );
          assert.ok(
            badge.rightInset >= 0,
            `Workload badge overflows its cell by ${-badge.rightInset}px`
          );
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
            .locator('#check')
            .getByText(mode === 'metall' ? 'Оборудование' : 'Исполнитель', {
              exact: true
            })
            .isVisible()
        );
        const detailCells = page.locator(
          '#detail-check [data-testid$="-Date"]'
        );
        assert.deepEqual(
          (
            await detailCells.locator('.workload-hours-badge').allTextContents()
          ).map(text => text.trim()),
          ['3:35 ч', ...expectedHours.slice(1)]
        );
        assert.equal(
          await detailCells.locator('.workload-hours-badge_full').count(),
          1
        );
        assert.equal(
          await detailCells
            .nth(5)
            .locator('.workload-hours-badge_full')
            .count(),
          1
        );
        assert.equal(
          await detailCells
            .nth(12)
            .locator('.workload-hours-badge_full')
            .count(),
          0
        );
        assert.equal(
          await detailCells.locator('.workload-executer-table__timing').count(),
          13
        );
        const detailAppearance = await detailCells.evaluateAll(elements =>
          elements.map(element => {
            const timing = element.querySelector(
              '.workload-executer-table__timing'
            );
            const badge = element.querySelector('.workload-hours-badge');
            const wrapper = element.querySelector(
              '.workload-executer-table__day-values'
            );
            const timingRect = timing.getBoundingClientRect();
            const badgeRect = badge.getBoundingClientRect();
            const wrapperStyle = getComputedStyle(wrapper);
            const wrapped = badgeRect.top >= timingRect.bottom;

            return {
              leftInset:
                wrapper.getBoundingClientRect().left -
                element.getBoundingClientRect().left,
              rightInset:
                element.getBoundingClientRect().right -
                wrapper.getBoundingClientRect().right,
              gap: wrapped
                ? badgeRect.top - timingRect.bottom
                : badgeRect.left - timingRect.right,
              expectedGap: Number.parseFloat(
                wrapped ? wrapperStyle.rowGap : wrapperStyle.columnGap
              )
            };
          })
        );

        for (const cell of detailAppearance) {
          assert.ok(
            cell.leftInset >= 0,
            `Detailed timing overflows its cell by ${-cell.leftInset}px`
          );
          assert.ok(
            cell.rightInset >= 0,
            `Detailed workload overflows its cell by ${-cell.rightInset}px`
          );
          assert.ok(
            Math.abs(cell.gap - cell.expectedGap) < 0.1,
            `Expected ${cell.expectedGap}px detailed gap, received ${cell.gap}`
          );
        }
        assert.ok(
          await page
            .locator('#detail-check')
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
      'ERP-463: 104 cells checked in summary and detailed tables, both modes and themes; only 480 minutes is green; 479, 481 and 510 minutes are neutral; durations, daily aggregation, timing and styles are preserved; no API requests or page errors.'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
