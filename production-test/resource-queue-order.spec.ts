import { describe, expect, it } from 'vitest';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import {
  applyResourceQueueOrder,
  isSameResourceQueueRef
} from '@/components/ProductionTask/utils/resource-queue-order';

describe('мгновенный порядок строк производственной очереди', (): void => {
  const refs: ResourceQueueRef[] = [
    { operationPositionId: 11, assignmentId: null },
    { taskId: 11, assignmentId: null },
    { operationPositionId: 11, assignmentId: 7 },
    { operationPositionId: 12, assignmentId: null }
  ];

  it('различает основную операцию, её долю и задачу с тем же числом ID', (): void => {
    expect(isSameResourceQueueRef(refs[0], refs[1])).toBe(false);
    expect(isSameResourceQueueRef(refs[0], refs[2])).toBe(false);
    expect(isSameResourceQueueRef(refs[0], { ...refs[0] })).toBe(true);
  });

  it('переставляет смешанные строки без изменения входных данных и объектов ячеек', (): void => {
    const order = [refs[1], refs[3], refs[2], refs[0]];
    const rows = refs.map((ref, index) => ({ ref, quantity: index + 1 }));
    const result = applyResourceQueueOrder(rows, order, row => row.ref);

    expect(result.map(row => row.ref)).toEqual(order);
    expect(result[3]).toBe(rows[0]);
    expect(rows.map(row => row.quantity)).toEqual([1, 2, 3, 4]);
    expect(rows.map(row => row.ref)).toEqual(refs);
  });

  it('сохраняет порядок при повторном и уже пересчитанном ответе со свежими значениями', (): void => {
    const order = [refs[3], refs[1], refs[0], refs[2]];
    const updated = refs.map(ref => ({ ref, name: 'Новое значение' }));
    const first = applyResourceQueueOrder(updated, order, row => row.ref);
    const second = applyResourceQueueOrder(first, order, row => row.ref);

    expect(second).toEqual(first);
    expect(second.map(row => row.ref)).toEqual(order);
    expect(second.every(row => row.name === 'Новое значение')).toBe(true);
  });

  it('не добавляет отфильтрованные работы и сохраняет места новых строк пагинации', (): void => {
    const order = [refs[3], refs[2], refs[0]];
    const rows = [refs[0], refs[1], refs[3]];

    expect(applyResourceQueueOrder(rows, order, row => row)).toEqual([
      refs[3],
      refs[1],
      refs[0]
    ]);
    expect(applyResourceQueueOrder(rows, null, row => row)).toBe(rows);
  });
});
