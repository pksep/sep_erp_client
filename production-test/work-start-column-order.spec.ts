import { describe, expect, it } from 'vitest';
import { tablesEnumConfig as field } from '@pksep/zod-shared';
import { orderWorkStartColumns } from '@/utils/table/order-work-start-columns';

describe('Порядок столбцов начала работ в сохранённых настройках', () => {
  it('исправляет старый порядок онлайн-табло и сохраняет остальные столбцы', (): void => {
    const saved = [
      field.name,
      field.workStartReadinessDelay,
      field.startTime,
      field.calculatedStartTimeDelay,
      field.calculateNeedsTime
    ];

    const ordered = orderWorkStartColumns(saved, column => column);

    expect(ordered).toEqual([
      field.name,
      field.startTime,
      field.workStartReadinessDelay,
      field.calculatedStartTimeDelay,
      field.calculateNeedsTime
    ]);
    expect(saved[1]).toBe(field.workStartReadinessDelay);
    expect(orderWorkStartColumns(ordered, column => column)).toEqual(ordered);
  });

  it('ставит добавленную в конец старого конфига просрочку после начала работ', (): void => {
    const columns = [
      field.number,
      field.startTime,
      field.name,
      field.calculatedStartTimeDelay,
      field.calculateNeedsTime,
      field.workStartReadinessDelay
    ];

    expect(orderWorkStartColumns(columns, column => column)).toEqual([
      field.number,
      field.startTime,
      field.workStartReadinessDelay,
      field.calculatedStartTimeDelay,
      field.name,
      field.calculateNeedsTime
    ]);
  });

  it('сохраняет скрытие и описания колонок при исправлении порядка настроек', (): void => {
    const settings = [
      { field: field.name, isShow: true, label: 'Наименование' },
      {
        field: field.workStartReadinessDelay,
        isShow: false,
        label: 'Готовность'
      },
      { field: field.calculateNeedsTime, isShow: true, label: 'Изготовление' },
      { field: field.startTime, isShow: true, label: 'Начало работ' },
      {
        field: field.calculatedStartTimeDelay,
        isShow: true,
        label: 'Просрочка'
      }
    ];

    const ordered = orderWorkStartColumns(settings, column => column.field);

    expect(ordered).toEqual([
      settings[0],
      settings[3],
      settings[1],
      settings[4],
      settings[2]
    ]);
    expect(ordered[2]).toBe(settings[1]);
    expect(
      ordered.filter(column => column.isShow).map(column => column.field)
    ).toEqual([
      field.name,
      field.startTime,
      field.calculatedStartTimeDelay,
      field.calculateNeedsTime
    ]);
  });

  it('учитывает необязательную просрочку начала работ и не добавляет отсутствующие поля', (): void => {
    expect(
      orderWorkStartColumns(
        [
          field.name,
          field.calculatedStartTimeDelay,
          field.startTimeDelay,
          field.workStartReadinessDelay
        ],
        column => column
      )
    ).toEqual([
      field.name,
      field.workStartReadinessDelay,
      field.startTimeDelay,
      field.calculatedStartTimeDelay
    ]);
    expect(orderWorkStartColumns([field.name], column => column)).toEqual([
      field.name
    ]);
    expect(orderWorkStartColumns([], column => column)).toEqual([]);
  });
});
