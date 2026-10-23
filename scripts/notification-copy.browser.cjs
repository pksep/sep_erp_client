const { chromium } = require('playwright');
const assert = require('node:assert/strict');

/** Настоящие YModal/YPushNotification: проверяет выделение мышью и событие Ctrl+C. */
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    executablePath: process.env.CHROME_EXECUTABLE,
    headless: true
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 }
  });
  try {
    await page.route('**/erp398-notification-copy', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check"></div></body></html>'
      })
    );
    await page.route('**/dev-erp-api/**', route => route.fulfill({ json: [] }));
    await page.goto(
      `${process.env.FIXTURE_ORIGIN || 'http://127.0.0.1:8180'}/erp398-notification-copy`
    );
    await page.evaluate(async () => {
      const source = await (await fetch('/src/main.ts')).text();
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];
      const { createApp, h, reactive, nextTick } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const { default: yui } = await import(dep('@pksep_yui'));
      const { default: Portal } = await import(
        '/src/UI/NotificationPortal.vue'
      );
      const { default: Modal } = await import('/src/UI/ModalRight.vue');
      const { useNotificationsStore } = await import(
        '/src/stores/notifications.ts'
      );
      const { default: i18n } = await import('/src/langs/config.js');
      const state = reactive({ first: false, second: false });
      const pinia = createPinia();
      const app = createApp({
        render: () => [
          h(Portal),
          h(
            Modal,
            { open: state.first, dataTestid: 'First' },
            () => 'Первое окно'
          ),
          h(
            Modal,
            { open: state.second, dataTestid: 'Second' },
            () => 'Второе окно'
          )
        ]
      });
      window.componentErrors = [];
      app.config.errorHandler = error =>
        window.componentErrors.push(error.message);
      app.use(pinia).use(i18n).use(yui).mount('#check');
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = '/node_modules/@pksep/yui/dist/style.css';
      document.head.append(style);
      await import('/src/assets/style/style.css');
      const store = useNotificationsStore(pinia);
      store._timeout = 60000;
      window.showFixture = async (first, second) => {
        state.first = first;
        state.second = second;
        await nextTick();
        store.addUserActionNotified({
          id: 398,
          title: 'Проверка копирования',
          message: 'Текст уведомления ERP398',
          type: 'e'
        });
      };
      document.addEventListener('copy', event => {
        window.copiedText = window.getSelection().toString();
        // Тест не заменяет пользовательский системный буфер обмена.
        event.preventDefault();
      });
    });
    for (const [first, second, expected] of [
      [false, false, null],
      [true, false, 'First'],
      [true, true, 'Second'],
      [true, false, 'First'],
      [false, false, null]
    ]) {
      await page.evaluate(
        ([a, b]) => window.showFixture(a, b),
        [first, second]
      );
      const text = page.locator(
        '.push-notification-yui-kit .notification-yui-kit__block-text'
      );
      await text.waitFor();
      await page.waitForFunction(expected => {
        const node = document.querySelector('.push-notification-yui-kit');
        return (
          (node?.closest('dialog')?.getAttribute('data-testid') || null) ===
          expected
        );
      }, expected);
      await text.click({ clickCount: 3 });
      assert(
        (await page.evaluate(() => getSelection().toString())).includes(
          'Текст уведомления ERP398'
        )
      );
      await page.keyboard.press('Control+c');
      assert(
        (await page.evaluate(() => window.copiedText)).includes(
          'Текст уведомления ERP398'
        )
      );
      assert.deepEqual(await page.evaluate(() => window.componentErrors), []);
      console.log('PASS notification copy:', expected || 'page');
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
