const assert = require('node:assert/strict');

/** Сравнивает разделители выбора с настоящей ячейкой спецификации, не с копией CSS в тесте. */
async function checkExcelColumnGroupStyle(page, panel, scenario) {
  const groups = panel.locator('.export-table__group-title');
  if (!(await groups.count())) return;

  const properties = [
    'fontFamily',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'color',
    'textAlign',
    'verticalAlign',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'borderTopWidth',
    'borderTopStyle',
    'borderTopColor',
    'borderBottomWidth',
    'borderLeftWidth',
    'borderRightWidth'
  ];
  const expected = await panel.evaluate(async (element, properties) => {
    const source = await (await fetch('/src/main.ts')).text();
    const dependency = name =>
      source.match(new RegExp('"([^" ]*/' + name + '\\.js\\?v=[a-f0-9]+)"'))[1];
    const { createApp, h, nextTick } = await import(dependency('vue'));
    const { createPinia } = await import(dependency('pinia'));
    const { default: yui } = await import(dependency('@pksep_yui'));
    const { default: i18n } = await import('/src/langs/config.js');
    const { default: TableSpecification } = await import(
      '/src/components/Specification/TableSpecification.vue'
    );
    // Эталон вне потока: не изменяет высоту панели, её прокрутку и видимые кнопки.
    const host = document.createElement('div');
    host.style.cssText =
      'position:fixed;visibility:hidden;pointer-events:none;width:500px;left:0;top:0';
    element.closest('.modal-right__main').append(host);
    const app = createApp({
      render: () =>
        h(TableSpecification, {
          tableSpecification: [{ title: 'Сборочные единицы', entities: [] }]
        })
    });
    app.config.globalProperties.$tt = (...args) => i18n.global.t(...args);
    app.use(createPinia()).use(i18n).use(yui);
    try {
      app.mount(host);
      await nextTick();
      const cell = host.querySelector('.table-specification__-th');
      const style = getComputedStyle(cell);
      return {
        cell: Object.fromEntries(properties.map(key => [key, style[key]])),
        background: getComputedStyle(host.querySelector('table'))
          .backgroundColor
      };
    } finally {
      app.unmount();
      host.remove();
    }
  }, properties);

  const actual = await groups.evaluateAll(
    (elements, properties) =>
      elements.map(element => {
        const cell = element.closest('td');
        const textStyle = getComputedStyle(element);
        const cellStyle = getComputedStyle(cell);
        return Object.fromEntries(
          properties.map(key => [
            key,
            /^(font|lineHeight|color)/.test(key)
              ? textStyle[key]
              : cellStyle[key]
          ])
        );
      }),
    properties
  );
  for (const style of actual)
    assert.deepEqual(
      style,
      expected.cell,
      scenario + ': specification subheading style'
    );
  for (const cell of await panel.locator('.export-table__group td').all()) {
    assert.equal(
      await cell.evaluate(el => getComputedStyle(el).backgroundColor),
      expected.background,
      scenario + ': subheading background'
    );
  }
  await groups.first().hover();
  await page.waitForTimeout(250);
  assert.equal(
    await groups
      .first()
      .evaluate(el => getComputedStyle(el.closest('td')).backgroundColor),
    expected.background,
    scenario + ': hover keeps specification background'
  );
  // Разделитель не является столбцом и не меняет состояние флажков.
  const checks = panel.locator('input[type="checkbox"]');
  const before = await checks.evaluateAll(elements =>
    elements.map(el => el.checked)
  );
  await groups.first().click();
  assert.deepEqual(
    await checks.evaluateAll(elements => elements.map(el => el.checked)),
    before,
    scenario + ': subheading does not select columns'
  );
}

module.exports = { checkExcelColumnGroupStyle };
