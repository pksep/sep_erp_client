const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

/** Реальные HeaderNav/ModalRight/карточки; API изолирован от данных и бакета пользователя. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    acceptDownloads: true
  });
  const errors = [];
  let slowDownload = false;
  let apiError = false;
  const removed = [];
  const seen = new Set();
  let rows = Array.from({ length: 16 }, (_, index) => ({
    id: String(50 - index),
    reportType: 'warehouse.shipment-list',
    status: index === 0 ? 'processing' : 'completed',
    createdAt: new Date(
      index < 8 ? '2026-09-12T08:00:00+03:00' : '2026-09-11T08:00:00+03:00'
    ).getTime(),
    finishedAt: Date.now(),
    expiresAt: Date.now() + 5 * 86400000,
    fileName: index === 0 ? undefined : `Задачи на отгрузку ${index}.xlsx`,
    sizeBytes: index === 0 ? undefined : 1536,
    rowCount: 12
  }));
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/erp398-downloads-check', route =>
    route.fulfill({
      contentType: 'text/html',
      body: '<html lang="ru"><head><style>body{margin:0}</style></head><body><div id="app"></div></body></html>'
    })
  );
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (
      !url.pathname.startsWith('/dev-erp-api/') &&
      !url.pathname.startsWith('/api/')
    )
      return route.fallback();
    const tail = url.pathname.split('/excel-exports')[1];
    if (tail === '' && route.request().method() === 'GET') {
      if (apiError)
        return route.fulfill({
          status: 503,
          json: { message: 'История временно недоступна' }
        });
      return route.fulfill({
        json: {
          rows,
          nextCursor: null,
          unreadCount: rows.filter(
            item => item.status === 'completed' && !seen.has(item.id)
          ).length,
          activeCount: rows.filter(item =>
            ['queued', 'processing', 'cancelling'].includes(item.status)
          ).length
        }
      });
    }
    if (tail === '/seen') {
      route
        .request()
        .postDataJSON()
        .ids.forEach(id => seen.add(id));
      return route.fulfill({
        json: {
          unreadCount: rows.filter(
            item => item.status === 'completed' && !seen.has(item.id)
          ).length
        }
      });
    }
    if (/^\/\d+\/cancel$/.test(tail)) {
      rows = rows.map(item =>
        item.id === tail.split('/')[1] ? { ...item, status: 'cancelled' } : item
      );
      return route.fulfill({ status: 204 });
    }
    if (/^\/\d+$/.test(tail) && route.request().method() === 'DELETE') {
      removed.push(tail.slice(1));
      rows = rows.filter(item => item.id !== tail.slice(1));
      return route.fulfill({ status: 204 });
    }
    if (tail?.startsWith('/download/')) {
      if (slowDownload) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      return route
        .fulfill({
          contentType:
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          headers: {
            'content-disposition':
              "attachment; filename*=UTF-8''" +
              encodeURIComponent('Задачи.xlsx')
          },
          body: 'test excel bytes'
        })
        .catch(() => {});
    }
    return route.fulfill({ json: [] });
  });

  /** Монтирует шапку с тестовым пользователем, без его реального токена. */
  const mount = async () => {
    await page.goto('http://127.0.0.1:8180/erp398-downloads-check');
    await page.evaluate(async () => {
      localStorage.removeItem('auth');
      const source = await (await fetch('/src/main.ts')).text();
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const { default: yui } = await import(dep('@pksep_yui'));
      const { default: i18n } = await import('/src/langs/config.js');
      const routerSource = await (await fetch('/src/router/index.ts')).text();
      const { createRouter, createMemoryHistory } = await import(
        routerSource.match(/"([^" ]*\/vue-router\.js\?v=[a-f0-9]+)"/)[1]
      );
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: '/:pathMatch(.*)*', component: { render: () => null } }
        ]
      });
      await router.push('/');
      const { default: Header } = await import('/src/UI/HeaderNav.vue');
      const { useAuthStore } = await import('/src/stores/auth.ts');
      const { useExcelDownloadsStore } = await import(
        '/src/stores/excel-downloads.ts'
      );
      const pinia = createPinia();
      const app = createApp({ render: () => h(Header) });
      app.use(pinia).use(i18n).use(yui).use(router);
      useAuthStore(pinia)._auth = {
        id: 7,
        login: 'Тест загрузок',
        role: { name: 'Тест' }
      };
      window.downloads = useExcelDownloadsStore(pinia);
      window.componentErrors = [];
      app.config.errorHandler = error =>
        window.componentErrors.push(error.message);
      app.config.globalProperties.$tt = (...args) => i18n.global.t(...args);
      app.mount('#app');
      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = '/node_modules/@pksep/yui/dist/style.css';
      document.head.append(stylesheet);
      await import('/node_modules/@fontsource-variable/inter/index.css');
      await import('/src/assets/style/style.css');
      await import('/src/App.vue?vue&type=style&index=1&lang.css');
      await document.fonts.ready;
    });
  };

  try {
    await mount();
    const button = page.getByTestId('Header-UserMenu-Downloads');
    await page.waitForFunction(() => window.downloads.entries.length === 16);
    const badge = await button
      .locator('.header__downloads-badge')
      .boundingBox();
    assert.equal(badge.width, 18);
    assert.equal(badge.height, 18);
    const spinner = await button.locator('.download-spinner').boundingBox();
    assert.equal(spinner.width, 24);
    assert.equal(spinner.height, 24);
    await button.click();
    await page.getByTestId('Downloads-File-49').waitFor({ state: 'visible' });
    await page.waitForFunction(() => window.downloads.unreadCount === 0);
    // Измеряем конечное положение, а не промежуточный translateX анимации ModalRight.
    await page.waitForTimeout(500);
    assert.deepEqual(
      await page.locator('.downloads-panel__date').allTextContents(),
      ['12 сентября', '11 сентября']
    );
    const geometry = await page.locator('.downloads-panel').evaluate(panel => {
      const main = panel.querySelector('.modal-right__main');
      const date = getComputedStyle(
        panel.querySelector('.downloads-panel__date')
      );
      const card = getComputedStyle(panel.querySelector('.download-file'));
      const rect = panel.getBoundingClientRect();
      return {
        right: rect.right,
        width: rect.width,
        scroll: main.scrollHeight > main.clientHeight,
        date: {
          size: date.fontSize,
          weight: date.fontWeight,
          color: date.color,
          align: date.textAlign
        },
        padding: [card.paddingTop, card.paddingBottom]
      };
    });
    assert(Math.abs(geometry.right - 1366) < 2);
    assert(Math.abs(geometry.width - 587) < 2);
    assert(geometry.scroll);
    assert.deepEqual(geometry.date, {
      size: '14px',
      weight: '700',
      color: 'rgb(117, 125, 138)',
      align: 'center'
    });
    assert.deepEqual(geometry.padding, ['10px', '10px']);
    await page.screenshot({
      path: path.resolve(
        process.env.EXCEL_DOWNLOADS_SCREENSHOT ||
          '../../.isolated-runtime/excel-downloads-panel.png'
      ),
      fullPage: true
    });

    await page
      .getByTestId('Downloads-File-50')
      .getByTitle('Отменить загрузку')
      .click();
    await page.waitForFunction(
      () => window.downloads.entries[0].status === 'cancelled'
    );
    assert.equal(await button.locator('.download-spinner').count(), 0);
    for (let attempt = 0; attempt < 2; attempt++) {
      const saved = page.waitForEvent('download');
      await page
        .getByTestId('Downloads-File-49')
        .locator('.download-file__main')
        .click();
      assert.equal((await saved).suggestedFilename(), 'Задачи.xlsx');
      await page.waitForFunction(() => !window.downloads.isDownloading);
    }
    slowDownload = true;
    await page
      .getByTestId('Downloads-File-49')
      .locator('.download-file__main')
      .click();
    await page
      .getByTestId('Downloads-File-49')
      .getByTitle('Отменить загрузку')
      .click();
    await page.waitForFunction(() => !window.downloads.isDownloading);
    assert(
      rows.find(item => item.id === '49'),
      'Отмена скачивания не удаляет готовый файл'
    );
    slowDownload = false;
    await page
      .getByTestId('Downloads-File-49')
      .getByTitle('Удалить файл из загрузок')
      .click();
    await page.getByTestId('Downloads-File-49').waitFor({ state: 'detached' });
    assert.deepEqual(removed, ['49']);
    await mount();
    await button.click();
    await page.getByTestId('Downloads-File-48').waitFor({ state: 'visible' });
    assert.equal(await page.getByTestId('Downloads-File-49').count(), 0);
    apiError = true;
    await page.evaluate(() => window.downloads.refresh());
    assert(
      await page.locator('.downloads-panel').getByRole('alert').isVisible()
    );
    apiError = false;
    await page
      .locator('.downloads-panel')
      .getByText('Повторить', { exact: true })
      .click();
    await page.getByTestId('Downloads-File-48').waitFor({ state: 'visible' });
    await page.evaluate(() => window.downloads.setUser(null));
    assert.equal(await page.evaluate(() => window.downloads.entries.length), 0);
    assert.deepEqual(await page.evaluate(() => window.componentErrors), []);
    assert.deepEqual(errors, []);
    console.log(
      'PASS downloads header, dimensions, day groups, scroll, repeat download, cancel, delete, reload, error recovery, logout'
    );
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
