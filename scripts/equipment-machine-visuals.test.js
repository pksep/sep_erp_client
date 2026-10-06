import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import {
  compileScript,
  compileStyle,
  compileTemplate,
  parse
} from '@vue/compiler-sfc';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const kinds = [
  'cnc',
  'lathe',
  'milling',
  'cutting',
  'welding',
  'assembly',
  'storage',
  'generic'
];
const machinePath = fileURLToPath(
  new URL('../src/components/Equipment/EquipmentMachine.vue', import.meta.url)
);
const wrapperPath = fileURLToPath(
  new URL(
    '../src/views/ProductionModel/components/StationMachine.vue',
    import.meta.url
  )
);
const source = readFileSync(machinePath, 'utf8');

/** Отличает существующий файл от директории при разрешении типов Vue. @returns {boolean} */
function fileExists(filename) {
  return existsSync(filename) && statSync(filename).isFile();
}

/** Компилирует фактический компонент вместе с его SVG-шаблоном. @returns {object} */
function loadComponent(filename, imports = {}) {
  const { descriptor, errors } = parse(readFileSync(filename, 'utf8'), {
    filename
  });
  assert.deepEqual(errors, []);

  const compiled = compileScript(descriptor, {
    id: 'equipment-visuals-test',
    inlineTemplate: true,
    fs: { fileExists, readFile: path => readFileSync(path, 'utf8') }
  });
  const javascript = ts.transpileModule(compiled.content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const module = { exports: {} };

  runInNewContext(javascript, {
    module,
    exports: module.exports,
    require: id => (id in imports ? imports[id] : require(id))
  });

  return module.exports.default;
}

const machine = loadComponent(machinePath);
const station = loadComponent(wrapperPath, {
  '@/components/Equipment/EquipmentMachine.vue': { default: machine }
});

/** Рендерит несколько реальных макетов в одном приложении для проверки материалов. @returns {Promise<string>} */
async function renderModels(values, component = machine) {
  return renderToString(
    createSSRApp({
      /** Размещает тестовые макеты в одном SVG. @returns {import('vue').VNode} */
      render() {
        return h(
          'svg',
          { viewBox: '-65 -75 130 130' },
          values.map(kind => h(component, { kind }))
        );
      }
    })
  );
}

for (const kind of kinds) {
  test(`реальный SVG макета ${kind} компилируется и содержит объёмные детали`, async () => {
    const html = await renderModels([kind]);

    assert.ok(html.includes(`data-equipment-kind="${kind}"`));
    assert.ok(
      html.includes(
        'class="machine-geometry" transform="translate(0 -7) scale(0.9)"'
      )
    );
    assert.ok((html.match(/<path /g) ?? []).length >= 12);
    assert.equal((html.match(/<linearGradient /g) ?? []).length, 5);
    assert.ok(html.includes('class="side"'));
    assert.ok(html.includes('class="body"') || html.includes('class="metal"'));
    assert.ok(!html.includes('<image'));
  });
}

test('все восемь видов различаются геометрией, включая универсальный и ЧПУ', async () => {
  const silhouettes = [];

  for (const kind of kinds) {
    const html = await renderModels([kind]);
    silhouettes.push(
      [...html.matchAll(/<path[^>]* d="([^"]+)"/g)]
        .map(match => match[1])
        .join('|')
    );
  }

  assert.equal(new Set(silhouettes).size, kinds.length);
});

test('на полной карте из 60 станков ссылки материалов уникальны и разрешаются', async () => {
  const html = await renderModels(
    Array.from({ length: 60 }, (_, index) => kinds[index % kinds.length])
  );
  const ids = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map(
    match => match[1]
  );
  const references = [...html.matchAll(/url\(#([^)]+)\)/g)].map(
    match => match[1]
  );

  assert.equal(ids.length, 300);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(references.length, 300);
  for (const reference of references) assert.ok(ids.includes(reference));
});

test('карта переиспользует тот же макет, что карточка и выбор превью', async () => {
  assert.equal(await renderModels(kinds, station), await renderModels(kinds));
  assert.ok(
    readFileSync(wrapperPath, 'utf8').includes(
      '@/components/Equipment/EquipmentMachine.vue'
    )
  );
  assert.ok(!readFileSync(wrapperPath, 'utf8').includes('<path'));
});

test('материалы используют только палитру системы, без новых шрифтов и тени на полу', () => {
  const { descriptor } = parse(source);
  const style = descriptor.styles[0];
  const compiled = compileStyle({
    source: style.content,
    id: 'equipment-visuals-test',
    scoped: true
  });

  assert.deepEqual(compiled.errors, []);
  assert.ok(style.content.includes('var(--surface-overlay)'));
  assert.ok(style.content.includes('var(--text-link)'));
  assert.ok(!/#(?:[0-9a-f]{3}){1,2}\b|\brgba?\(/i.test(style.content));
  assert.ok(
    !/font-family|font-size|drop-shadow|box-shadow|<filter|feDropShadow|class="shadow"/i.test(
      source
    )
  );
});

test('визуальный компонент не меняет выбор, координаты, API и производственные задания', () => {
  assert.ok(
    !/defineEmits|@click|@pointer|fetch\(|localStorage|axios|watch\(/.test(
      source
    )
  );
  assert.ok(!source.includes('ProductionStation'));
  assert.ok(!source.includes('production-task'));
});

test('перфорация принадлежит только сварочному столу и содержит 24 отверстия', async () => {
  const welding = await renderModels(['welding']);
  const holes =
    welding.match(/<g class="table-holes">([\s\S]*?)<\/g>/)?.[1] ?? '';

  assert.equal((holes.match(/<ellipse /g) ?? []).length, 24);
  assert.ok(!(await renderModels(['assembly'])).includes('table-holes'));
});

test('карточка оборудования делит заголовок на наименование с действиями и отдельное превью', () => {
  const { descriptor } = parse(
    readFileSync(
      new URL('../src/views/Equipment/CreatorEquipment.vue', import.meta.url),
      'utf8'
    )
  );
  const nodes = [descriptor.template.ast];
  let header;

  // Проверяем дерево настоящего шаблона, а не текстовый порядок отдельных тегов.
  while (nodes.length) {
    const node = nodes.pop();
    if (
      node.props?.some(
        prop =>
          prop.name === 'class' &&
          prop.value?.content === 'editor__information-top'
      )
    ) {
      header = node;
      break;
    }

    nodes.push(...(node.children ?? []));
  }

  assert.ok(header);
  const parts = header.children.filter(node => node.type === 1);
  assert.deepEqual(
    parts.map(
      node => node.props.find(prop => prop.name === 'class').value.content
    ),
    ['editor__information-inputs', 'editor__equipment-preview']
  );

  const fields = parts[0].children.filter(node => node.type === 1);
  assert.deepEqual(
    fields.map(node => node.tag),
    ['span', 'YInput', 'div']
  );
  const actions = fields[2].children.filter(node => node.type === 1);
  assert.deepEqual(
    actions.map(node => node.tag),
    ['YButton', 'label', 'YCheckbox']
  );
  assert.ok(
    actions[2].props.some(
      prop =>
        prop.name === 'model' && prop.exp?.content === 'state.entity.attention'
    )
  );
  assert.ok(
    actions[0].props.some(
      prop =>
        prop.arg?.content === 'disabled' &&
        prop.exp?.content === 'props.action !== ActionsEnum.update'
    )
  );
  assert.ok(
    actions[0].props.some(
      prop =>
        prop.arg?.content === 'click' &&
        prop.exp?.content === 'state.modals.historyModal = true'
    )
  );
  assert.ok(
    actions[0].props.some(
      prop =>
        prop.name === 'data-tour-id' &&
        prop.value?.content === 'CreatorEquipment-Button-IstoriyaIzmenenii-1'
    )
  );
  assert.ok(
    actions[1].props.some(
      prop => prop.name === 'for' && prop.value?.content === 'attention'
    )
  );
  assert.ok(
    actions[2].props.some(
      prop => prop.name === 'id' && prop.value?.content === 'attention'
    )
  );

  const previewButtons = parts[1].children.filter(
    node => node.tag === 'button'
  );
  assert.equal(previewButtons.length, 2);
  const [previewButton, removeButton] = previewButtons;
  assert.ok(
    previewButton.props.some(
      prop =>
        prop.arg?.content === 'click' &&
        prop.exp?.content === 'state.modals.previewModal = true'
    )
  );
  assert.ok(
    removeButton.props.some(
      prop =>
        prop.arg?.content === 'click' &&
        prop.exp?.content === 'selectPreview(null)'
    )
  );
  assert.ok(!parts[1].children.some(node => node.tag === 'YButton'));
  for (const button of previewButtons) {
    assert.ok(
      button.props.some(
        prop => prop.name === 'type' && prop.value?.content === 'button'
      )
    );
    assert.ok(
      button.props.some(
        prop => prop.name === 'aria-label' && prop.value?.content
      )
    );
  }
});

test('две части карточки компилируются, поле ограничено шириной, нижние действия переносятся', () => {
  const filename = fileURLToPath(
    new URL('../src/views/Equipment/CreatorEquipment.vue', import.meta.url)
  );
  const { descriptor } = parse(readFileSync(filename, 'utf8'), { filename });
  const template = compileTemplate({
    source: descriptor.template.content,
    filename,
    id: 'equipment-header-layout'
  });
  const style = compileStyle({
    source: descriptor.styles[0].content,
    id: 'equipment-header-layout',
    scoped: true
  });

  assert.deepEqual(template.errors, []);
  assert.deepEqual(style.errors, []);
  assert.match(
    style.code,
    /\.editor__information-top[^{}]*\{[^}]*display: grid;[^}]*grid-template-columns: minmax\(0, 1fr\) auto;/
  );
  assert.match(
    style.code,
    /\.editor__information-attention[^{}]*\{[^}]*display: flex;[^}]*flex-wrap: wrap;/
  );
  assert.match(
    style.code,
    /\.editor__information-input[^{}]*\{[^}]*width: 520px;[^}]*max-width: 100%;/
  );
  assert.match(
    style.code,
    /\.editor__equipment-preview-image[^{}]*\{[^}]*width: 100%;[^}]*height: 100%;/
  );
  assert.match(style.code, /\.editor__equipment-preview:focus-within/);
  assert.match(style.code, /\.editor__equipment-preview:hover/);
  assert.match(
    descriptor.template.content,
    /preserveAspectRatio="xMidYMid meet"/
  );
});

test('удаление и восстановление меняют только черновик, реальная форма сохраняет пустое значение', () => {
  const { descriptor } = parse(
    readFileSync(
      new URL('../src/views/Equipment/CreatorEquipment.vue', import.meta.url),
      'utf8'
    )
  );
  const script = ts.createSourceFile(
    'CreatorEquipment.ts',
    descriptor.scriptSetup.content,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );
  const declarations = script.statements
    .filter(ts.isVariableStatement)
    .flatMap(statement => Array.from(statement.declarationList.declarations));
  const select = declarations.find(
    declaration => declaration.name.getText(script) === 'selectPreview'
  );
  const save = declarations.find(
    declaration => declaration.name.getText(script) === 'save'
  );
  const append = save.initializer.body.statements.find(
    statement =>
      ts.isExpressionStatement(statement) &&
      ts.isCallExpression(statement.expression) &&
      statement.expression.expression.getText(script) ===
        'state.formData.append' &&
      statement.expression.arguments[0]?.text === 'previewKind'
  );
  assert.ok(select);
  assert.ok(append);

  const entity = { previewKind: 'cnc', name: 'Machine', typeOperationId: [25] };
  const state = { entity, formData: new FormData() };
  const javascript = ts.transpileModule(
    `const ${select.getText(script)}; selectPreview(value); ${append.getText(script)}`,
    { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
  ).outputText;

  for (const value of [null, ...kinds]) {
    state.formData = new FormData();
    runInNewContext(javascript, { state, value });
    assert.equal(entity.previewKind, value);
    assert.equal(
      state.formData.get('previewKind'),
      value === null ? 'null' : value
    );
    assert.equal(entity.name, 'Machine');
    assert.deepEqual(entity.typeOperationId, [25]);
  }
});
