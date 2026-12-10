import { describe, expect, it } from 'bun:test';
import { tablesEnumConfig } from '@pksep/zod-shared';
import type { IExecutorBoardTask } from '../src/views/Production/ProductionTask/interface/executor-board-tasks';

// Локализация форматирования дат использует язык документа и в изолированном тесте.
await import('vue');
Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: { documentElement: { lang: 'ru' } }
});
const { getExecutorBoardTaskRows, addExecutorBoardTaskWorkload } = await import(
  '../src/views/Production/ProductionTask/utils/executor-board-task-rows'
);
// Сам маппинг далее использует предусмотренный утилитой режим без DOM.
Reflect.deleteProperty(globalThis, 'document');

const tasks: IExecutorBoardTask[] = [
  {
    id: 15,
    columnStatus: 'in_progress',
    projectId: 3,
    title: 'Проверить чертёж',
    description: '<p>Согласовать размеры</p>',
    startDate: '2026-10-21T23:00:00',
    dueDate: '2026-10-22T23:59:59',
    timeNormMinutes: 90,
    linkedEntity: { type: 'detal', id: 1, name: 'Деталь', designation: 'Д-01' },
    linkedEntityImage: '/images/detail.png',
    assignees: [{ userId: 7, user: { login: 'Иванов' } }]
  },
  {
    id: 16,
    columnStatus: 'in_progress',
    title: 'Без срока',
    assignees: []
  }
];

