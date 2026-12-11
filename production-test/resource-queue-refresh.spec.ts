import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { IzdType, StockOrderType } from '@pksep/zod-shared';
import useTaskByUserTable from '@/views/Production/ProductionTask/extensions/use-task-by-user-table';
import useTaskByEquipmentTable from '@/views/Production/ProductionTask/extensions/use-task-by-equipment-table';

const api = vi.hoisted(() => ({ read: vi.fn(), saveEquipment: vi.fn() }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchGetTaskByUser: api.read,
    fetchGetTaskByEquipment: api.read,
    fetchSetEquipmentToProductionTaskItem: api.saveEquipment
  })
}));

vi.mock('vue-router', () => ({
  useRoute: (): object => ({
    params: { userId: '12', equipmentId: '12', taskId: 'null' }
  })
}));

vi.mock('@/extensions/filters/use-filter', () => ({
  default: (): object => ({ setQueries: vi.fn() })
}));

const fixture = {
  user: { id: 12, login: 'Исполнитель' },
  equipment: { id: 12, name: 'Оборудование' },
  count: 100,
  totalData: { totalRemaining: 10 },
  positions: [
    {
      productionItemId: 1,
      productionEntityId: 1,
      productionTaskId: 1,
      operationPositionId: 1,
      operationPostionsId: 1,
      workStartReadinessDelay: -62,
      assignmentId: null,
      entityType: IzdType.cbed,
      operationPosType: StockOrderType.ass,
      entity: { id: 1, name: 'old' },
      mainEntity: { id: 1, name: 'old' },
      myQuantity: 1,
      remainingByProductionTask: 1,
      metalloworkingTime: 0,
      assembleTime: 0
    }
  ]
};

/** Возвращает различимые страницы через настоящие преобразователи строк. */
const response = (page = 0, version = 'old'): typeof fixture => ({
  ...fixture,
  positions: fixture.positions.map(item => ({
    ...item,
    productionItemId: page + 1,
    productionEntityId: page + 1,
    operationPositionId: page + 1,
    operationPostionsId: page + 1,
    entity: { id: page + 1, name: `${version}-${page}` },
    mainEntity: { id: page + 1, name: `${version}-${page}` }
  }))
});

enableAutoUnmount(afterEach);

