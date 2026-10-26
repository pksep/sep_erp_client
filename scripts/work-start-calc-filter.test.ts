import { describe, expect, it, mock } from 'bun:test';
import { reactive } from 'vue';
import {
  CreateProductionTaskUserExcelExportSchema,
  ExcelExportReportType,
  GetProductionTaskByUserDtoZod,
  WorkStartCalcType,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';
import type { LocationQueryRaw } from 'vue-router';
import {
  hasNonAutomaticWorkStart,
  getWorkStartCalcTypeFilters,
  includesBoardTasksByCalcType,
  parseWorkStartCalcTypeSelection
} from '../src/utils/work-start-calc-filter';

const route = reactive({
  name: 'task-by-equipment',
  params: { equipmentId: '71' },
  query: {
    automaticStartDate: '2026-10-21',
    workStartCalcType: 'automatic'
  } as LocationQueryRaw
});

mock.module('vue-router', () => ({
  useRoute: (): typeof route => route,
  useRouter: (): {
    replace: (location: { query: LocationQueryRaw }) => Promise<void>;
  } => ({
    /** Эмулирует завершённый переход, сохраняя реактивное состояние настоящего фильтра. */
    replace: async (location: { query: LocationQueryRaw }): Promise<void> => {
      route.query = location.query;
    }
  })
}));

const { useWorkStartCalcFilter } = await import(
  '../src/views/Production/ProductionTask/extensions/use-work-start-calc-filter'
);

describe('calculation filters in production tables', () => {
  it.each([
    { selection: undefined },
    { selection: null },
    { selection: '' },
    { selection: ['invalid'] }
  ])(
    'sends a valid all filter when the URL selection is absent or unsupported: %j',
    ({ selection }): void => {
      // Проверяем JSON запроса: undefined внутри массива превращается в null.
      const payload = JSON.parse(
        JSON.stringify({
          userId: 60,
          taskId: null,
          workStartCalcTypeFilter: getWorkStartCalcTypeFilters(
            parseWorkStartCalcTypeSelection(selection)
          )
        })
      );

      expect(payload.workStartCalcTypeFilter).toEqual(['all']);
      expect(
        GetProductionTaskByUserDtoZod.parse(payload).workStartCalcTypeFilter
      ).toEqual(['all']);
    }
  );

  it('ships the grouped filter in the installed shared contract', (): void => {
    // Сравниваем с wire-значением, чтобы отсутствующий enum не маскировался undefined.
    expect(WorkStartCalcTypeFilter.other).toBe('other');
    expect(
      GetProductionTaskByUserDtoZod.parse({
        userId: 60,
        workStartCalcTypeFilter: ['other']
      }).workStartCalcTypeFilter
    ).toEqual(['other']);
  });

  it('highlights nonautomatic operations and manual starts without guessing missing types', (): void => {
    for (const calcType of Object.values(WorkStartCalcType)) {
      expect(hasNonAutomaticWorkStart(calcType)).toBe(
        calcType !== WorkStartCalcType.automatic
      );
    }

    // Ручное начало подсвечивается даже у автоматической операции и её отдельной доли.
    expect(hasNonAutomaticWorkStart(WorkStartCalcType.automatic, true)).toBe(
      true
    );
    expect(hasNonAutomaticWorkStart(WorkStartCalcType.automatic, false)).toBe(
      false
    );
    expect(hasNonAutomaticWorkStart(undefined, true)).toBe(true);
    expect(hasNonAutomaticWorkStart(undefined)).toBe(false);
    expect(hasNonAutomaticWorkStart(null)).toBe(false);
    expect(hasNonAutomaticWorkStart('')).toBe(false);
  });

  it('keeps independent sections and date filters across selection, clearing and browser history', async (): Promise<void> => {
    const main = useWorkStartCalcFilter('workStartCalcType', true);
    const assemblies = useWorkStartCalcFilter('cbedWorkStartCalcType');

    expect(main.selection.value).toBe(WorkStartCalcTypeFilter.automatic);
    expect(assemblies.selection.value).toBe(WorkStartCalcTypeFilter.all);

    assemblies.selection.value = WorkStartCalcTypeFilter.other;
    await Promise.resolve();

    expect(route.query.automaticStartDate).toBe('2026-10-21');
    expect(main.filters.value).toEqual([WorkStartCalcTypeFilter.automatic]);
    expect(assemblies.filters.value).toEqual([WorkStartCalcTypeFilter.other]);

    // Тот же контракт принимает серверный экспорт без обхода фильтрации на клиенте.
    const request = CreateProductionTaskUserExcelExportSchema.parse({
      reportType: ExcelExportReportType.productionTaskUserList,
      columns: ['number'],
      filters: { userId: 71, workStartCalcTypeFilter: assemblies.filters.value }
    });
    expect(request.filters.workStartCalcTypeFilter).toEqual(
      assemblies.filters.value
    );

    main.selection.value = WorkStartCalcTypeFilter.all;
    await Promise.resolve();
    expect(route.query.workStartCalcType).toBeUndefined();
    expect(assemblies.selection.value).toBe(WorkStartCalcTypeFilter.other);

    // Доски сохраняются в URL отдельно; в производственный API не уходит UI-значение.
    main.selection.value = 'board';
    await Promise.resolve();
    expect(route.query.workStartCalcType).toBe('board');
    expect(main.selection.value).toBe('board');
    expect(main.filters.value).toEqual([WorkStartCalcTypeFilter.all]);
    expect(assemblies.filters.value).toEqual([WorkStartCalcTypeFilter.other]);

    // Возврат браузера и неподдерживаемая ссылка не оставляют устаревший фильтр.
    route.query = {
      workStartCalcType: 'automatic',
      cbedWorkStartCalcType: ['invalid']
    };
    expect(main.selection.value).toBe(WorkStartCalcTypeFilter.automatic);
    expect(assemblies.selection.value).toBe(WorkStartCalcTypeFilter.all);
  });

  it('accepts the grouped filter and limits Board selection to the executor', (): void => {
    expect(parseWorkStartCalcTypeSelection('board', true)).toBe('board');
    expect(parseWorkStartCalcTypeSelection('board')).toBe(
      WorkStartCalcTypeFilter.all
    );
    expect(parseWorkStartCalcTypeSelection('other', true)).toBe(
      WorkStartCalcTypeFilter.other
    );
    expect(parseWorkStartCalcTypeSelection('byPrevOperation')).toBe(
      WorkStartCalcTypeFilter.other
    );
    expect(parseWorkStartCalcTypeSelection('byNextOperation')).toBe(
      WorkStartCalcTypeFilter.other
    );
  });

  it('includes Board tasks only in all and board calculation types', (): void => {
    expect(includesBoardTasksByCalcType(WorkStartCalcTypeFilter.all)).toBe(
      true
    );
    expect(includesBoardTasksByCalcType('board')).toBe(true);
    expect(
      includesBoardTasksByCalcType(WorkStartCalcTypeFilter.automatic)
    ).toBe(false);
    expect(includesBoardTasksByCalcType(WorkStartCalcTypeFilter.other)).toBe(
      false
    );
  });
});
