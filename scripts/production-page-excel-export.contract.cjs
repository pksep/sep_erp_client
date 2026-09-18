const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { parse: parseVue } = require('@vue/compiler-sfc');
const { baseParse, NodeTypes } = require('@vue/compiler-dom');
const { parse } = require('@babel/parser');
const shared = require(process.argv[2] || '@pksep/zod-shared');
const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const normalize = value => value.replace(/\s+/g, ' ').trim();

/** Обходит AST, не выполняя код приложения и его сетевые зависимости. */
function walk(node, callback) {
  if (!node || typeof node !== 'object') return;
  callback(node);
  for (const [key, value] of Object.entries(node)) {
    if (key === 'loc') continue;
    if (Array.isArray(value)) value.forEach(child => walk(child, callback));
    else if (value && typeof value === 'object') walk(value, callback);
  }
}

/** Вычисляет только литералы и условия, которыми таблицы выбирают подписи заголовков. */
function literal(node, scope) {
  if (node.type === 'StringLiteral' || node.type === 'BooleanLiteral')
    return node.value;
  if (node.type === 'Identifier') return scope[node.name];
  if (node.type === 'MemberExpression')
    return literal(node.object, scope)?.[node.property.name];
  if (node.type === 'ConditionalExpression')
    return literal(node.test, scope)
      ? literal(node.consequent, scope)
      : literal(node.alternate, scope);
  if (node.type === 'BinaryExpression' && node.operator === '===')
    return literal(node.left, scope) === literal(node.right, scope);
  throw Error(`Неизвестное выражение подписи ${node.type}`);
}

/** Получает реальные подписи из switch-конфигурации render-функций основной таблицы. */
function dynamicHeaders(file, props) {
  const script = parseVue(read(file)).descriptor.scriptSetup.content;
  const ast = parse(script, { sourceType: 'module', plugins: ['typescript'] });
  const result = {};
  walk(ast, node => {
    if (node.type !== 'SwitchStatement') return;
    node.cases.forEach((branch, index) => {
      if (branch.test?.object?.name !== 'tablesEnumConfig') return;
      const key = branch.test.property.name;
      let active = index;
      while (
        !node.cases[active].consequent.length &&
        active + 1 < node.cases.length
      )
        active++;
      walk(node.cases[active].consequent, candidate => {
        if (
          candidate.type !== 'ObjectProperty' ||
          candidate.key.name !== 'headerLabel'
        )
          return;
        const call = candidate.value.body;
        if (call.type !== 'CallExpression') return;
        result[key] = normalize(
          String(
            literal(call.arguments[1], {
              item: key,
              props,
              tablesEnumConfig: shared.tablesEnumConfig,
              ExecutiveTypeEnum: { user: 'user', equipment: 'equipment' },
              StockOrderType: shared.StockOrderType
            })
          )
        );
      });
    });
  });
  return result;
}

const dynamicCases = [
  [
    'ProductionTaskUser',
    'src/components/ProductionTask/ExecutiveContent.vue',
    {}
  ],
  [
    'ProductionTaskEquipment',
    'src/components/ProductionTask/ExecutiveEquipment.vue',
    {}
  ],
  [
    'ProductionTaskAssemblyOperation',
    'src/components/ProductionTask/ExecutiveTableNew.vue',
    { type: 'user' }
  ],
  [
    'ProductionTaskMetalOperation',
    'src/components/ProductionTask/ExecutiveTableNew.vue',
    { type: 'equipment' }
  ],
  ['OnlineBoard', 'src/components/OnlineBoard/OperationTable.vue', {}],
  [
    'OnlineBoardProduction',
    'src/components/OnlineBoard/OperationTableProduction.vue',
    {}
  ],
  [
    'OnlineBoardMetalByAssembly',
    'src/components/OnlineBoard/OperationTableProductionMO.vue',
    {}
  ]
];
const tableOnlyDelayColumns = new Set([
  // ERP-485 добавляет сортируемые колонки только в таблицу и не меняет контракт Excel.
  'startTimeDelay',
  'calculatedStartTimeDelay',
  'productionDelay'
]);
const tableOnlyHeaderChanges = new Set([
  // Эти подписи ERP-485 меняет только на страницах; контракт Excel остаётся прежним.
  'OnlineBoard.warehouseReadinessDate',
  'OnlineBoard.ordered',
  'OnlineBoardProduction.warehouseReadinessDate',
  'OnlineBoardProduction.ordered',
  'OnlineBoardMetalByAssembly.ordered'
]);

