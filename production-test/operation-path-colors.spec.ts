import { describe, expect, it } from 'vitest';
import { WorkStartCalcType } from '@pksep/zod-shared';
import {
  getOperationPathWorkStartBorderClass,
  hasNonAutomaticWorkStart
} from '@/utils/work-start-calc-filter';

describe('Обводка начала работ по легенде производственного пути', () => {
  it('выделяет ручное положение жёлтым, сохраняя автоматический тип расчёта', (): void => {
    expect(
      getOperationPathWorkStartBorderClass(
        WorkStartCalcType.automatic,
        false,
        true
      )
    ).toBe('operation-path-work-start--other');
    expect(hasNonAutomaticWorkStart(WorkStartCalcType.automatic, false)).toBe(
      false
    );
    // Сброс отметки возвращает прежнюю фиолетовую рамку.
    expect(
      getOperationPathWorkStartBorderClass(
        WorkStartCalcType.automatic,
        false,
        false
      )
    ).toBe('operation-path-work-start--automatic');
  });
  it('относит только автоматический расчёт без ручного начала к фиолетовой обводке', (): void => {
    expect(
      getOperationPathWorkStartBorderClass(WorkStartCalcType.automatic)
    ).toBe('operation-path-work-start--automatic');
    expect(
      getOperationPathWorkStartBorderClass(WorkStartCalcType.automatic, true)
    ).toBe('operation-path-work-start--other');
  });

  it.each([
    WorkStartCalcType.byStockOrderDate,
    WorkStartCalcType.byDeficitChildren,
    WorkStartCalcType.prevOperationReadinessDate,
    WorkStartCalcType.nextOperationWorkStart
  ])('относит %s к оранжевой обводке', (type): void => {
    expect(getOperationPathWorkStartBorderClass(type)).toBe(
      'operation-path-work-start--other'
    );
  });

  it.each([null, undefined, '', 'unknown'])(
    'не угадывает цвет при неподдерживаемом типе %s',
    (type): void => {
      expect(getOperationPathWorkStartBorderClass(type)).toBe('');
    }
  );
});
