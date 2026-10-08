const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');

/** Реальные HeaderNav/ModalRight/карточки; API изолирован от данных и бакета пользователя. */
async function main() {
  let transferResponse;
  let transferClosed = false;
  // Настоящая порционная HTTP-передача проверяет расчёт по байтам, а не подстановку процента в store.
  const transferServer = http.createServer((request, response) => {
    if (request.method === 'OPTIONS') {
      response.writeHead(204, {
        'Access-Control-Allow-Origin': 'http://127.0.0.1:8180',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type'
      });
      response.end();
      return;
    }
    transferResponse = response;
    response.on('close', () => {
      transferClosed = true;
    });
    response.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Length': '100000',
      'Content-Disposition': 'attachment; filename="progress.xlsx"',
      'Access-Control-Allow-Origin': 'http://127.0.0.1:8180',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Expose-Headers': 'Content-Length, Content-Disposition'
    });
    response.write(Buffer.alloc(15000));
  });
  await new Promise(resolve => transferServer.listen(0, '127.0.0.1', resolve));
  const transferUrl = `http://127.0.0.1:${transferServer.address().port}/download`;
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    acceptDownloads: true
  });
  page.setDefaultTimeout(30000);
  // Разрешение только для origin изолированного теста; защиту браузера глобально не отключаем.
  await page.context().grantPermissions(['local-network-access'], {
    origin: 'http://127.0.0.1:8180'
  });
  const errors = [];
  let slowDownload = false;
  let apiError = false;
  let exportStatus = 'cancelled';
  let historyRequests = 0;
  const removed = [];
  const seen = new Set();
  let rows = Array.from({ length: 16 }, (_, index) => ({
    id: String(50 - index),
    reportType: 'warehouse.shipment-list',
    status: index === 0 ? 'processing' : index === 15 ? 'failed' : 'completed',
    error: index === 15 ? 'Не удалось сформировать Excel-файл.' : undefined,
    createdAt: new Date(
      index < 8 ? '2026-09-12T08:00:00+03:00' : '2026-09-11T08:00:00+03:00'
    ).getTime(),
    finishedAt: Date.now(),
    expiresAt: Date.now() + 5 * 86400000,
    fileName: index === 0 ? undefined : `Задачи на отгрузку ${index}.xlsx`,
    sizeBytes:
      index === 0
        ? undefined
        : index === 1
          ? 100000
          : Math.round(22.8 * 1024 ** 2),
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
    if (tail === '' && route.request().method() === 'POST')
      return route.fulfill({ json: { id: '51', status: 'queued' } });
    if (tail === '/status/51')
      return route.fulfill({
        json: {
          id: '51',
          status: exportStatus,
          error:
            exportStatus === 'cancelled'
              ? 'Экспорт отменён.'
              : 'Не удалось сформировать Excel-файл.'
        }
      });
    if (tail === '' && route.request().method() === 'GET') {
      historyRequests++;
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
        item.id === tail.split('/')[1]
          ? { ...item, status: 'cancelled', error: 'Экспорт отменён.' }
          : item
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
        return route.continue({ url: transferUrl });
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

  const assertSingleScroll = async label => {
    const layout = await page.locator('.downloads-panel').evaluate(panel => {
      const main = panel.querySelector('.modal-right__main');
      const outer = [
        panel,
        panel.querySelector('.modal-yui-kit__modal-content'),
        panel.querySelector('.modal-right__content')
      ].map(element => {
        const style = getComputedStyle(element);
        return {
          name: element.className,
          overflowX: style.overflowX,
          overflowY: style.overflowY,
          excessWidth: element.scrollWidth - element.clientWidth,
          excessHeight: element.scrollHeight - element.clientHeight
        };
      });
      return {
        outer,
        mainOverflowX: getComputedStyle(main).overflowX,
        mainOverflowY: getComputedStyle(main).overflowY
      };
    });
    for (const outer of layout.outer) {
      assert.equal(
        outer.overflowX,
        'hidden',
        `${label}: outer horizontal scroll ${JSON.stringify(outer)}`
      );
      assert.equal(
        outer.overflowY,
        'hidden',
        `${label}: outer vertical scroll ${JSON.stringify(outer)}`
      );
      assert(
        outer.excessWidth <= 1,
        `${label}: outer content fits the width ${JSON.stringify(outer)}`
      );
      assert(
        outer.excessHeight <= 1,
        `${label}: outer content fits the height ${JSON.stringify(outer)}`
      );
    }
    assert.equal(
      layout.mainOverflowX,
      'hidden',
      `${label}: no horizontal list scrollbar`
    );
    assert.equal(
      layout.mainOverflowY,
      'auto',
      `${label}: list remains scrollable`
    );
  };

  try {
    await mount();
    const button = page.getByTestId('Header-UserMenu-Downloads');
    await page.waitForFunction(() => window.downloads.entries.length === 16);
    const activeHistoryRequests = historyRequests;
    await page.waitForTimeout(3500);
    assert(
      historyRequests > activeHistoryRequests,
      'Active export keeps polling its history'
    );
    const badge = await button
      .locator('.header__downloads-badge')
      .boundingBox();
    assert.equal(badge.width, 18);
    assert.equal(badge.height, 18);
    assert.equal(
      await button.evaluate(
        element => element.previousElementSibling.dataset.testid
      ),
      'Header-UserMenu-Notification'
    );
    const spinner = await button.locator('.download-progress').boundingBox();
    assert.equal(spinner.width, 24);
    assert.equal(spinner.height, 24);
    await button.click();
    await page.getByTestId('Downloads-File-49').waitFor({ state: 'visible' });
    const processingName = page
      .getByTestId('Downloads-File-50')
      .locator('.download-file__name');
    assert.equal(
      await processingName.textContent(),
      'Склад: задачи на отгрузку'
    );
    await page.evaluate(async () => {
      const { default: i18n } = await import('/src/langs/config.js');
      i18n.global.locale.value = 'en';
    });
    await page.waitForFunction(
      () =>
        document.querySelector(
          '[data-testid="Downloads-File-50"] .download-file__name'
        ).textContent === 'Warehouse shipment tasks'
    );
    assert.equal(
      await page
        .getByTestId('Downloads-File-49')
        .locator('.download-file__name')
        .textContent(),
      'Задачи на отгрузку 1.xlsx'
    );
    await page.evaluate(async () => {
      const { default: i18n } = await import('/src/langs/config.js');
      i18n.global.locale.value = 'ru';
    });
    await page.waitForFunction(() => window.downloads.unreadCount === 0);
    // Измеряем конечное положение, а не промежуточный translateX анимации ModalRight.
    await page.waitForTimeout(500);
    // Длинное имя не должно менять размер окна или положение нижней панели.
    const initialWidth = await page
      .locator('.downloads-panel')
      .evaluate(el => el.getBoundingClientRect().width);
    await page.evaluate(() => {
      window.previousFileName = window.downloads.entries[1].fileName;
      window.downloads.entries[1].fileName =
        'Полная_спецификация_очень_длинное_имя_'.repeat(15) + '.xlsx';
    });
    await page.waitForTimeout(200);
    const longNameWidth = await page
      .locator('.downloads-panel')
      .evaluate(el => el.getBoundingClientRect().width);
    assert(
      Math.abs(longNameWidth - initialWidth) <= 1,
      'Long filenames do not change downloads width'
    );
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const [width, height] of [
        [1920, 1080],
        [1366, 768],
        [800, 768],
        [360, 640],
        [800, 400]
      ]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(200);
        await assertSingleScroll(`${theme}, ${width}x${height}, long filename`);
        const rect = await page.locator('.downloads-panel').boundingBox();
        assert(
          Math.abs(rect.width - Math.min(587, width)) <= 1,
          'Fixed width capped by viewport ' + width
        );
        const scrollbarGap = await page
          .locator('.downloads-panel')
          .evaluate(panel => {
            const main = panel.querySelector('.modal-right__main');
            const card = panel
              .querySelector('.download-file')
              .getBoundingClientRect();
            return (
              main.getBoundingClientRect().left +
              main.clientLeft +
              main.clientWidth -
              card.right
            );
          });
        assert(
          Math.abs(scrollbarGap - 10) <= 1,
          '10px between cards and scrollbar at width ' + width
        );
        assert(
          Math.abs(rect.x + rect.width - width) <= 1,
          'Panel stays at the right edge'
        );
        const footer = await page
          .locator('.downloads-panel .modal-right__bottom')
          .boundingBox();
        assert(
          footer.y >= 0 && footer.y + footer.height <= height + 1,
          'Footer remains inside the viewport'
        );
        assert(
          Math.abs(height - footer.y - footer.height - 30) <= 1,
          `Standard modal footer inset at width ${width}: ${height - footer.y - footer.height}`
        );
      }
    }
    await page.setViewportSize({ width: 1366, height: 768 });
    const scrollArea = page.locator('.downloads-panel .modal-right__main');
    const footerBeforeScroll = await page
      .locator('.downloads-panel .modal-right__bottom')
      .boundingBox();
    await scrollArea.hover();
    await page.mouse.wheel(0, 300);
    await page.waitForFunction(
      () =>
        document.querySelector('.downloads-panel .modal-right__main')
          .scrollTop > 0
    );
    const footerAfterScroll = await page
      .locator('.downloads-panel .modal-right__bottom')
      .boundingBox();
    assert.deepEqual(
      footerAfterScroll,
      footerBeforeScroll,
      'Only the list moves; footer stays fixed'
    );
    await scrollArea.evaluate(element => {
      element.scrollTop = element.scrollHeight;
    });
    const lastCard = await page
      .locator('.downloads-panel .download-file')
      .last()
      .boundingBox();
    const mainRect = await scrollArea.boundingBox();
    assert(
      lastCard.y >= mainRect.y &&
        lastCard.y + lastCard.height <= mainRect.y + mainRect.height + 1,
      'The last file is reachable using only the inner scrollbar'
    );
    await scrollArea.evaluate(element => {
      element.scrollTop = 0;
    });
    await page.evaluate(() => {
      window.downloads.entries[1].fileName = window.previousFileName;
    });
    assert.equal(
      await page.getByText('Формирование…', { exact: true }).count(),
      0
    );
    assert.equal(
      await page
        .getByText('Файлы хранятся 5 дней после готовности', { exact: true })
        .count(),
      0
    );
    assert.equal(
      await button.locator('.download-progress').getAttribute('aria-valuenow'),
      null
    );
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
      const icon = panel.querySelector('.download-file-icon');
      const name = getComputedStyle(
        panel.querySelector('.download-file__name')
      );
      const meta = getComputedStyle(
        panel.querySelector('.download-file__meta')
      );
      const link = getComputedStyle(
        panel.querySelector('.download-file__link')
      );
      const rect = panel.getBoundingClientRect();
      const bottom = panel
        .querySelector('.modal-right__bottom')
        .getBoundingClientRect();
      return {
        right: rect.right,
        width: rect.width,
        scroll: main.scrollHeight > main.clientHeight,
        scrollbarGap:
          main.getBoundingClientRect().left +
          main.clientLeft +
          main.clientWidth -
          panel.querySelector('.download-file').getBoundingClientRect().right,
        bottomGap: window.innerHeight - bottom.bottom,
        mainBottom: main.getBoundingClientRect().bottom,
        footerTop: bottom.top,
        date: {
          size: date.fontSize,
          weight: date.fontWeight,
          color: date.color,
          align: date.textAlign
        },
        padding: [
          card.paddingTop,
          card.paddingRight,
          card.paddingBottom,
          card.paddingLeft
        ],
        card: [card.backgroundColor, card.borderRadius],
        icon: [
          icon.clientWidth,
          icon.clientHeight,
          getComputedStyle(icon).backgroundColor
        ],
        name: [name.fontSize, name.fontWeight, name.color],
        meta: [meta.fontSize, meta.fontWeight, meta.color],
        link: [link.fontSize, link.fontWeight, link.color]
      };
    });
    assert(Math.abs(geometry.right - 1366) < 2);
    assert(Math.abs(geometry.width - 587) < 2);
    assert(geometry.scroll);
    assert(
      Math.abs(geometry.scrollbarGap - 10) <= 1,
      'Cards are separated from the scrollbar'
    );
    assert(
      Math.abs(geometry.bottomGap - 30) <= 1,
      'Нижний блок со стандартным отступом 30 px от края окна'
    );
    assert(
      geometry.mainBottom <= geometry.footerTop,
      'Прокрутка списка не перекрывает кнопки'
    );
    assert.deepEqual(geometry.date, {
      size: '14px',
      weight: '700',
      color: 'rgb(117, 125, 138)',
      align: 'center'
    });
    assert.deepEqual(geometry.padding, ['10px', '10px', '10px', '10px']);
    assert.deepEqual(geometry.card, ['rgb(119, 166, 255)', '10px']);
    assert.deepEqual(geometry.icon, [32, 32, 'rgb(255, 255, 255)']);
    assert.deepEqual(geometry.name, ['14px', '400', 'rgb(255, 255, 255)']);
    assert.deepEqual(geometry.meta, ['12px', '400', 'rgb(255, 255, 255)']);
    assert.deepEqual(geometry.link, ['12px', '400', 'rgb(255, 255, 255)']);
    assert(
      await page
        .locator('.download-file__link')
        .evaluateAll(links =>
          links.every(
            link => getComputedStyle(link).textDecorationLine === 'underline'
          )
        ),
      'Скачать и Остановить загрузку подчёркнуты без наведения'
    );
    assert.equal(
      await page
        .getByTestId('Downloads-File-48')
        .locator('.download-file__size')
        .textContent(),
      '22.8 Mb'
    );
    await page.screenshot({
      path: path.resolve(
        process.env.EXCEL_DOWNLOADS_SCREENSHOT ||
          '../../.isolated-runtime/excel-downloads-panel.png'
      ),
      fullPage: true
    });

    await page
      .getByTestId('Downloads-File-50')
      .getByTitle('Остановить загрузку')
      .click();
    await page.waitForFunction(
      () => window.downloads.entries[0].status === 'cancelled'
    );
    await page.waitForFunction(
      () => window.downloads.activeCount === 0 && !window.downloads.isLoading
    );
    const idleHistoryRequests = historyRequests;
    await page.waitForTimeout(3500);
    assert.equal(
      historyRequests,
      idleHistoryRequests,
      'Idle downloads do not poll, even while the panel is open'
    );
    const focusedHistory = page.waitForResponse(
      response =>
        response.url().includes('/excel-exports') &&
        response.request().method() === 'GET'
    );
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await focusedHistory;
    assert.equal(historyRequests, idleHistoryRequests + 1);
    assert.equal(await button.locator('.download-progress').count(), 0);
    await page.mouse.move(0, 0);
    const iconColors = await page.evaluate(() =>
      ['Message', 'Notification', 'Downloads'].map(name => {
        const icon = document.querySelector(
          `[data-testid="Header-UserMenu-${name}"] svg`
        );
        return getComputedStyle(icon.querySelector('path')).stroke;
      })
    );
    assert.equal(
      iconColors[2],
      iconColors[0],
      'Цвет загрузок как у сообщений даже при открытой панели'
    );
    assert.equal(
      iconColors[2],
      iconColors[1],
      'Цвет загрузок как у уведомлений'
    );
    // Панель закрываем, чтобы её подложка не перехватывала hover шапки.
    await page
      .getByTestId('DownloadsPanel-Bottom')
      .getByRole('button', { name: 'Закрыть', exact: true })
      .click();
    await page.locator('.downloads-panel').waitFor({ state: 'hidden' });
    const hoveredColors = [];
    for (const name of ['Message', 'Notification', 'Downloads']) {
      const headerIcon = page.getByTestId(`Header-UserMenu-${name}`);
      await headerIcon.hover();
      hoveredColors.push(
        await headerIcon
          .locator('svg path')
          .first()
          .evaluate(path => getComputedStyle(path).stroke)
      );
    }
    assert.equal(hoveredColors[2], hoveredColors[0]);
    assert.equal(hoveredColors[2], hoveredColors[1]);
    await button.click();
    await page.getByTestId('Downloads-File-50').waitFor({ state: 'visible' });
    const cancelledCard = page.getByTestId('Downloads-File-50');
    assert.equal(
      await cancelledCard.getByText('Отменено', { exact: true }).count(),
      1
    );
    assert.equal(
      await cancelledCard.locator('.download-file__error').count(),
      0
    );
    assert.equal(
      await cancelledCard
        .getByText('Экспорт отменён.', { exact: true })
        .count(),
      0
    );
    await page.evaluate(() => {
      window.downloads.actionErrors['50'] = 'Не удалось удалить файл.';
    });
    assert.equal(
      await cancelledCard.locator('.download-file__error').textContent(),
      'Не удалось удалить файл.'
    );
    await page.evaluate(() => {
      delete window.downloads.actionErrors['50'];
    });
    const failedCard = page.getByTestId('Downloads-File-35');
    assert.equal(
      await failedCard
        .getByText('Ошибка формирования', { exact: true })
        .count(),
      1
    );
    assert.equal(await failedCard.locator('.download-file__error').count(), 0);
    assert.equal(
      await failedCard
        .getByText('Не удалось сформировать Excel-файл.', { exact: true })
        .count(),
      0
    );
    await page.evaluate(() => {
      window.downloads.actionErrors['35'] = 'Не удалось удалить файл.';
    });
    assert.equal(
      await failedCard.locator('.download-file__error').textContent(),
      'Не удалось удалить файл.'
    );
    await page.evaluate(() => {
      delete window.downloads.actionErrors['35'];
    });
    for (let attempt = 0; attempt < 2; attempt++) {
      const saved = page.waitForEvent('download');
      await page
        .getByTestId('Downloads-File-49')
        .getByRole('button', { name: 'Скачать', exact: true })
        .click();
      assert.equal((await saved).suggestedFilename(), 'Задачи.xlsx');
      await page.waitForFunction(() => !window.downloads.isDownloading);
    }
    slowDownload = true;
    await page
      .getByTestId('Downloads-File-49')
      .getByRole('button', { name: 'Скачать', exact: true })
      .click();
    await page.waitForFunction(
      () =>
        window.downloads.downloadProgress['49'] === 15 ||
        window.downloads.actionErrors['49']
    );
    assert.equal(
      await page.evaluate(() => window.downloads.actionErrors['49']),
      undefined
    );
    const fileProgress = page
      .getByTestId('Downloads-File-49')
      .locator('.download-progress');
    for (const progress of [
      fileProgress,
      button.locator('.download-progress')
    ]) {
      assert.equal(await progress.getAttribute('aria-valuenow'), '15');
      assert.equal(
        await progress
          .locator('.download-progress__value')
          .getAttribute('stroke-dashoffset'),
        '85'
      );
      assert.equal(
        await progress.evaluate(
          element => element.getAnimations({ subtree: true }).length
        ),
        0
      );
    }
    assert.equal(
      await page
        .getByTestId('Downloads-File-49')
        .locator('.download-file__status')
        .textContent(),
      '15%'
    );
    await page.screenshot({
      path: path.resolve(
        '../../.isolated-runtime/excel-downloads-progress.png'
      ),
      fullPage: true
    });
    transferResponse.write(Buffer.alloc(45000));
    await page.waitForFunction(
      () => window.downloads.downloadProgress['49'] === 60
    );
    assert.equal(await fileProgress.getAttribute('aria-valuenow'), '60');
    assert.equal(
      await button
        .locator('.download-progress__value')
        .getAttribute('stroke-dashoffset'),
      '40'
    );
    await page
      .getByTestId('Downloads-File-49')
      .getByTitle('Остановить загрузку')
      .click();
    await page.waitForFunction(() => !window.downloads.isDownloading);
    for (let attempt = 0; attempt < 20 && !transferClosed; attempt++)
      await new Promise(resolve => setTimeout(resolve, 50));
    assert(transferClosed, 'Остановка обрывает настоящий HTTP-поток');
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
    await assertSingleScroll('History loading error');
    assert(
      Math.abs(
        (await page.locator('.downloads-panel').boundingBox()).width - 587
      ) <= 1,
      'Error state keeps the same width'
    );
    apiError = false;
    await page
      .locator('.downloads-panel')
      .getByText('Повторить', { exact: true })
      .click();
    await page.getByTestId('Downloads-File-48').waitFor({ state: 'visible' });
    for (const status of ['cancelled', 'failed']) {
      exportStatus = status;
      const startNotifications = await page.evaluate(async () => {
        const { useNotificationsStore } = await import(
          '/src/stores/notifications.ts'
        );
        const messages = [];
        const unsubscribe = useNotificationsStore().$onAction(
          ({ name, args }) => {
            if (name === 'addUserActionNotified')
              messages.push(args[0].message);
          }
        );
        try {
          await window.downloads.start({
            reportType: 'warehouse.shipment-list',
            columns: ['number'],
            filters: {}
          });
          return messages;
        } finally {
          unsubscribe();
        }
      });
      assert.deepEqual(
        startNotifications,
        status === 'cancelled'
          ? ['Экспорт поставлен в общую очередь']
          : ['Экспорт поставлен в общую очередь', 'Ошибка формирования'],
        'Уведомление о запуске возвращено; отмена без дубля, ошибка одной строкой'
      );
    }
    rows = [];
    await page.evaluate(() => window.downloads.refresh());
    await page.getByText('Загрузок пока нет', { exact: true }).waitFor();
    await assertSingleScroll('Empty history');
    assert(
      Math.abs(
        (await page.locator('.downloads-panel').boundingBox()).width - 587
      ) <= 1,
      'Empty state keeps the same width'
    );
    await page.evaluate(() => {
      window.downloads.isLoading = true;
    });
    await page.getByText('Загрузок пока нет', { exact: true }).waitFor();
    assert.equal(await page.getByText('Загрузка списка…').count(), 0);
    await assertSingleScroll('History loading');
    assert(
      Math.abs(
        (await page.locator('.downloads-panel').boundingBox()).width - 587
      ) <= 1,
      'Loading state keeps the same width'
    );
    await page.evaluate(() => {
      window.downloads.isLoading = false;
    });
    const emptyFooter = await page
      .getByTestId('DownloadsPanel-Bottom')
      .boundingBox();
    assert(
      Math.abs(768 - emptyFooter.y - emptyFooter.height - 30) <= 1,
      'Пустая панель сохраняет стандартный нижний отступ'
    );
    await page.evaluate(() => window.downloads.setUser(null));
    assert.equal(await page.evaluate(() => window.downloads.entries.length), 0);
    assert.deepEqual(await page.evaluate(() => window.componentErrors), []);
    assert.deepEqual(errors, []);
    console.log(
      'PASS header order, card design, real 15%/60% progress without rotation, single inner scroll in two themes and five viewports, standard footer inset, one empty label during loading, single error/cancel labels, queued notification, repeat download, HTTP cancel, delete, reload, error recovery, logout'
    );
  } catch (error) {
    console.error('Progress diagnostics', {
      connected: Boolean(transferResponse),
      closed: transferClosed,
      state: await page.evaluate(() => ({
        progress: window.downloads?.downloadProgress,
        errors: window.downloads?.actionErrors
      })),
      errors
    });
    throw error;
  } finally {
    await browser.close();
    transferServer.closeAllConnections();
    await new Promise(resolve => transferServer.close(resolve));
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
