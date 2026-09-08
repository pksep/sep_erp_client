const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');

/** Проверяет настройки на реальных Vue/YUI-компонентах с изолированным API. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 1600 }
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/table-column-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check"></div></body></html>'
      })
    );
    // Ни один диагностический запрос не должен попасть в ERP.
    await page.route('**/api/**', route =>
      route.request().resourceType() === 'script'
        ? route.continue()
        : route.abort()
    );
    await page.goto(
      `${process.env.TEST_BASE_URL || 'http://localhost:8080'}/table-column-check`
    );
    await page.evaluate(async () => {
      const source = await (await fetch('/src/main.ts')).text();
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, ref, nextTick } = await import(dep('vue'));
      const { createPinia, setActivePinia } = await import(dep('pinia'));
      const { default: yui } = await import(dep('@pksep_yui'));
      await import('/node_modules/@pksep/yui/dist/style.css');
      const { default: i18n } = await import('/src/langs/config.js');
      const { default: TableSettings } = await import(
        '/src/UI/Table/TableSettings.vue'
      );
      const { default: useTablesStore } = await import('/src/stores/tables.ts');
      const { useAuthStore } = await import('/src/stores/auth.ts');
      const { default: api } = await import('/src/utils/api/server-api.ts');
      const storeSource = await (await fetch('/src/stores/tables.ts')).text();
      const z = await import(
        storeSource.match(/"([^" ]*\/@pksep_zod-shared\.js\?v=[a-f0-9]+)"/)[1]
      );
      const lib = z.default || z;
      const refs = {
        online_board: lib.onlineBoardTableConfig,
        online_board_production: lib.onlineBoardProductionTableConfig,
        metalworking_deficit_by_assemble: lib.metalDeficitByAssembleTableConfig,
        metalworking: lib.metalloworkingTableConfig
      };
      let saved;
      let activeKey;
      let app;
      const pinia = createPinia();
      setActivePinia(pinia);
      const auth = useAuthStore();
      auth._auth = { id: 999999 };
      const store = useTablesStore();
      Object.getPrototypeOf(api).get = async () => structuredClone(saved);
      Object.getPrototypeOf(api).post = async (_url, body) => {
        saved[body.configKey] = lib.createCorrectColumnConfig(
          body.newConfigObject,
          refs[body.configKey]
        );
        return true;
      };
      const field = lib.tablesEnumConfig.calculatedStartTimeDelay;
      window.mountSettings = async (key, mode = 'missing', allow = true) => {
        if (app) app.unmount();
        activeKey = key;
        saved = Object.fromEntries(
          Object.entries(refs).map(([name, fields]) => [
            name,
            fields
              .filter(item => item !== field)
              .map((columnName, position) => ({
                columnName,
                position,
                isShow: columnName !== 'image'
              }))
          ])
        );
        if (mode === 'hidden-tail')
          saved[key].push({
            columnName: field,
            position: saved[key].length,
            isShow: false
          });
        store.clearConfigTables();
        await store.getConfigTables();
        const selected = ref(
          new Set(
            store.configTables[key].filter(c => c.isShow).map(c => c.columnName)
          )
        );
        const columns = store.configTables[key].map(c => ({
          field: c.columnName,
          label: c.columnName,
          position: c.position,
          disabled: [
            'totalTimePerItem',
            'totalTime',
            'totalRemainingTime'
          ].includes(c.columnName),
          rowspan: c.columnName === 'totalTimePerItem' ? 3 : undefined
        }));
        app = createApp({
          render: () =>
            h('div', [
              h(
                'div',
                { 'data-testid': 'visible' },
                (store.configTables?.[key] ?? [])
                  .filter(c => c.isShow)
                  .map(c => c.columnName)
                  .join('|')
              ),
              h(TableSettings, {
                columns,
                dataTestid: 'Check',
                checkColumns: selected.value,
                allowMoveAcrossDisabled: allow,
                onUnmountSelect: value => {
                  selected.value = value;
                },
                onUnmountSave: async value => {
                  await store.setConfigTable(
                    key,
                    value.map(c => ({
                      columnName: c.field,
                      isShow: selected.value.has(c.field),
                      position: c.position
                    }))
                  );
                }
              })
            ])
        });
        app.use(pinia).use(yui).use(i18n);
        app.mount('#check');
        await nextTick();
      };
      window.readConfig = () => structuredClone(saved[activeKey]);
      window.reloadConfig = async () => {
        store.clearConfigTables();
        await store.getConfigTables();
        await nextTick();
      };
    });
    for (const key of [
      'online_board',
      'online_board_production',
      'metalworking_deficit_by_assemble',
      'metalworking'
    ]) {
      await page.evaluate(key => window.mountSettings(key), key);
      assert.match(
        await page.getByTestId('visible').innerText(),
        /calculatedStartTimeDelay/
      );
      await page.evaluate(key => window.mountSettings(key, 'hidden-tail'), key);
      const label = page.getByText('calculatedStartTimeDelay', { exact: true });
      await label.click();
      await page.getByTestId('Check-Buttons-Print').click();
      await page.waitForFunction(() =>
        document
          .querySelector('[data-testid="visible"]')
          .textContent.includes('calculatedStartTimeDelay')
      );
      await page.evaluate(() => window.reloadConfig());
      assert.match(
        await page.getByTestId('visible').innerText(),
        /calculatedStartTimeDelay/
      );
      const config = await page.evaluate(() => window.readConfig());
      assert.equal(config.find(c => c.columnName === 'image').isShow, false);
      console.log(
        `${key}: default, enable, save, reload, preserved hidden column OK`
      );
    }
    for (const allow of [false, true]) {
      // Проверяем исходное ограничение и разрешённый на табло перенос.
      await page.evaluate(
        allow => window.mountSettings('online_board', 'hidden-tail', allow),
        allow
      );
      const row = page.locator('tr').filter({
        has: page.getByText('calculatedStartTimeDelay', { exact: true })
      });
      const handle = row.locator('.drag-handle_active');
      const target = page
        .locator('tr')
        .filter({ has: page.getByText('productionDelay', { exact: true }) });
      await handle.scrollIntoViewIfNeeded();
      const from = await handle.boundingBox();
      const to = await target.boundingBox();
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2, from.y - 10, { steps: 5 });
      await page.waitForTimeout(200);
      await page.mouse.move(to.x + 50, to.y + 5, { steps: 30 });
      await page.waitForTimeout(200);
      await page.mouse.up();
      await page.getByTestId('Check-Buttons-Print').click();
      await page.waitForFunction(allow => {
        const cols = window.readConfig().map(c => c.columnName);
        return (
          cols.indexOf('calculatedStartTimeDelay') <
            cols.indexOf('totalTimePerItem') ===
          allow
        );
      }, allow);
      await page.evaluate(() => window.reloadConfig());
      const fields = (await page.evaluate(() => window.readConfig())).map(
        c => c.columnName
      );
      const group = fields.indexOf('totalTimePerItem');
      assert.deepEqual(fields.slice(group, group + 3), [
        'totalTimePerItem',
        'totalTime',
        'totalRemainingTime'
      ]);
    }
    assert.deepEqual(errors, []);
    console.log('Drag across disabled group, save and reload: OK');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
