import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const {
  worksHors
} = require('../node_modules/@pksep/zod-shared/dist/utils/operation.js');
const adapters = [
  ['user', 'extensions/use-task-by-user-table.ts', 'getProductionTaskProps'],
  [
    'equipment',
    'extensions/use-task-by-equipment-table.ts',
    'getTaskByEquipmentItem'
  ],
  ['assembly operation', 'TaskByTOperation.vue', 'getTaskByEquipmentItem'],
  [
    'metalworking operation',
    'TaskByTOperationMetalloworking.vue',
    'getTaskByEquipmentItem'
  ]
];

for (const [name, path, mapper] of adapters) {
  if (name !== 'equipment') {
    test(`${name}: keeps equipment and employee independent in a resource share`, () => {
      const map = loadAdapter(path, mapper);
      const source = {
        ...fixture(1),
        assignmentId: 82,
        mainEquipment: { id: 18, name: 'Станок доли' },
        responsibleUser: { id: 31, login: 'Исполнитель доли' }
      };
      const mapped = map(source);

      assert.deepEqual(mapped.responsibleEquipment, source.mainEquipment);
      assert.deepEqual(mapped.responsibleUser, source.responsibleUser);
      assert.equal(mapped.assignmentId, 82);
    });
  }

  test(`${name}: maps assignment identity for independent manual start editing`, () => {
    const map = loadAdapter(path, mapper);
    const source = fixture(1);
    source.assignmentId = 82;
    source.isManualStartTime = true;
    source.workStartCalcType = 'automatic';
    const mapped = map(source, { id: 1, name: 'Станок' });
    assert.equal(mapped.assignmentId, 82);
    assert.equal(mapped.isManualStartTime, true);
    assert.equal(mapped.workStartCalcType, 'automatic');
    delete source.assignmentId;
    assert.equal(map(source, { id: 1, name: 'Станок' }).assignmentId, null);
  });
}

test('equipment: displays the operation employee independently from the equipment resource', () => {
  const map = loadAdapter(
    'extensions/use-task-by-equipment-table.ts',
    'getTaskByEquipmentItem'
  );
  const source = {
    ...fixture(1),
    responsibleUser: { id: 18, login: 'Исполнитель операции' }
  };
  const mapped = map(source, { id: 25, name: 'Станок' });
  assert.deepEqual(mapped.responsibleUser, source.responsibleUser);
  assert.deepEqual(mapped.executerEntity, { id: 25, label: 'Станок' });
  source.responsibleUser = null;
  assert.equal(
    map(source, { id: 25, name: 'Станок' }).responsibleUser,
    undefined
  );
});

/** Loads the actual adapter functions without mounting pages or calling ERP APIs. */
function loadAdapter(relativePath, mapperName) {
  const source = readFileSync(
    new URL(
      `../src/views/Production/ProductionTask/${relativePath}`,
      import.meta.url
    ),
    'utf8'
  );
  const script = relativePath.endsWith('.vue')
    ? source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)[1]
    : source;
  const parsed = ts.createSourceFile(
    relativePath,
    script,
    ts.ScriptTarget.Latest,
    true
  );
  const names = new Set([
    mapperName,
    'getOperation',
    'getType',
    'getMaterial',
    'getMark',
    'getTimeToProduction',
    'returnFirstDate'
  ]);
  const declarations = [];

  /** Collects complete production functions, including helpers nested in composables. */
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      names.has(node.name.text)
    ) {
      declarations.push(`const ${node.getText(parsed)};`);
    }
    ts.forEachChild(node, visit);
  }

  visit(parsed);
  const { outputText } = ts.transpileModule(declarations.join('\n'), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  });
  const dependencies = {
    worksHors,
    ProductTypeEnum: { detal: 'detal', cbed: 'cbed', product: 'product' },
    IzdType: { detal: 'detal', cbed: 'cbed', product: 'product' },
    StockOrderType: { ass: 'ass', metall: 'metall' },
    ProductionOperationType: {
      assembly: 'assembly',
      metalworking: 'metalworking'
    },
    ExecutiveTypeEnum: { equipment: 'equipment', user: 'user' },
    getLocalDate: () => '-',
    getLocalDateAndTime: () => '-',
    getTimeFromMinute: value => String(value),
    getTimeFromHour: value => String(value),
    getTimeMinutes: value => String(value),
    getTimeHoursFromMinutes: value => String(value)
  };

  return new Function(
    ...Object.keys(dependencies),
    `${outputText}\nreturn ${mapperName};`
  )(...Object.values(dependencies));
}

/** A six-piece position whose current operation has a five-piece or one-piece share. */
function fixture(quantity, includeTotal = true) {
  const operation = {
    id: 2,
    idx: 2,
    name: 2,
    tOperationId: 2,
    fullName: 'Сборка',
    full_name: 'Сборка',
    preTime: 0,
    mainTime: 40,
    helperTime: 0,
    countCreated: quantity + 1,
    marks: []
  };
  return {
    ...(includeTotal ? { productionPositionQuantity: 6 } : {}),
    myQuantity: quantity,
    orderedByCurrentTask: quantity,
    remainingByProductionTask: 0,
    entityType: 'cbed',
    operationPosType: 'ass',
    productionTaskId: 1,
    entity: { id: 1, name: 'Изделие' },
    mainEntity: { id: 1, name: 'Изделие' },
    mainOperation: operation,
    currentOperation: operation,
    prevOperation: { ...operation, id: 1, idx: 1, countCreated: 6 },
    nextOperation: { ...operation, id: 3, idx: 3, countCreated: 0 },
    metalloworkingTime: 0,
    assembleTime: 0,
    techProcess: { operations: [] }
  };
}

for (const [name, path, mapperName] of adapters) {
  const map = loadAdapter(path, mapperName);

  test(`${name}: retains API start date for alerts before formatting`, () => {
    const input = fixture(1);
    input.startTime = '2026-11-02T11:12:00.000Z';
    const row = map(input, { id: 1, name: 'Станок' });

    // Formatter stub returns a display placeholder, which must not be used for comparisons.
    assert.equal(row.startTime, '-');
    assert.equal(row.startTimeValue, input.startTime);
  });

  for (const quantity of [5, 1]) {
    test(`${name}: six-piece neighbours and capped ${quantity}-piece current share`, () => {
      const input = fixture(quantity);
      const original = structuredClone(input);
      const row = map(input, { id: 1, name: 'Станок' });

      assert.equal(row.currentOperation.total, quantity);
      assert.equal(row.currentOperation.complited, quantity);
      assert.equal(row.prevOperation.total, 6);
      assert.equal(row.prevOperation.complited, 6);
      assert.equal(row.nextOperation.total, 6);
      assert.equal(row.nextOperation.complited, 0);
      assert.equal(row.countByProductionTask ?? row.quantityByPt, quantity);
      assert.deepEqual(
        input,
        original,
        'Display limits must not change source marks or quantities'
      );
    });
  }

  test(`${name}: preserves unsplit legacy responses and absent neighbours`, () => {
    const input = fixture(6, false);
    input.prevOperation = null;
    input.nextOperation = null;
    const row = map(input, { id: 1, name: 'Станок' });

    assert.equal(row.currentOperation.total, 6);
    assert.equal(row.currentOperation.complited, 6);
    assert.equal(row.prevOperation, null);
    assert.equal(row.nextOperation, null);
  });
}