for (const [prefix, file, props] of dynamicCases) {
  const definitions = shared[`${prefix}ExcelExportColumnDefinitions`];
  assert(definitions, `Нет опубликованного контракта ${prefix}`);
  const headers = dynamicHeaders(file, props);
  // Проверяем и обратное соответствие: обход только definitions скрывает пропуски.
  for (const key of Object.keys(headers).filter(
    key => key !== 'createMarkLabel' && !tableOnlyDelayColumns.has(key)
  )) {
    assert(
      definitions[key],
      `${prefix}.${key}: нет колонки в серверном экспорте`
    );
  }
  for (const [key, definition] of Object.entries(definitions)) {
    assert(
      headers[key],
      `${prefix}.${key}: колонка отсутствует в основной таблице`
    );
    const [group, ...parts] = definition.header.split(': ');
    const exportHeader = normalize(parts.length ? parts.join(': ') : group);
    if (!tableOnlyHeaderChanges.has(`${prefix}.${key}`))
      assert.equal(exportHeader, headers[key], `${prefix}.${key}`);
    if (parts.length)
      assert(
        read(file).includes(group),
        `${prefix}.${key}: неверный групповой заголовок`
      );
  }
  const configuredKeys = Object.keys(definitions).reverse();
  const visible = shared.getVisibleExcelColumnDefinitions(definitions, [
    ...configuredKeys,
    configuredKeys[0],
    'createMarkLabel'
  ]);
  assert.deepEqual(
    Object.keys(visible),
    configuredKeys,
    `${prefix}: видимый порядок, без служебных колонок и дублей`
  );
  assert(read(file).includes('excelColumnDefinitions'));
  console.log(
    `PASS ${prefix}: серверные заголовки совпадают с основной таблицей`
  );
}

/** Заголовок tooltip является полным названием колонки, даже если видимый текст сокращён. */
function text(node) {
  if (node.type === NodeTypes.TEXT) return node.content;
  const hint =
    node.tag === 'YTooltip' &&
    node.props.find(
      prop => prop.type === NodeTypes.ATTRIBUTE && prop.name === 'hint'
    )?.value?.content;
  return hint || (node.children || []).map(text).join(' ');
}

/** Разворачивает двухуровневую шапку в её фактический горизонтальный порядок. */
function summaryHeaders(file) {
  const ast = baseParse(parseVue(read(file)).descriptor.template.content);
  const headRows = [];
  walk(ast, node => {
    if (node.tag === 'YHeadTableRow') headRows.push(node);
  });
  const grid = [];
  const leaves = [];
  for (const [rowIndex, row] of headRows.entries()) {
    grid[rowIndex] ||= [];
    let column = 0;
    for (const th of row.children.filter(node => node.tag === 'YTableTh')) {
      while (grid[rowIndex][column]) column++;
      const attribute = name =>
        th.props.find(
          prop => prop.type === NodeTypes.ATTRIBUTE && prop.name === name
        )?.value?.content;
      const colspan = Number(attribute('colspan') || 1);
      const rowspan = Number(attribute('rowspan') || 1);
      const label = normalize(text(th));
      for (let y = 0; y < rowspan; y++)
        for (let x = 0; x < colspan; x++) {
          grid[rowIndex + y] ||= [];
          grid[rowIndex + y][column + x] = label || '-';
        }
      const selection = th.props.find(
        prop => prop.name === 'bind' && prop.arg?.content === 'class'
      )?.exp?.content;
      const key = selection?.match(/selectedColumns\?\.has\('([^']+)'\)/)?.[1];
      if (key)
        leaves.push({
          column,
          key,
          label: rowIndex ? `${grid[0][column]}: ${label}` : label
        });
      column += colspan;
    }
  }
  return leaves
    .sort((a, b) => a.column - b.column)
    .map(({ key, label }) => [key, label]);
}
for (const [prefix, name] of [
  ['ProductionResultSummary', 'ProductionResultWork'],
  ['ProductionUserSummary', 'UserByProductionTask'],
  ['ProductionEquipmentSummary', 'EquipmentByProductionTask']
]) {
  const definitions = shared[`${prefix}ExcelExportColumnDefinitions`];
  assert.deepEqual(
    Object.entries(definitions).map(([key, column]) => [
      key,
      normalize(column.header)
    ]),
    summaryHeaders(`src/components/Production/Table${name}.vue`)
  );
  console.log(`PASS ${prefix}: порядок, группировка и полные названия`);
}

