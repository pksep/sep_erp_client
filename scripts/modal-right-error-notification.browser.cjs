const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const baseUrl = process.env.ERP_CLIENT_URL ?? 'http://127.0.0.1:8180';

/** Ошибка загрузки остаётся во всплывающем уведомлении и не подменяет содержимое ModalRight. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });

  try {
    await page.route('**/erp398-modal-error', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check"></div></body></html>'
      })
    );
    await page.route('**/dev-erp-api/**', route => route.fulfill({ json: [] }));
    await page.goto(`${baseUrl}/erp398-modal-error`);
    await page.evaluate(async () => {
      const source = await (await fetch('/src/main.ts')).text();
      const dependency = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, nextTick } = await import(dependency('vue'));
      const { createPinia } = await import(dependency('pinia'));
      const { default: yui } = await import(dependency('@pksep_yui'));
      const { default: Portal } = await import(
        '/src/UI/NotificationPortal.vue'
      );
      const { default: ModalRight } = await import('/src/UI/ModalRight.vue');
      const { useNotificationsStore } = await import(
        '/src/stores/notifications.ts'
      );
      const { default: i18n } = await import('/src/langs/config.js');
      const pinia = createPinia();
      const app = createApp({
        render: () => [
          h(Portal),
          h(
            ModalRight,
            {
              open: true,
              isError: true,
              dataTestid: 'ErrorModal'
            },
            {
              title: () => 'Карточка объекта',
              default: () => h('div', { id: 'modal-content' }, 'Содержимое')
            }
          )
        ]
      });

      app.use(pinia).use(i18n).use(yui).mount('#check');
      await import('/src/assets/style/style.css');

      const notifications = useNotificationsStore(pinia);
      notifications._timeout = 60000;
      notifications.addUserActionNotified({
        id: 398,
        title: '',
        message: 'Не удалось получить данные',
        type: 'e'
      });
      await nextTick();
    });

    await page.locator('#modal-content').waitFor();
    await page.locator('.push-notification-yui-kit:popover-open').waitFor();

    assert.equal(
      await page.getByText('Модальное окно не загрузилось').count(),
      0
    );
    assert.equal(await page.getByText('Обновить модальное окно').count(), 0);
    assert.equal(
      await page.locator('#modal-content').textContent(),
      'Содержимое'
    );
    assert.equal(
      await page
        .locator(
          '.push-notification-yui-kit:popover-open .notification-yui-kit__block-text'
        )
        .textContent(),
      'Не удалось получить данные'
    );

    console.log('PASS modal error is shown only in notification');
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
