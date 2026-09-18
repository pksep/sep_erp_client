const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');

/** Настоящая Assembly/ExportTable; API изолирован, бизнес-записей нет. */
async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({
      viewport: {
        width: Number(process.env.ASSEMBLY_LAYOUT_WIDTH || 1366),
        height: Number(process.env.ASSEMBLY_LAYOUT_HEIGHT || 900)
      }
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/erp398-assembly-layout', route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<html><body style="margin:0"><div id="app"></div></body></html>'
      })
    );
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (!/^\/(dev-erp-api|api)\//.test(url.pathname)) return route.fallback();
      if (url.pathname.endsWith('/assemble/pagination'))
        return route.fulfill({
          json: {
            rows: process.env.ASSEMBLY_LAYOUT_FILLED
              ? [
                  {
                    id: 86,
                    type_izd: 'cbed',
                    submitted: 2,
                    kolvo_shipments: 2,
                    kolvo_create: 0,
                    collected: 0,
                    cbed: {
                      id: 86,
                      name: 'Тестовая сборка',
                      designation: 'СБ-86',
                      production_ordered: 2,
                      documents: [],
                      techProcesses: { operations: [] }
                    }
                  }
                ]
              : [],
            count: process.env.ASSEMBLY_LAYOUT_FILLED ? 1 : 0,
            complect: [],
            notOrderedAssembleCount: 0
          }
        });
      if (url.pathname.includes('/excel-exports'))
        return route.fulfill({
          json: { rows: [], nextCursor: null, unreadCount: 0, activeCount: 0 }
        });
      return route.fulfill({ json: [] });
    });
    await page.goto('http://127.0.0.1:8180/erp398-assembly-layout');
    await page.evaluate(async () => {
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
      await router.push('/production/assembly');
      const { default: Assembly } = await import(
        '/src/views/Assembly/Assembly.vue'
      );
      const { default: Header } = await import('/src/UI/HeaderNav.vue');
      const { default: Loader } = await import('/src/UI/Loader.vue');
      const pinia = createPinia();
      const app = createApp({
        render: () => [
          h(Header),
          h('main', { style: 'padding:80px 15px 15px' }, h(Assembly))
        ]
      });
      window.componentErrors = [];
      app.config.errorHandler = error =>
        window.componentErrors.push(error.message);
      app.config.globalProperties.$tt = (...args) => i18n.global.t(...args);
      app.component('Loader', Loader);
      app.use(pinia).use(i18n).use(yui).use(router);
      const { useAuthStore } = await import('/src/stores/auth.ts');
      const auth = useAuthStore(pinia);
      auth._auth = { id: 7, login: 'Тест геометрии', role: { name: 'Тест' } };
      const { usePermissionsStore } = await import(
        '/src/stores/permissions.ts'
      );
      const permissionsStore = usePermissionsStore(pinia);
      permissionsStore.$patch({
        _permissionKeys: [
          'production.assembly:view',
          'production.assembly:update',
          'production.assembly:archive',
          'production.operation-assembly:view',
          'production.operation-assembly:update'
        ],
        _loaded: true,
        _available: true
      });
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
    const button = page.getByTestId('Assembly-Button-ExportToExcel');
    await button.waitFor();
    const printButton = page.getByTestId('Assembly-Button-PrintColumns');
    await printButton.waitFor();
    assert.equal(
      await printButton.isEnabled(),
      true,
      'Print column selection is available before either selector is opened'
    );
    assert.equal(
      await printButton.evaluate(
        (print, excel) =>
          Boolean(
            print.compareDocumentPosition(excel) &
              Node.DOCUMENT_POSITION_FOLLOWING
          ),
        await button.elementHandle()
      ),
      true,
      'Print columns button is placed before Excel export'
    );
    await page.waitForTimeout(600);
    const before = await page.locator('.assembly__table-layout').boundingBox();
    const headerBefore = await page.locator('header').first().boundingBox();
    const tableHeadBefore = await page
      .locator('.assembly-table thead')
      .boundingBox();
    await printButton.click();
    const printAside = page.getByTestId('Assembly-Print-Aside');
    await printAside.waitFor();
    await page.waitForTimeout(600);
    const printGeometry = {
      panel: await printAside.boundingBox(),
      layout: await page.locator('.assembly__table-layout').boundingBox(),
      buttons: await printAside
        .locator('.export-table__table-buttons')
        .boundingBox()
    };
    assert(
      Math.abs(
        printGeometry.panel.x +
          printGeometry.panel.width -
          (printGeometry.layout.x + printGeometry.layout.width)
      ) <= 1,
      'Print selector is visible at the right edge of the table layout'
    );
    assert(
      printGeometry.buttons.y + printGeometry.buttons.height <=
        printGeometry.panel.y + printGeometry.panel.height + 1,
      'Print selector actions stay inside the visible panel'
    );
    await page.getByTestId('Assembly-Print-Buttons-Cancel').click();
    await printAside.waitFor({ state: 'hidden' });
    assert.equal(
      await printButton.isEnabled(),
      true,
      'Closing print column selection re-enables printing'
    );
    await button.click();
    const aside = page.getByTestId('Assembly-Aside');
    await aside.waitFor();
    await page.waitForTimeout(600);
    const geometry = await aside.evaluate(el => {
      const rect = node => {
        const r = node.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      };
      return {
        aside: rect(el),
        title: rect(el.querySelector('h4')),
        head: rect(el.querySelector('thead')),
        table: rect(el.querySelector('table')),
        list: rect(el.querySelector('.export-table__table-wrapper')),
        buttons: rect(el.querySelector('.export-table__table-buttons')),
        scroll: [
          ...el.querySelectorAll(
            '.scroll-wrapper, .scroll-wrapper__vertical-wrapper, .scroll-wrapper__horizont-wrapper, .scroll-wrapper__slot'
          )
        ].map(node => ({
          class: node.className,
          ...rect(node),
          scrollHeight: node.scrollHeight,
          min: getComputedStyle(node).minHeight
        })),
        rows: el.querySelectorAll('tbody tr').length
      };
    });
    console.log('Assembly geometry:', JSON.stringify(geometry));
    console.log(
      'Component errors:',
      await page.evaluate(() => window.componentErrors)
    );
    await page.screenshot({
      path: path.resolve(
        process.env.ASSEMBLY_LAYOUT_SCREENSHOT ||
          '../../.isolated-runtime/qa-erp398-20260911/assembly-layout.png'
      ),
      fullPage: true
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(await page.evaluate(() => window.componentErrors), []);
    const after = await page.locator('.assembly__table-layout').boundingBox();
    const tableHeadAfter = await page
      .locator('.assembly-table thead')
      .boundingBox();
    console.log('Assembly layout before/after:', before, after);
    assert(
      tableHeadBefore.height < 180 && tableHeadAfter.height < 180,
      'Main header does not expand into the whole table'
    );
    assert(
      (
        await page
          .getByTestId('Assembly-TableHead-calculatedStartTimeDelay')
          .boundingBox()
      ).width >= 100,
      'Calculated start delay column keeps its width'
    );
    assert(
      Math.abs(after.height - before.height) <= 1,
      'Opening preserves the table/footer height'
    );
    assert(
      Math.abs(
        (await page.locator('header').first().boundingBox()).height -
          headerBefore.height
      ) <= 1,
      'Page header keeps its height'
    );
    assert(geometry.title.height < 40, 'Selector title does not stretch');
    assert(
      geometry.head.height < 130,
      'Table header does not consume the list height'
    );
    assert(geometry.rows > 10, 'Column rows are rendered');
    assert(
      geometry.scroll[0].height <= geometry.list.height + 1,
      'YTable minimum height does not overflow its grid track'
    );
    assert(
      geometry.buttons.y + geometry.buttons.height <=
        geometry.aside.y + geometry.aside.height + 1,
      'Footer stays inside the panel'
    );
    // Пользователь нажимает видимую label с иконкой, а не перекрытый SVG input.
    await aside.getByTestId('Assembly-Thead-Checkbox').locator('label').click();
    assert.equal(
      await aside
        .locator('input[data-testid="Checkbox-Element"]:checked')
        .count(),
      geometry.rows,
      'All columns remain selectable'
    );
    await aside.locator('.scroll-wrapper__slot').evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });
    const last = await aside.locator('tbody tr').last().boundingBox();
    assert(
      last.y + last.height <= geometry.list.y + geometry.list.height + 1,
      'Last column can be scrolled above footer'
    );
    await page.getByTestId('Assembly-Buttons-Cancel').click();
    await aside.waitFor({ state: 'hidden' });
    console.log(
      'PASS Assembly:',
      page.viewportSize(),
      process.env.ASSEMBLY_LAYOUT_FILLED ? 'filled' : 'empty',
      'stable header, list, footer, selection and close'
    );
  } finally {
    await browser.close();
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
