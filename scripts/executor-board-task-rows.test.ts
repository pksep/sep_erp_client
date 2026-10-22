import { describe, expect, it } from 'bun:test';
import { tablesEnumConfig } from '@pksep/zod-shared';
import type { IExecutorBoardTask } from '../src/views/Production/ProductionTask/interface/executor-board-tasks';

// Локализация форматирования дат использует язык документа и в изолированном тесте.
await import('vue');
Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: { documentElement: { lang: 'ru' } }
});
const { getExecutorBoardTaskRows } = await import(
  '../src/views/Production/ProductionTask/utils/executor-board-task-rows'
);
// Сам маппинг далее использует предусмотренный утилитой режим без DOM.
Reflect.deleteProperty(globalThis, 'document');

const tasks: IExecutorBoardTask[] = [
  {
    id: 15,
    projectId: 3,
    title: 'Проверить чертёж',
    description: '<p>Согласовать размеры</p>',
    startDate: '2026-10-21T23:00:00',
    dueDate: '2026-10-22T23:59:59',
    assignees: [{ userId: 7, user: { login: 'Иванов' } }]
  },
  {
    id: 16,
    title: 'Без срока',
    assignees: []
  }
];

describe('Board tasks in executor production table', () => {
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
    expect(rows[0].taskLocation).toBe(
      '/projects?view=main&taskProject=3&task=15'
    );
    expect(rows[0].cells[tablesEnumConfig.entityType]).toBe('ДЗ');
    expect(
      rows[0].cells[tablesEnumConfig.productionTaskDueDate]
    ).toBeUndefined();
    expect(
      rows[0].cells[tablesEnumConfig.calculatedCreateTime]
    ).toBeUndefined();
    expect(rows[0].cells[tablesEnumConfig.startTime]).toBe('21.10.2026');
    expect(
      rows[0].cells[tablesEnumConfig.entityCalculatedCreateTimeColumn]
    ).toBe('22.10.2026 23:59');
    expect(
      rows[1].cells[tablesEnumConfig.productionTaskDueDate]
    ).toBeUndefined();
    expect(rows[1].cells[tablesEnumConfig.startTime]).toBe('-');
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