for (const file of [
  'src/views/IssueShipment/IssueShipment.vue',
  'src/components/Production/BodyProductionResultWork.vue',
  'src/components/Production/BodyUserByProductionTask.vue',
  'src/components/Production/BodyEquipmentByProductionTask.vue',
  'src/views/Production/ProductionTask/TaskByUser.vue',
  'src/views/Production/ProductionTask/TaskByEquipment.vue',
  'src/views/Production/ProductionTask/TaskByTOperation.vue',
  'src/views/Production/ProductionTask/TaskByTOperationMetalloworking.vue',
  'src/views/OnlineBoard/OnlineBoard.vue',
  'src/views/OnlineBoard/OnlineBoardProduction.vue',
  'src/views/OnlineBoard/OnlineBoardProductionMO.vue'
]) {
  const source = read(file);
  assert(source.includes('<TableExcelExportControl'), file);
  assert(
    file.startsWith('src/components/Production/Body')
      ? source.includes('right-modal') && !source.includes('side-panel')
      : source.includes('side-panel-target=') ||
          source.includes('side-panel-container='),
    file
  );
  assert(source.includes('@selection-change='), file);
  const firstExcelControlIndex = source.indexOf('<TableExcelExportControl');
  const printButtonIndex = source.lastIndexOf(
    '<YButton',
    firstExcelControlIndex
  );

  assert(
    printButtonIndex >= 0 &&
      /Печать|Столбцы для печати|name="printer"/.test(
        source.slice(printButtonIndex, firstExcelControlIndex)
      ),
    `${file}: печать должна находиться слева от Excel`
  );
  assert(
    /@click="[^"]*(?:handlePrint|printPage)/.test(source),
    `${file}: обработчик печати должен быть восстановлен`
  );
}
const addOrderSource = read('src/views/IssueShipment/AddOrder.vue');
assert(addOrderSource.includes('@click="printPage"'), 'Печать формы заказа');
assert(
  addOrderSource.indexOf('@click="printPage"') <
    addOrderSource.indexOf('<TableExcelExportControl'),
  'Печать карточки заказа должна находиться слева от Excel'
);
assert(
  addOrderSource.includes('TableExcelExportControl'),
  'Excel карточки заказа'
);
console.log(
  'PASS: Excel сохранил отдельный выбор, печать восстановлена слева от экспорта'
);

const headerLayer = Number(
  read('src/UI/HeaderNav.vue').match(/\.header\s*\{[^}]*z-index:\s*(\d+)/)[1]
);
for (const [file, selector] of [
  [
    'src/components/ExcelExport/TableExcelExportControl.vue',
    'table-excel-export-control__column-selection_side-panel'
  ],
  [
    'src/components/Assembly/TableOperationBody.vue',
    'assembly-operation__excel-column-selection'
  ],
  [
    'src/views/Sclad/AssemblySclad/AssemblySclad.vue',
    'assembly-sclad__excel-column-selection'
  ]
]) {
  const rule = read(file).match(
    new RegExp(`\\.${selector}\\s*\\{([^}]+)\\}`)
  )[1];
  assert(
    Number(rule.match(/z-index:\s*(\d+)/)[1]) < headerLayer,
    `${file}: выбор столбцов ниже фиксированного хэдэра`
  );
}
console.log('PASS: слой боковых панелей ниже фиксированного хэдэра');
