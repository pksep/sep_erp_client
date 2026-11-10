import { describe, expect, it } from 'vitest';
import { WorkStartCalcType } from '@pksep/zod-shared';
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';

describe('Обводка начала работ по легенде производственного пути', () => {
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
