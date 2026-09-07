const { chromium } = require('playwright');
const assert = require('node:assert/strict');

/** Проверяет таблицу на реальных компонентах, без авторизации и бизнес-запросов. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/erp398-result-work-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check"></div></body></html>'
      })
    );
    await page.route('**/dev-erp-api/**', route => route.fulfill({ json: [] }));
    await page.goto('http://127.0.0.1:8180/erp398-result-work-check');
    await page.evaluate(async () => {
      const source = await (await fetch('/src/main.ts')).text();
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, ref, nextTick } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const { default: yui } = await import(dep('@pksep_yui'));
      await import('/node_modules/@pksep/yui/dist/style.css');
      await import('/src/assets/style/style.css');
      const { default: i18n } = await import('/src/langs/config.js');
      const { default: Table } = await import(
        '/src/components/ResultWork/ResultWorkTable.vue'
      );
      const items = ref([]);
      window.replaceRows = async count => {
        // Включаем null и отсутствие времени в одной порции; содержимое не меняем в компоненте.
        items.value = Array.from({ length: count }, (_, index) => ({
          id: index + 1,
          date_build: '2026-09-07T08:00:00Z',
          kol: 2,
          execution_time: 5,
          operation_execution_time:
            index % 3 === 0
              ? null
              : index % 3 === 1
                ? undefined
                : {
                    preTime: 1,
                    helperTime: 1,
                    mainTime: 1
                  },
          operation: { full_name: 'Проверка' },
          entity: {
            id: index + 1,
            name: `Строка ${index + 1}`,
            designation: `Т-${index + 1}`
          },
          description: 'Проверка примечания'
        }));
        await nextTick();
      };
      window.rowsAreUnchanged = () =>
        !items.value.some(item => 'popover' in item);
      createApp({
        render: () =>
          h(Table, {
            items: items.value,
            totalTime: 5,
            searchValue: '',
            isLoading: false,
            isPaginating: false,
            isErrorFetch: false
          })
      })
        .use(createPinia())
        .use(i18n)
        .use(yui)
        .mount('#check');
      await window.replaceRows(50);
    });
    await page.getByText('Строка 50', { exact: true }).waitFor();
    assert.ok(await page.getByText('0.00 / 0', { exact: true }).count());
    assert.equal(await page.locator('.result-work-table col').count(), 18);
    const totalCell = page.getByTestId('ResultWork-TbodyRow-allTime').first();
    for (const theme of ['light', 'dark']) {
      await page.evaluate(theme => {
        document.documentElement.className = `theme-${theme}`;
      }, theme);
      for (const width of [1280, 800]) {
        await page.setViewportSize({ width, height: 720 });
        await page.mouse.move(0, 700);
        await page.waitForFunction(() => {
          const cell = document.querySelector('.result-work__td_all-time');
          return (
            getComputedStyle(cell).backgroundColor ===
            getComputedStyle(cell.parentElement).backgroundColor
          );
        });
        for (const locator of [
          totalCell,
          page.locator('.result-work__table-allTime')
        ]) {
          const dimensions = await locator.evaluate(cell => {
            const rect = cell.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(cell);
            const text = range.getBoundingClientRect();
            return {
              width: rect.width,
              background: getComputedStyle(cell).backgroundColor,
              fits: text.left >= rect.left && text.right <= rect.right
            };
          });
          assert.equal(dimensions.background.includes('rgba'), false);
          assert.ok(dimensions.width >= 99);
          assert.ok(dimensions.fits);
        }
        await totalCell.hover();
        assert.equal(
          await totalCell.evaluate(
            cell =>
              getComputedStyle(cell).backgroundColor ===
              getComputedStyle(cell.parentElement).backgroundColor
          ),
          true
        );
      }
    }
    await page.evaluate(() => {
      document.documentElement.className = 'theme-light';
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.mouse.move(0, 700);
    console.log(
      'PASS: 18 columns / opaque pinned total / contained text / hover / light and dark / 1280 and 800px'
    );
    if (process.argv.includes('--layout')) {
      await page.screenshot({
        path: require('node:path').join(
          require('node:os').tmpdir(),
          'erp398-result-work-header.png'
        )
      });
      assert.deepEqual(errors, []);
      return;
    }
    await page.evaluate(() => window.replaceRows(1000));
    await page.getByText('Строка 1000', { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => window.rowsAreUnchanged()), true);
    assert.deepEqual(errors, []);
    console.log(
      'PASS: 50 / 1000 rows render; null time is safe; source rows remain unchanged'
    );
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
