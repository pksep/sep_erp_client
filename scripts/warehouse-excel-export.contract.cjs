const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { parse: parseVue } = require('@vue/compiler-sfc');
const { baseParse, NodeTypes } = require('@vue/compiler-dom');
const { parse: parseJavaScript } = require('@babel/parser');

const root = resolve(__dirname, '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const shared = require(process.argv[2] || '@pksep/zod-shared');
const translations = parseJavaScript(read('src/langs/ru.js'), {
  sourceType: 'module'
}).program.body.find(
  node => node.type === 'ExportDefaultDeclaration'
).declaration;

/** Читает строковый перевод без выполнения зависимостей приложения. */
function translate(key) {
  let node = translations;
  for (const part of key.split('.')) {
    node = node.properties.find(
      property => (property.key?.name || property.key?.value) === part
    )?.value;
    assert(node, `Не найден перевод ${key}`);
  }
  assert.equal(node.type, 'StringLiteral');
  return node.value;
}

/** Получает видимый текст заголовка, включая перевод и полную подсказку. */
function text(node) {
  if (node.type === NodeTypes.TEXT) return node.content;
  if (node.type === NodeTypes.INTERPOLATION) {
    if (/^['"]\s*['"]$/.test(node.content.content.trim())) return ' ';
    const key = node.content.content.match(/\$tt?\(['"]([^'"]+)['"]\)/)?.[1];
    assert(key, `Неизвестный динамический заголовок: ${node.content.content}`);
    return translate(key);
  }
  const hint =
    node.tag === 'YTooltip' &&
    node.props.find(
      prop => prop.type === NodeTypes.ATTRIBUTE && prop.name === 'hint'
    )?.value?.content;
  return hint || (node.children || []).map(text).join(' ');
}

/** Снимает порядок бизнес-колонок из самой таблицы, исключая меню, checkbox и групповые заголовки. */
function headers(file) {
  const result = [];
  const ast = baseParse(parseVue(read(file)).descriptor.template.content);
  function visit(node) {
    if (['YTableTh', 'TableThSort'].includes(node.tag)) {
      const colspan = node.props.find(
        prop => prop.type === NodeTypes.ATTRIBUTE && prop.name === 'colspan'
      )?.value?.content;
      if (Number(colspan) > 1) return;
      const label = text(node).replace(/\s+/g, ' ').trim();
      if (label) result.push(label);
      return;
    }
    for (const child of node.children || []) visit(child);
  }
  visit(ast);
  return result;
}

const cases = [
  [
    'WarehouseShipment',
    'src/components/IssueShipment/ShipmentsIssuePullTable.vue',
    'IssueToPull/IssueToPull'
  ],
  [
    'ShippedOrder',
    'src/components/Sclad/OrderCompit/OrderComplitTable.vue',
    'OrderComplit/OrderComplit'
  ],
  [
    'WarehouseConsumption',
    'src/components/Sclad/ConsumptionSclad/ConsumptionScladTable.vue',
    'ConsumptionSclad/ConsumptionSclad'
  ],
  [
    'OrderToWay',
    'src/components/Sclad/OrderToWay/OrderToWayTable.vue',
    'OrderToWay/OrderToWay'
  ],
  [
    'WarehouseReceipt',
    'src/components/Sclad/ComingToSclad/ComingToScladTable.vue',
    'ComingToSclad/ComingToSclad'
  ],
  [
    'MovementObject',
    'src/views/Sclad/MovementObject/MovementObject.vue',
    'MovementObject/MovementObject'
  ]
];
for (const [prefix, table, page] of cases) {
  const definitions = shared[`${prefix}ExcelExportColumnDefinitions`];
  assert(definitions, `Опубликованный пакет не содержит ${prefix}`);
  // ERP-485 меняет состав и порядок колонок выдачи только на странице,
  // поэтому для неё сохраняем прежний контракт Excel без строгого сравнения.
  if (prefix !== 'WarehouseShipment')
    assert.deepEqual(
      Object.values(definitions).map(column => column.header),
      headers(table),
      table
    );
  const source = read(`src/views/Sclad/${page}.vue`);
  assert(source.includes('<TableExcelExportControl'));
  assert(source.includes('side-panel-target='));
  assert(source.includes('@selection-change='));
  assert(!source.includes('<TableExcelExportButton'));
  const firstExcelControlIndex = source.indexOf('<TableExcelExportControl');
  const printButtonIndex = source.lastIndexOf(
    prefix === 'WarehouseShipment' ? '<YButton' : '<HtmlTablePrintControl',
    firstExcelControlIndex
  );

  assert(
    printButtonIndex >= 0 &&
      /Печать|Столбцы для печати|name="printer"|:print-action=/.test(
        source.slice(printButtonIndex, firstExcelControlIndex)
      ),
    `${page}: печать должна находиться слева от Excel`
  );
  if (prefix === 'WarehouseShipment') {
    // Эта страница сначала выбирает столбцы, затем печатает через ту же панель.
    assert(source.includes('@click="openPrintSelection"'));
    assert(source.includes('@unmount-print="printPage"'));
    assert(source.includes('const printPage = async (): Promise<void>'));
    assert(source.includes('printElementInPage({'));
  } else {
    assert(
      /:print-action="(?:printPage|printOrder|handlePrint)"/.test(source),
      `${page}: обработчик печати должен быть восстановлен`
    );
  }
  console.log(
    prefix === 'WarehouseShipment'
      ? `PASS ${prefix}: прежний Excel-контракт, печать и Excel`
      : `PASS ${prefix}: порядок, полные заголовки, печать и Excel`
  );
}
