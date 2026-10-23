const { chromium } = require('playwright');
const assert = require('node:assert/strict');

/** Проверяет реальное наложение меню и native popover в Chrome. */
async function main() {
  const browser = await chromium.launch({
    channel: 'chrome',
    executablePath: process.env.CHROME_EXECUTABLE,
    headless: true
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 }
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.route('**/notification-menu-check', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body><div id="check"></div></body></html>'
      })
    );
    await page.goto(
      `${process.env.FIXTURE_ORIGIN || 'http://localhost:8180'}/notification-menu-check`
    );
    await page.evaluate(async () => {
      const source = await (await fetch('/src/main.ts')).text();

      /** Использует те же экземпляры Vue и Pinia, что и модули Vite. */
      const dep = name =>
        source.match(
          new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"')
        )[1];

      const { createApp, h } = await import(dep('vue'));
      const { createPinia } = await import(dep('pinia'));
      const {
        default: yui,
        UserMenu,
        MenuTypeEnum
      } = await import(dep('@pksep_yui'));
      const { default: Portal } = await import(
        '/src/UI/NotificationPortal.vue'
      );
      const { useNotificationsStore } = await import(
        '/src/stores/notifications.ts'
      );
      const pinia = createPinia();
      window.menuClicks = [];
      const app = createApp({
        render: () => [
          h(
            'header',
            {
              style: {
                position: 'fixed',
                top: '0',
                width: '100%',
                height: '60px',
                zIndex: 10
              }
            },
            [
              h(UserMenu, {
                class: 'header__profile',
                style: { position: 'fixed', right: '12px', top: '8px' },
                user: { name: 'Пользователь', role: 'Администратор' },
                categories: [
                  MenuTypeEnum.profile,
                  MenuTypeEnum.qrAuth,
                  MenuTypeEnum.downloadChat,
                  MenuTypeEnum.theme,
                  MenuTypeEnum.options,
                  MenuTypeEnum.help,
                  MenuTypeEnum.exit
                ],
                onClick: value => window.menuClicks.push(value),
                onUnmountQrAuth: () => window.menuClicks.push('qr'),
                languages: {
                  items: [
                    { label: 'En', value: 'en' },
                    { label: 'Ru', value: 'ru' }
                  ],
                  defaultValue: 'ru'
                }
              })
            ]
          ),
          h(Portal, { isNotApp: true }),
          h('dialog', { id: 'modal-check' }, 'Модальное окно')
        ]
      });
      app.use(pinia).use(yui).mount('#check');
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/node_modules/@pksep/yui/dist/style.css';
      document.head.append(css);
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.style.background = '#232733';
      const store = useNotificationsStore(pinia);
      store.addUserActionNotified({
        id: 'production-recalculation',
        title: 'Уведомление',
        message:
          'Были произведены расчеты, возможно, данные не актуальны, обновите страницу.',
        type: 'i',
        persistent: true
      });
      window.updateNotice = () =>
        store.addUserActionNotified({
          id: 'production-recalculation',
          title: 'Уведомление',
          message: 'Выполняется перерасчёт производственных заданий',
          type: 'i',
          persistent: true
        });
      window.showAction = () =>
        store.addUserActionNotified({
          id: 'regular-action',
          title: 'Успешно',
          message: 'Сохранено',
          type: 's'
        });
    });
    const notice = page.locator('.push-notification-yui-kit');
    const toggle = page.locator('.menu-yui-kit__heading');
    await notice.waitFor();
    const originalTop = await notice.evaluate(
      node => node.getBoundingClientRect().top
    );
    await toggle.click();

    /** Проверяет слой по hit-testing в общей области меню и уведомления. */
    const assertMenuOnTop = async () => {
      await page.waitForFunction(() => {
        const menu = document.querySelector('.menu-yui-kit__dropdown');
        const notice = document.querySelector('.push-notification-yui-kit');
        if (!menu || !notice || notice.matches(':popover-open')) return false;
        const menuRect = menu.getBoundingClientRect();
        const noticeRect = notice.getBoundingClientRect();
        const left = Math.max(menuRect.left, noticeRect.left);
        const right = Math.min(menuRect.right, noticeRect.right);
        const top = Math.max(menuRect.top, noticeRect.top);
        const bottom = Math.min(menuRect.bottom, noticeRect.bottom);

        return (
          right > left &&
          bottom > top &&
          menu.contains(
            document.elementFromPoint((left + right) / 2, (top + bottom) / 2)
          )
        );
      });
      assert.equal(
        await notice.evaluate(node => node.getBoundingClientRect().top),
        originalTop
      );
    };

    await assertMenuOnTop();
    await page.locator('[data-testid="UserMenu-List-Profile-Item"]').click();
    await page.locator('[data-testid="UserMenu-List-QR-Item"]').click();
    assert.equal(await page.evaluate(() => window.menuClicks.length), 2);
    console.log(
      'PASS menu is above the overlapping notification; both first items receive clicks'
    );

    // Смена текста пересоздаёт уведомление и не возвращает его в top layer.
    await page.evaluate(() => window.updateNotice());
    await notice.waitFor();
    for (const width of [820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await assertMenuOnTop();
    }
    console.log(
      'PASS unchanged position and correct layer after resize and text update'
    );

    if (process.env.SCREENSHOT_PATH)
      await page.screenshot({ path: process.env.SCREENSHOT_PATH });

    await page.evaluate(() =>
      document.querySelector('#modal-check').showModal()
    );
    await page.waitForFunction(() => {
      const notice = document.querySelector('.push-notification-yui-kit');

      return (
        notice.closest('dialog') &&
        notice.style.marginTop === '73px' &&
        notice.matches(':popover-open')
      );
    });
    await page.evaluate(() => document.querySelector('#modal-check').close());
    await assertMenuOnTop();
    await toggle.click();
    await page.waitForFunction(() => {
      const notice = document.querySelector('.push-notification-yui-kit');

      return (
        !document.querySelector('.menu-yui-kit__dropdown') &&
        !notice.matches(':popover-open') &&
        notice.style.marginTop === '73px'
      );
    });
    console.log(
      'PASS modal portal and restored document layer after dialog closes'
    );
    await page.evaluate(() => window.showAction());
    const action = page.locator('[id="regular-action"]');
    await action.waitFor();
    await action.locator('.notification-yui-kit__exit').click();
    await action.waitFor({ state: 'detached' });
    await page.evaluate(() => window.showAction());
    await action.waitFor();
    await action.waitFor({ state: 'detached', timeout: 5000 });
    assert.equal(await notice.count(), 1);
    console.log(
      'PASS ordinary notifications close by button and timer; persistent status stays'
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