describe.each(['user', 'equipment'])(
  'Фоновое обновление приоритетов: %s',
  kind => {
    let table:
      | ReturnType<typeof useTaskByUserTable>
      | ReturnType<typeof useTaskByEquipmentTable>;

    beforeEach(async (): Promise<void> => {
      vi.clearAllMocks();
      api.read.mockImplementation(
        async ({ page }: { page: number }): Promise<typeof fixture> =>
          response(page)
      );

      mount(
        defineComponent({
          setup(): () => ReturnType<typeof h> {
            const options = {
              filters: {
                isShowCbed: false,
                queryStartDateKey: 'start',
                queryEndDateKey: 'end',
                querySearchKey: 'q',
                queryReadyStartDateKey: 'readyStart',
                queryReadyEndDateKey: 'readyEnd'
              }
            };

            table =
              kind === 'user'
                ? useTaskByUserTable(options)
                : useTaskByEquipmentTable(options);

            return (): ReturnType<typeof h> => h('div');
          }
        })
      );

      await table.reload(12);
    });

    /** Считывает видимые имена независимо от формата таблицы ресурса. */
    const names = (): (string | undefined)[] =>
      ('positions' in table.state
        ? table.state.positions
        : table.state.tasks
      ).map(item => item.name);

    /** Запускает штатную бесконечную пагинацию из прокрученного контейнера. */
    const paginate = async (): Promise<void> => {
      const scroll = document.createElement('div');
      scroll.className = 'scroll-wrapper__slot';
      document.body.append(scroll);
      Object.defineProperties(scroll, {
        scrollHeight: { value: 1000 },
        clientHeight: { value: 500 }
      });
      scroll.scrollTop = 500;
      const event = new Event('scroll');
      scroll.addEventListener('scroll', table.callPagination);
      scroll.dispatchEvent(event);
      await flushPromises();
      scroll.remove();
    };

    it('подставляет округлённые часы из серверных минут, сохраняя отображение столбца', async (): Promise<void> => {
      const rows =
        'positions' in table.state ? table.state.positions : table.state.tasks;

      expect(rows[0].initialAdditionalHours).toBe(1.04);
      // Столбец подписан «чч:мм»: -62 минуты отображаются как -01:02.
      expect(rows[0].workStartReadinessDelay).toBe('-01:02');
      for (const delay of [0, 61, null]) {
        api.read.mockResolvedValueOnce({
          ...response(),
          positions: response().positions.map(item => ({
            ...item,
            workStartReadinessDelay: delay
          }))
        });
        await table.reload(12);
        const updated =
          'positions' in table.state
            ? table.state.positions
            : table.state.tasks;

        expect(updated[0].initialAdditionalHours).toBeUndefined();
      }
    });

    it('сохраняет строки и все подгруженные страницы до полного обновления', async (): Promise<void> => {
      await paginate();
      expect(names()).toEqual(['old-0', 'old-1']);
      expect(table.state.page).toBe(1);

      let finishFirst!: (value: typeof fixture) => void;
      let finishSecond!: (value: typeof fixture) => void;
      api.read.mockImplementationOnce(
        (): Promise<typeof fixture> =>
          new Promise(resolve => {
            finishFirst = resolve;
          })
      );
      api.read.mockImplementationOnce(
        (): Promise<typeof fixture> =>
          new Promise(resolve => {
            finishSecond = resolve;
          })
      );

      const refresh = table.reload(12, true);
      expect(table.state.loader).toBe(false);
      expect(names()).toEqual(['old-0', 'old-1']);
      finishSecond(response(1, 'new'));
      await flushPromises();
      expect(names()).toEqual(['old-0', 'old-1']);
      finishFirst(response(0, 'new'));
      await refresh;

      expect(names()).toEqual(['new-0', 'new-1']);
      expect(table.state.page).toBe(1);
      expect(table.state.itemsCount).toBe(100);
      expect(table.state.totalInfo.remaining).toBe(10);
    });

    it('при ошибке одной страницы сохраняет прежнюю таблицу и пагинацию', async (): Promise<void> => {
      await paginate();
      api.read.mockResolvedValueOnce(response(0, 'new'));
      api.read.mockRejectedValueOnce(new Error('Сеть недоступна'));

      await expect(table.reload(12, true)).rejects.toThrow('Сеть недоступна');

      expect(names()).toEqual(['old-0', 'old-1']);
      expect(table.state.page).toBe(1);
      expect(table.state.loader).toBe(false);
    });

    if (kind === 'equipment') {
      it('переназначает оборудование без очистки подгруженных страниц', async (): Promise<void> => {
        await paginate();
        api.saveEquipment.mockResolvedValue(undefined);
        let finish!: () => void;
        const pending = new Promise<void>(resolve => {
          finish = resolve;
        });
        api.read.mockImplementation(
          async ({ page }): Promise<typeof fixture> => {
            await pending;

            return response(page, 'updated');
          }
        );
        const refresh = (
          table as ReturnType<typeof useTaskByEquipmentTable>
        ).changeEquipment(1, 99);
        await flushPromises();
        expect(api.saveEquipment).toHaveBeenCalledWith(1, 99, undefined);
        expect(table.state.loader).toBe(false);
        expect(table.state.page).toBe(1);
        expect(names()).toEqual(['old-0', 'old-1']);
        finish();
        await refresh;
        expect(names()).toEqual(['updated-0', 'updated-1']);
        expect(table.state.page).toBe(1);
      });
    }

    it('не заменяет новый поиск запоздавшим фоновым ответом', async (): Promise<void> => {
      let finish!: (value: typeof fixture) => void;
      api.read.mockImplementationOnce(
        (): Promise<typeof fixture> =>
          new Promise(resolve => {
            finish = resolve;
          })
      );
      const refresh = table.reload(12, true);
      api.read.mockResolvedValueOnce(response(0, 'search'));
      await table.handleSearch('новый поиск');
      finish(response(0, 'obsolete'));
      await refresh;

      expect(names()).toEqual(['search-0']);
      expect(table.state.searchString).toBe('новый поиск');
    });

    it('после сброса страницы не применяет незавершённое обновление', async (): Promise<void> => {
      let finish!: (value: typeof fixture) => void;
      api.read.mockImplementationOnce(
        (): Promise<typeof fixture> =>
          new Promise(resolve => {
            finish = resolve;
          })
      );
      const refresh = table.reload(12, true);
      table.reset();
      finish(response(0, 'obsolete'));
      await refresh;

      expect(names()).toEqual([]);
      expect(table.state.loader).toBe(false);
    });

    it('обычная загрузка фильтра сохраняет сброс на первую страницу', async (): Promise<void> => {
      await paginate();
      await table.reload(12);

      expect(names()).toEqual(['old-0']);
      expect(table.state.page).toBe(0);
    });
  }
);