describe('Board tasks in executor production table', () => {
  it('includes a nonmember task and its full norm without granting card or calendar access', () => {
    const task = {
      ...tasks[0],
      canReadTask: false,
      attributesOwnerOnly: false
    };
    const rows = getExecutorBoardTaskRows([task], '', null, null, '7');
    expect(rows).toHaveLength(1);
    expect(rows[0].cells[tablesEnumConfig.name]).toBe(task.title);
    expect(rows[0].timeNormMinutes).toBe(90);
    expect(rows[0].canReadTask).toBe(false);
    expect(rows[0].canEditStartDate).toBe(false);
  });
  it('uses the card permissions for the task start calendar without confusing ERP and Board IDs', () => {
    expect(
      getExecutorBoardTaskRows(tasks, '', null, null, '7')[0].canEditStartDate
    ).toBe(true);
    expect(
      getExecutorBoardTaskRows(tasks, '', null, null, '71')[0].canEditStartDate
    ).toBe(true);
    expect(
      getExecutorBoardTaskRows(
        [
          {
            ...tasks[0],
            taskPermissions: { otherMember: { canEditAttributes: false } }
          }
        ],
        '',
        null,
        null,
        '71'
      )[0].canEditStartDate
    ).toBe(false);
    expect(
      getExecutorBoardTaskRows(
        [{ ...tasks[0], controllerIds: [9] }],
        '',
        null,
        null,
        '9'
      )[0].canEditStartDate
    ).toBe(true);
    expect(
      getExecutorBoardTaskRows(
        [
          {
            ...tasks[0],
            responsibleIds: [9],
            taskPermissions: { responsible: { canEditAttributes: true } }
          }
        ],
        '',
        null,
        null,
        '9'
      )[0].canEditStartDate
    ).toBe(true);
    expect(
      getExecutorBoardTaskRows(tasks, '', null, null)[0].canEditStartDate
    ).toBe(false);
  });
  it('shows task fields without inventing production IDs, quantities or operations', () => {
    const rows = getExecutorBoardTaskRows(tasks, '', null, null);
    expect(rows).toHaveLength(2);
    expect(rows[0].cells[tablesEnumConfig.name]).toBe('Проверить чертёж');
    expect(rows[0].cells[tablesEnumConfig.description]).toBe(
      'Согласовать размеры'
    );
    expect(rows[0].cells[tablesEnumConfig.responsibleUserName]).toBe('Иванов');
    expect(rows[0].cells[tablesEnumConfig.productionTaskId]).toBeUndefined();
    expect(
      rows[0].cells[tablesEnumConfig.remainingByProductionTask]
    ).toBeUndefined();
    expect(rows[0].cells[tablesEnumConfig.currentOperation]).toBeUndefined();
    expect(rows[0].projectId).toBe(3);
    expect(rows[0].cells[tablesEnumConfig.entityType]).toBe('З');
    expect(rows[0].cells[tablesEnumConfig.designation]).toBe('Д-01');
    expect(rows[0].image).toBe('/images/detail.png');
    expect(rows[0].timeNormMinutes).toBe(90);
    expect(rows[0].cells[tablesEnumConfig.timeToProduction]).toBe('01:30');
    expect(
      rows[0].cells[tablesEnumConfig.productionTaskDueDate]
    ).toBeUndefined();
    expect(rows[0].cells[tablesEnumConfig.calculatedCreateTime]).toBe(
      '22.10.2026 23:59'
    );
    expect(rows[0].cells[tablesEnumConfig.startTime]).toBe('21.10.2026\n23:00');
    expect(
      rows[0].cells[tablesEnumConfig.entityCalculatedCreateTimeColumn]
    ).toBe('22.10.2026 23:59');
    expect(
      rows[1].cells[tablesEnumConfig.productionTaskDueDate]
    ).toBeUndefined();
    expect(rows[1].cells[tablesEnumConfig.startTime]).toBe('-');
  });

  it('uses the norm rather than the start-to-due interval and preserves delay signs', () => {
    const base = {
      ...tasks[0],
      startDate: '2026-11-19T08:00:00+03:00',
      dueDate: '2026-11-19T09:00:00+03:00'
    };
    const [late, onTime, early] = getExecutorBoardTaskRows(
      [
        base,
        { ...base, timeNormMinutes: 60 },
        { ...base, timeNormMinutes: 30 }
      ],
      '',
      null,
      null
    );
    expect(late.cells[tablesEnumConfig.calculateNeedsTime]).toBe(
      new Date('2026-11-19T09:30:00+03:00').toLocaleDateString('ru-RU') +
        ' ' +
        new Date('2026-11-19T09:30:00+03:00').toLocaleTimeString('ru-RU', {
          hour: '2-digit',
          minute: '2-digit'
        })
    );
    expect(late.cells[tablesEnumConfig.productionDelay]).toBe('-00:30');
    expect(late.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe(
      '-00:30'
    );
    expect(late.calculatedTimeAlert?.tooltip).toBeTruthy();
    expect(onTime.cells[tablesEnumConfig.productionDelay]).toBe('00:00');
    expect(onTime.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe(
      '00:00'
    );
    expect(onTime.calculatedTimeAlert?.tooltip).toBe('');
    expect(early.cells[tablesEnumConfig.productionDelay]).toBe('00:30');
    expect(early.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe(
      '00:30'
    );
    // Соседняя строка списка не становится предыдущей технологической операцией.
    expect(late.cells[tablesEnumConfig.workStartReadinessDelay]).toBe('-');
    expect(base).not.toHaveProperty('calculateNeedsTime');
  });

  it('skips lunch and weekends using the production working calendar', () => {
    const [lunch, weekend] = getExecutorBoardTaskRows(
      [
        {
          ...tasks[0],
          startDate: '2026-11-19T12:30:00+03:00',
          dueDate: '2026-11-19T14:00:00+03:00',
          timeNormMinutes: 60
        },
        {
          ...tasks[0],
          startDate: '2026-11-20T16:00:00+03:00',
          dueDate: '2026-11-23T08:30:00+03:00',
          timeNormMinutes: 60
        }
      ],
      '',
      null,
      null
    );
    expect(lunch.cells[tablesEnumConfig.productionDelay]).toBe('00:00');
    expect(lunch.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe(
      '00:00'
    );
    expect(weekend.cells[tablesEnumConfig.productionDelay]).toBe('00:00');
    expect(weekend.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe(
      '00:00'
    );
  });

  it.each([null, undefined, 0])(
    'shows zero minutes and the same start and finish even outside a shift: %s',
    timeNormMinutes => {
      const task = { ...tasks[0], timeNormMinutes, isAutomaticStartTime: true };
      const [row, unscheduled] = getExecutorBoardTaskRows(
        [task, { ...task, startDate: null }],
        '',
        null,
        null
      );

      expect(row.cells[tablesEnumConfig.timeToProduction]).toBe('00:00');
      expect(row.endTimeValue?.getTime()).toBe(
        new Date(task.startDate!).getTime()
      );
      expect(row.cells[tablesEnumConfig.calculateNeedsTime]).toBe(
        row.cells[tablesEnumConfig.startTime]?.replace('\n', ' ')
      );
      expect(unscheduled.endTimeValue).toBeNull();
    }
  );

  it.each([-1, Number.NaN])(
    'does not calculate a finish for an invalid norm: %s',
    timeNormMinutes => {
      const [row] = getExecutorBoardTaskRows(
        [{ ...tasks[0], timeNormMinutes }],
        '',
        null,
        null
      );
      expect(row.cells[tablesEnumConfig.calculateNeedsTime]).toBe('-');
      expect(row.cells[tablesEnumConfig.productionDelay]).toBe('-');
      expect(row.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe('-');
      expect(row.cells[tablesEnumConfig.calculatedCreateTime]).toBe(
        '22.10.2026 23:59'
      );
    }
  );

  it('keeps missing and invalid dates distinct from zero delay', () => {
    const rows = getExecutorBoardTaskRows(
      [
        { ...tasks[0], startDate: null },
        { ...tasks[0], dueDate: null },
        { ...tasks[0], startDate: 'invalid', dueDate: 'invalid' }
      ],
      '',
      null,
      null
    );
    expect(rows[0].cells[tablesEnumConfig.calculateNeedsTime]).toBe('-');
    expect(rows[1].cells[tablesEnumConfig.calculateNeedsTime]).not.toBe('-');
    for (const row of rows) {
      expect(row.cells[tablesEnumConfig.productionDelay]).toBe('-');
      expect(row.cells[tablesEnumConfig.calculatedStartTimeDelay]).toBe('-');
      expect(row.calculatedTimeAlert?.tooltip).toBe('');
    }
  });

  it('shows every assignment and counts only the selected columns in workload', () => {
    const selected = {
      ...tasks[0],
      columnStatus: 'queued',
      isProductionInProgress: true
    };
    const excluded = {
      ...tasks[0],
      id: tasks[1].id,
      isProductionInProgress: false
    };
    expect(
      getExecutorBoardTaskRows([selected, excluded], '', null, null).map(
        row => row.id
      )
    ).toEqual([selected.id, excluded.id]);
    expect(addExecutorBoardTaskWorkload([], [selected, excluded], 31)).toEqual(
      addExecutorBoardTaskWorkload([], [tasks[0]], 31)
    );
  });

  it('keeps assignments after moving to any column and omits deleted tasks', () => {
    const inactive = [
      'queued',
      'completed',
      'in_review',
      'archived',
      null,
      undefined
    ].map((columnStatus, index) => ({
      ...tasks[0],
      id: 30 + index,
      columnStatus
    }));
    expect(
      getExecutorBoardTaskRows(
        [
          ...tasks,
          ...inactive,
          { ...tasks[0], id: 40, deletedAt: '2026-11-05' }
        ],
        '',
        null,
        null
      ).map(row => row.id)
    ).toEqual([15, 16, ...inactive.map(task => task.id)]);
    expect(addExecutorBoardTaskWorkload([], inactive, 31)).toEqual([]);
  });

  it('sums time norms separately by ready and start day without mutating production data', () => {
    const executers = [
      {
        executer: { id: 31, label: 'Иванов' },
        isDebt: false,
        days: [
          {
            workDate: '2026-10-21',
            normHours: 30,
            startWorkloadMinutes: 20,
            deltaTime: 5,
            workdayMinutes: 480,
            datesToCheck: []
          },
          {
            workDate: '2026-10-22',
            normHours: 0,
            startWorkloadMinutes: 0,
            deltaTime: 0,
            workdayMinutes: 480,
            datesToCheck: []
          }
        ]
      }
    ];
    const input = [
      ...tasks,
      { ...tasks[0], id: 41, timeNormMinutes: 45 },
      { ...tasks[0], id: 42, columnStatus: 'completed' },
      { ...tasks[0], id: 43, startDate: null }
    ];
    const result = addExecutorBoardTaskWorkload(executers, input, 31);
    expect(result[0].days[0]).toMatchObject({
      normHours: 30,
      startWorkloadMinutes: 155,
      deltaTime: 5,
      workdayMinutes: 480
    });
    expect(result[0].days[1]).toMatchObject({
      normHours: 225,
      startWorkloadMinutes: 0
    });
    expect(executers[0].days[0].normHours).toBe(30);
    expect(addExecutorBoardTaskWorkload(executers, input, 31)).toEqual(result);
    expect(addExecutorBoardTaskWorkload(executers, input, 32)[0]).toBe(
      executers[0]
    );
    expect(
      getExecutorBoardTaskRows(tasks, 'Д-01', null, null).map(row => row.id)
    ).toEqual([15]);
  });

  it('includes an executor with only board tasks without copying another work calendar', () => {
    const today = new Date();
    const task = {
      ...tasks[0],
      dueDate: today.toISOString(),
      startDate: today.toISOString(),
      assignees: [{ userId: 7 }, { userId: 8 }]
    };
    const result = addExecutorBoardTaskWorkload(
      [],
      [task],
      31,
      'Иванов',
      '0007'
    );
    expect(result).toHaveLength(1);
    expect(result[0].executer).toEqual({
      id: 31,
      label: 'Иванов',
      tabel: '0007'
    });
    expect(
      addExecutorBoardTaskWorkload([], [task], 31, 'Иванов')[0].executer
    ).toEqual({ id: 31, label: 'Иванов' });
    expect(result[0].days).toHaveLength(14);
    expect(result[0].days[0]).toMatchObject({
      normHours: 90,
      startWorkloadMinutes: 90,
      deltaTime: 0
    });
    expect(result[0].days[0].workdayMinutes).toBeUndefined();
    expect(
      addExecutorBoardTaskWorkload(
        [],
        [{ ...task, columnStatus: 'completed' }],
        31
      )
    ).toEqual([]);
    expect(
      addExecutorBoardTaskWorkload([], [task], 32)[0].days[0].normHours
    ).toBe(90);
  });

  it('searches title and plain description and includes the entire final calendar day', () => {
    expect(
      getExecutorBoardTaskRows(tasks, 'РАЗМЕРЫ', null, null).map(row => row.id)
    ).toEqual([15]);
    expect(getExecutorBoardTaskRows(tasks, 'не найдено', null, null)).toEqual(
      []
    );
    const start = {
      start: new Date('2026-10-21T00:00:00'),
      end: new Date('2026-10-21T00:00:00')
    };
    const ready = { start: null, end: new Date('2026-10-22T00:00:00') };
    expect(
      getExecutorBoardTaskRows(tasks, '', start, ready).map(row => row.id)
    ).toEqual([15]);
    expect(ready.end.getHours()).toBe(0);
    expect(
      getExecutorBoardTaskRows(tasks, '', null, {
        start: new Date('2026-10-23'),
        end: null
      })
    ).toEqual([]);
  });
});
