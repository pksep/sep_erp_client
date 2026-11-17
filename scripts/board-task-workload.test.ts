import { describe, expect, it } from 'bun:test';
import { addBoardTaskWorkload } from '../src/components/ProductionTask/Workload/extension/board-task-workload';
import type { IWorkloadItem } from '../src/components/ProductionTask/Workload/interface';
import type { IExecutorWorkloadTask } from '../src/components/ProductionTask/Workload/interface/board-task-workload';

const dates = ['2026-11-06', '2026-11-07'];
const items: IWorkloadItem[] = [
  {
    executer: { id: 71, label: 'Грибовский' },
    operations: [{ typeOperationId: 1, operationName: 'Сборка', isDebt: true }],
    days: [
      {
        workDate: dates[0],
        normHours: 30,
        startWorkloadMinutes: 15,
        deltaTime: -20,
        workdayMinutes: 480,
        hasReadinessDelay: true,
        datesToCheck: []
      }
    ]
  },
  { executer: { id: 72, label: 'Второй' }, operations: [], days: [] }
];
const task: IExecutorWorkloadTask = {
  executorId: 71,
  taskId: 10,
  projectId: 2,
  projectName: 'Проект',
  startDate: '2026-11-06T09:00:00',
  dueDate: '2026-11-07T18:00:00',
  timeNormMinutes: 60
};

describe('Board task workload in the large executor table', () => {
  it('adds one hour by start and due days, preserving PZ operations, shifts and delta', () => {
    const result = addBoardTaskWorkload(items, [task], dates);
    expect(result[0].days[0]).toMatchObject({
      normHours: 30,
      startWorkloadMinutes: 75,
      deltaTime: -20,
      workdayMinutes: 480,
      hasReadinessDelay: true
    });
    expect(result[0].days[1]).toMatchObject({
      normHours: 60,
      startWorkloadMinutes: 0
    });
    expect(result[0].operations).toEqual(items[0].operations);
    expect(items[0].days[0].startWorkloadMinutes).toBe(15);
    expect(addBoardTaskWorkload(items, [task], dates)).toEqual(result);
  });

  it('counts every task once per executor and every project once, even with duplicate facts', () => {
    const result = addBoardTaskWorkload(
      items,
      [task, task, { ...task, taskId: 11 }, { ...task, executorId: 72 }],
      dates
    );
    expect(result[0].days[1].normHours).toBe(120);
    expect(result[1].days[1].normHours).toBe(60);
    expect(result[0].projects).toEqual([
      { projectId: 2, projectName: 'Проект', isDebt: false }
    ]);
    expect(result[1].projects).toEqual(result[0].projects);
  });

  it('marks a unique project as indebted for any assigned task, even without a time norm', () => {
    for (const tasks of [
      [task, { ...task, taskId: 11, isDebt: true, timeNormMinutes: null }],
      [{ ...task, taskId: 11, isDebt: true, timeNormMinutes: null }, task]
    ]) {
      const result = addBoardTaskWorkload(items, tasks, dates);
      expect(result[0].projects).toEqual([
        { projectId: 2, projectName: 'Проект', isDebt: true }
      ]);
      expect(result[1].projects).toEqual([]);
      expect(result[0].operations).toEqual(items[0].operations);
      expect(result[0].days[1].normHours).toBe(60);
    }
  });

  it('uses local calendar days, limits the page, and supports tasks without a due date', () => {
    const result = addBoardTaskWorkload(
      items,
      [
        { ...task, dueDate: null },
        {
          ...task,
          taskId: 11,
          startDate: '2026-11-05T23:59:59',
          dueDate: '2026-11-08T00:00:00'
        }
      ],
      dates
    );
    expect(result[0].days.map(day => day.workDate)).toEqual(dates);
    expect(result[0].days[0].startWorkloadMinutes).toBe(75);
    expect(result[0].days[1].normHours).toBe(0);
  });
});
