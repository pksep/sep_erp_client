const { chromium } = require('playwright');
const assert = require('node:assert/strict');

/** Проверяет загрузку, задолженность и переход по дню без входа в ERP. @returns {Promise<void>} */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  let page;
  try {
    page = await browser.newPage({
      timezoneId: process.env.ERP_TEST_TIMEZONE || 'Europe/Warsaw',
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
      const { createApp, h, ref, reactive, nextTick } = await import(
        dep('vue')
      );
      const { createPinia } = await import(dep('pinia'));
      const { createRouter, createMemoryHistory } = await import(
        dep('vue-router')
      );
      const { default: yui } = await import(dep('@pksep_yui'));
      const { default: Table } = await import(tablePath);
      const { default: DetailTable } = await import(detailTablePath);
      const { getWorkloadExecuters } = await import(detailMapperPath);
      const { default: productionTaskRoute } = await import(
        '/src/router/routes/production/production-task/production-task.ts'
      );
      const { getOptionalTimeForRequest } = await import(
        '/src/utils/date/default-date.ts'
      );
      const { usePermissionsStore } = await import(
        '/src/stores/permissions.ts'
      );
      const { default: i18n } = await import('/src/langs/config.js');
      const { default: permissionDisabled } = await import(
        '/src/utils/directives/v-permission-disabled.ts'
      );
      await import('/node_modules/@pksep/yui/dist/style.css');
      await import('/src/assets/style/style.css');
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ ...productionTaskRoute, path: '/production-task' }]
      });
      const pinia = createPinia();
      const permissions = usePermissionsStore(pinia);
      const openedTasks = [];

      /** Перехватывает переход без загрузки реального ERP. @returns {null} */
      window.open = (url, target) => {
        openedTasks.push({ url, target });

        return null;
      };

      /** Меняет доступ к сотрудникам для проверки старого ограничения. @returns {Promise<void>} */
      window.setWorkloadPermission = async granted => {
        permissions._available = true;
        permissions._permissionKeys = granted
          ? ['settings.employees:view']
          : [];
        await nextTick();
      };

      /** Включает право изменения нормы дня для проверки редактора. @returns {Promise<void>} */
      window.enableHoursEditing = async () => {
        permissions._permissionKeys.push('production.tasks:update');
        await nextTick();
      };

      /** Читает маршрут и диапазон через существующие props и утилиту API. @returns {object|null} */
      window.takeOpenedTask = () => {
        const opened = openedTasks.shift();
        if (!opened) return null;
        const route = router.resolve(opened.url);
        const props = route.matched.at(-1).props.default(route);
        const startDate = props.readyStartDate ?? props.automaticStartDate;
        const endDate = props.readyEndDate ?? props.automaticEndDate;
        const range = startDate
          ? getOptionalTimeForRequest({
              start: new Date(startDate),
              end: new Date(endDate)
            })
          : undefined;

        return {
          target: opened.target,
          name: route.name,
          params: route.params,
          query: route.query,
          range: range
            ? { start: range.start.toISOString(), end: range.end.toISOString() }
            : null,
          localDay: startDate
            ? new Date(startDate).toLocaleDateString('sv-SE')
            : null
        };
      };
      await window.setWorkloadPermission(true);
      const type = ref('metall');
      const items = reactive([
        {
          executer: { id: 1, label: 'Контрольный ресурс ERP-463' },
          operations: [
            {
              typeOperationId: 1,
              operationName: 'Контрольная операция',
              isDebt: true
            },
            {
              typeOperationId: 2,
              operationName: 'Операция без задолженности',
              isDebt: false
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
            { startWorkloadMinutes: 720, deltaTime: 0, normHours: 0 },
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
      ]);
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
      const detailItems = reactive(getWorkloadExecuters(workloadResponse));

      /** Проверяет обновление фона при изменении задолженности. @returns {Promise<void>} */
      window.setWorkloadDebt = async debt => {
        detailItems[0].isDebt = debt;
        await nextTick();
      };

      /** Переключает существующий компонент между режимами. @returns {Promise<void>} */
      window.setWorkloadMode = async mode => {
        type.value = mode;
        await nextTick();
      };
      createApp({
        render: () => h(Table, { items, type: type.value, isLoading: false })
      })
        .use(pinia)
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
        .use(pinia)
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
      '12:00 ч',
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
          await cells.locator('.workload-hours-badge_overloaded').count(),
          4
        );
        assert.equal(
          await cells
            .nth(8)
            .locator('.workload-hours-badge')
            .getAttribute('title'),
          'Назначено: 12:00 ч. Норма: 8:00 ч. Открыть задания'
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
            full: resolveColor('--status-success'),
            overloaded: resolveColor('--status-errorDark'),
            debt: resolveColor('--table-surface-banActive'),
            noDebt: resolveColor('--table-surface-green')
          };
        });

        for (const [index, badge] of appearance.entries()) {
          assert.equal(
            badge.background,
            theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(33, 37, 49)'
          );
          assert.equal(
            badge.color,
            index === 5
              ? semanticColors.full
              : [6, 8, 11, 12].includes(index)
                ? semanticColors.overloaded
                : semanticColors.neutral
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
          await detailCells.locator('.workload-hours-badge_overloaded').count(),
          4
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

        // Проверяем фактический фон вложенных ячеек, включая hover и темы.
        const debts = page.locator(
          '#check .workload-table__cells .workload-table__cell_debt'
        );
        await debts.last().hover();
        await page.waitForTimeout(250);
        assert.deepEqual(
          await debts.evaluateAll(elements =>
            elements.map(element => getComputedStyle(element).backgroundColor)
          ),
          [semanticColors.debt, semanticColors.noDebt]
        );
        const detailDebt = page.locator(
          '#detail-check .workload-executer-table__td:nth-child(3)'
        );
        for (const debt of [false, true]) {
          await page.evaluate(debt => window.setWorkloadDebt(debt), debt);
          await page.waitForTimeout(250);
          assert.equal(
            await detailDebt.evaluate(
              element => getComputedStyle(element).backgroundColor
            ),
            debt ? semanticColors.debt : semanticColors.noDebt
          );
          assert.equal(
            (await detailDebt.textContent()).trim(),
            debt ? 'Есть' : 'Нет'
          );
        }

        // Оба компонента открывают текущий ресурс с фильтром ровно на один день.
        for (const [dayCell, selectedDay, isStartWorkload] of [
          [cells.first(), '2099-01-01'],
          [detailCells.first(), '2099-01-01'],
          [cells.nth(1), '2099-01-02'],
          [detailCells.nth(1), '2099-01-02']
        ].flatMap(([cell, day]) => [
          [cell.locator('[class$="__timing"]'), day, false],
          [cell.locator('.workload-hours-badge'), day, true]
        ])) {
          await dayCell.click();
          const opened = await page.evaluate(() => window.takeOpenedTask());
          assert.equal(opened.target, '_blank');
          assert.equal(
            opened.name,
            mode === 'metall' ? 'task-by-equipment' : 'task-by-user'
          );
          assert.deepEqual(opened.params, {
            taskId: 'null',
            [mode === 'metall' ? 'equipmentId' : 'userId']: '1'
          });
          const date = `${selectedDay}T00:00:00`;
          assert.deepEqual(
            opened.query,
            isStartWorkload
              ? {
                  automaticStartDate: date,
                  automaticEndDate: date,
                  operationsStartDate: date,
                  operationsEndDate: date,
                  ...(mode === 'metall'
                    ? { cbedStartDate: date, cbedEndDate: date }
                    : {})
                }
              : { readyStartDate: date, readyEndDate: date }
          );
          assert.equal(opened.localDay, selectedDay);
          // Ожидаем полный локальный день, как при выборе в календаре.
          const expectedRange = await page.evaluate(day => {
            const [year, month, date] = day.split('-').map(Number);

            return {
              start: new Date(year, month - 1, date).toISOString(),
              end: new Date(
                year,
                month - 1,
                date,
                23,
                59,
                59,
                999
              ).toISOString()
            };
          }, selectedDay);
          assert.deepEqual(opened.range, expectedRange);
        }

        // Переход по имени сохраняет отсутствие ограничения по дате.
        for (const resourceCell of [
          page.locator('#check [data-testid$="-OperationName"]'),
          page.locator(
            '#detail-check .workload-executer-table__td:nth-child(2)'
          )
        ]) {
          await resourceCell.click();
          const opened = await page.evaluate(() => window.takeOpenedTask());
          assert.deepEqual(opened.query, {});
          assert.equal(opened.range, null);
        }

        if (mode === 'ass') {
          // Новый переход не обходит существующий запрет просмотра сотрудников.
          await page.evaluate(() => window.setWorkloadPermission(false));
          for (const dayCell of [cells.first(), detailCells.first()]) {
            assert.equal(await dayCell.getAttribute('aria-disabled'), 'true');
            for (const target of [
              dayCell.locator('[class$="__timing"]'),
              dayCell.locator('.workload-hours-badge')
            ]) {
              await target.dispatchEvent('click');
              assert.equal(
                await page.evaluate(() => window.takeOpenedTask()),
                null
              );
            }
          }
          await page.evaluate(() => window.setWorkloadPermission(true));
        }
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
    const savedWorkdays = [];
    await page.route('**/production-task/resource-workday', async route => {
      const dto = route.request().postDataJSON();
      savedWorkdays.push(dto);
      await route.fulfill({ json: dto });
    });
    await page.evaluate(() => window.enableHoursEditing());
    for (const selector of [
      '#check .workload-hours-badge',
      '#detail-check .workload-hours-badge'
    ]) {
      const badge = page.locator(selector).first();
      await badge.hover();
      await badge.click();
      const form = page.locator('.workload-hours-badge__form');
      await form.locator('input').fill('16');
      await form.getByText('Сохранить', { exact: true }).click();
      await form.waitFor({ state: 'detached' });
      assert.match(await badge.getAttribute('title'), /Норма: 16:00 ч/);
    }
    assert.equal(savedWorkdays.length, 2);
    assert.ok(
      savedWorkdays.every(day => day.minutes === 960 && day.resourceId === 1)
    );
    await page.locator('#check .workload-hours-badge').first().click();
    if (process.env.ERP_TEST_SCREENSHOT)
      await page.screenshot({
        path: process.env.ERP_TEST_SCREENSHOT.replace(/\.png$/, '-editor.png'),
        fullPage: true
      });
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    console.log(
      'Workload: both modes and themes preserve timing and badges; debt backgrounds follow each flag; day links and employee permissions are preserved; both tables save 16 hours through the mocked API; no unexpected API requests or page errors.'
    );
  } catch (error) {
    if (page && process.env.ERP_TEST_SCREENSHOT)
      await page.screenshot({
        path: process.env.ERP_TEST_SCREENSHOT.replace(/\.png$/, '-failure.png'),
        fullPage: true
      });
    throw error;
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
