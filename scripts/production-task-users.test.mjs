import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const {
  worksHors
} = require('../node_modules/@pksep/zod-shared/dist/utils/operation.js');
const {
  getProductionTaskCardUsers
} = require('../node_modules/@pksep/zod-shared/dist/excel-export/production-task-card.js');
const source = readFileSync(
  new URL(
    '../src/components/Production/extensions/get-production-task-user-positions.ts',
    import.meta.url
  ),
  'utf8'
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS
  }
});
const compiled = { exports: {} };
new Function('require', 'exports', outputText)(
  () => ({ worksHors }),
  compiled.exports
);
const { getProductionTaskUserPositions } = compiled.exports;
const users = [
  { id: 2, login: 'Первый', tabel: '002' },
  { id: 3, login: 'Второй', tabel: '003' }
];

/** @returns {object} One production position with an independently timed split. */
function fixture() {
  return {
    workingPosition: [
      {
        id: 11,
        detal: {
          techProcesses: {
            operations: [
              {
                id: 101,
                name: '7',
                full_name: 'Сборка',
                preTime: 10,
                mainTime: 5,
                helperTime: 0
              },
              {
                id: 102,
                name: '8',
                full_name: 'Контроль',
                preTime: 3,
                mainTime: 2,
                helperTime: 0
              }
            ]
          }
        }
      }
    ],
    production_operation_pos: [
      {
        id: 21,
        metall_id: 11,
        quantity: 6,
        operation_positions: [
          {
            operation_id: 101,
            user_id: 2,
            assignments: [
              { user_id: 2, quantity: 2, is_relevance: false },
              { user_id: 3, quantity: 4, is_relevance: true }
            ]
          }
        ]
      }
    ],
    subTasks: [{ production_operation_pos: [{ user_id: 99 }] }]
  };
}

test('both employees receive only their share time including separate preTime', () => {
  const rows = getProductionTaskUserPositions(fixture(), users);
  assert.equal(rows.length, 2);
  for (const [id, time] of [
    [2, 20],
    [3, 30]
  ]) {
    const row = rows.find(row => row.id === id);
    assert.equal(row.requiredTime, time);
    assert.equal(row.positionLength, 1);
    assert.deepEqual(row.operations, [
      { id: 7, name: 'Сборка', positionLength: 1, requiredTime: time }
    ]);
  }
});

test('a share reduced to zero by a receipt adds no entity or preparation time', () => {
  const task = fixture();
  const shares =
    task.production_operation_pos[0].operation_positions[0].assignments;
  shares[0].quantity = 0;
  shares[1].quantity = 1;
  const rows = getProductionTaskUserPositions(task, users);
  assert.deepEqual(
    rows.map(row => row.id),
    [3]
  );
  assert.equal(rows[0].requiredTime, 15);

  shares[0].quantity = 1;
  shares[1].ban = true;
  const restored = getProductionTaskUserPositions(task, users);
  assert.deepEqual(
    restored.map(row => row.id),
    [2]
  );
  assert.equal(restored[0].requiredTime, 15);
});

test('multiple operations and equipment shares count the entity once per employee and type', () => {
  const task = fixture();
  task.production_operation_pos[0].operation_positions.push(
    {
      operation_id: 101,
      assignments: [{ user_id: 2, quantity: 1, equipment_id: 9 }]
    },
    { operation_id: 102, assignments: [{ user_id: 2, quantity: 6 }] }
  );
  const row = getProductionTaskUserPositions(task, users).find(
    row => row.id === 2
  );
  assert.equal(row.positionLength, 1);
  assert.equal(row.requiredTime, 50);
  assert.deepEqual(
    row.operations
      .map(operation => [
        operation.id,
        operation.positionLength,
        operation.requiredTime
      ])
      .sort(),
    [
      [7, 1, 35],
      [8, 1, 15]
    ]
  );
});

test('archived shares, operations and positions are excluded without parent fallback', () => {
  const task = fixture();
  const position = task.production_operation_pos[0];
  position.operation_positions[0].assignments[1].ban = true;
  position.operation_positions.push({
    operation_id: 102,
    user_id: 3,
    ban: true
  });
  task.production_operation_pos.push({ ...position, ban: true });
  assert.deepEqual(
    getProductionTaskUserPositions(task, users).map(row => row.id),
    [2]
  );
  position.operation_positions[0].assignments[0].ban = true;
  assert.deepEqual(getProductionTaskUserPositions(task, users), []);
});

test('legacy assignments preserve employee counts and time of the installed helper', () => {
  const task = fixture();
  task.production_operation_pos[0].operation_positions = [
    { operation_id: 101, user_id: 2, assignments: [] },
    { operation_id: 102, user_id: 3 }
  ];
  const actual = getProductionTaskUserPositions(task, users).map(
    ({ operations, ...row }) => row
  );
  assert.deepEqual(actual, getProductionTaskCardUsers(task, users));
});

test('missing technology operation retains the employee with zero time', () => {
  const task = fixture();
  task.production_operation_pos[0].operation_positions[0].operation_id = 999;
  const rows = getProductionTaskUserPositions(task, users);
  assert.equal(rows.length, 2);
  assert.ok(
    rows.every(
      row =>
        row.requiredTime === 0 &&
        row.positionLength === 1 &&
        row.operations.length === 0
    )
  );
});
