import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import {
  EnumExclusionType,
  IzdType,
  WorkStartCalcType
} from '@pksep/zod-shared';
import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import type { IOperationPathTaskOperation } from '@/components/Sclad/interfaces/interfaces';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

const api = vi.hoisted(() => ({
  save: vi.fn().mockResolvedValue(undefined),
  exclusions: vi.fn()
}));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({ fetchSetOperationPositionStartTime: api.save })
}));
vi.mock('@/api/exception', () => ({
  default: (): object => ({
    fetchExceptionPagination: api.exclusions
  })
}));
vi.mock('@/stores/marks', () => ({
  useMarkStore: (): object => ({ fetchBanMarks: vi.fn() })
}));
vi.mock('@/stores/techprocess', () => ({
  useTechProcess: (): object => ({ fetchTechProcess: vi.fn() })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: (): object => ({
    canRequirement: (): boolean => true,
    $subscribe: vi.fn(() => vi.fn())
  })
}));
vi.mock('@/components/Sclad/ModalMark.vue', () => ({
  default: {
    name: 'ModalMark',
    props: { markId: Number, open: Boolean },
    template: '<div />'
  }
}));
vi.mock('@/components/Production/ModalOneProductionTaskNew.vue', () => ({
  default: { template: '<div />' }
}));

enableAutoUnmount(afterEach);

beforeEach((): void => {
  // Каждый путь начинает загрузку с независимого списка исключений.
  api.exclusions.mockReset().mockResolvedValue({ rows: [], count: 0 });
});

/** Смешанные общие значения намеренно отличаются от обеих долей. */
const operation = (): IOperationPathTaskOperation => ({
  id: 10,
  idx: 2,
  name: 26,
  full_name: 'Сборка',
  ban: false,
  preTime: 0,
  helperTime: 0,
  mainTime: 20,
  generalCountTime: '',
  description: '',
  instrumentList: '',
  instrumentID: null,
  instrumentMerList: '',
  instrumentMerID: null,
  instrumentOsnList: '',
  instrumentOsnID: null,
  eqList: '',
  eqID: null,
  tOperationId: 26,
  tech_process_id: 3,
  workStartCalcType: WorkStartCalcType.automatic,
  operationPositionId: 71,
  isRelevance: true,
  isManualStartTime: true,
  userLogin: 'Общий исполнитель',
  equipmentName: 'Общее оборудование',
  countCreated: 99,
  startTime: '2026-10-29T07:00:00Z',
  startTimeAssignments: [
    {
      id: 81,
      quantity: 2,
      countCreated: 1,
      userId: 17,
      userLogin: 'Первый',
      equipmentId: 27,
      equipmentName: 'Станок 1',
      startTime: '2026-10-29T08:00:00Z',
      calculatedStartTime: '2026-10-29T07:30:00Z',
      calculateNeedsTime: '2026-10-29T08:40:00Z',
      workStartReadinessDelay: -60,
      calculatedStartTimeDelay: -30,
      isManualStartTime: false,
      isRelevant: true
    },
    {
      id: 82,
      quantity: 3,
      countCreated: 0,
      userId: 18,
      userLogin: 'Второй',
      equipmentId: 28,
      equipmentName: 'Станок 2',
      startTime: '2026-10-29T09:00:00Z',
      calculatedStartTime: null,
      calculateNeedsTime: '2026-10-29T10:00:00Z',
      workStartReadinessDelay: -120,
      calculatedStartTimeDelay: null,
      isManualStartTime: true,
      isRelevant: true
    }
  ]
});

/** Монтирует реальную таблицу, ресурсы и календарь без обращения к ERP. */
const mountPath = (
  value = operation(),
  isAssembly = true,
  entityType = isAssembly ? IzdType.cbed : IzdType.detal
): ReturnType<typeof mount> =>
  mount(OperationPathInfo, {
    props: {
      tp: {
        id: 3,
        operations: [
          {
            ...value,
            productionTaskMarks: [
              {
                id: 91,
                kol: 1,
                quantity_shipped: 0,
                date_build: '2026-10-29',
                description: '',
                production_task_id: 9,
                user: { login: 'Автор отметки' }
              }
            ]
          }
        ]
      },
      izdeles: {
        id: 2,
        kolvo_shipments: 5,
        kolvo_create: 0,
        [entityType]: { id: 4, production_ordered: 5 }
      },
      productionTaskId: 9,
      productionTaskQuantity: 5,
      isAssembly
    },
    global: {
      plugins: [
        createRouter({
          history: createMemoryHistory(),
          routes: [
            { path: '/', component: { template: '<div />' } },
            {
              path: '/user/:userId/:taskId',
              name: 'task-by-user',
              component: { template: '<div />' }
            },
            {
              path: '/equipment/:equipmentId/:taskId',
              name: 'task-by-equipment',
              component: { template: '<div />' }
            }
          ]
        })
      ],
      directives: { 'number-colored': {} },
      stubs: { teleport: true, MiniLoader: true }
    }
  });

describe('Строки назначений основного производственного пути', () => {
  it.each([IzdType.detal, IzdType.cbed, IzdType.product])(
    'показывает 100% оставшихся 10 шт. после прихода 15 из 25: %s',
    async (entityType): Promise<void> => {
      const wrapper = mountPath(
        { ...operation(), startTimeAssignments: [] },
        entityType !== IzdType.detal,
        entityType
      );
      const completedOperation = {
        ...operation(),
        startTimeAssignments: [],
        marks: [
          { id: 91, kol: 25, quantity_shipped: 15, brak: false, ban: false },
          { id: 92, kol: 99, quantity_shipped: 0, brak: true, ban: false },
          { id: 93, kol: 99, quantity_shipped: 0, brak: false, ban: true }
        ]
      };
      await wrapper.setProps({
        productionTaskId: null,
        productionTaskQuantity: 10,
        izdeles: {
          id: 2,
          kolvo_shipments: 25,
          kolvo_create: 15,
          [entityType]: { id: 4, production_ordered: 10 }
        },
        tp: { id: 3, operations: [completedOperation] }
      });
      await flushPromises();
      expect(
        wrapper.get('[data-testid="OperationPathInfo-Tbody-Status"]').text()
      ).toContain('100%');
      expect(
        wrapper.get('[data-testid="OperationPathInfo-tbodysdelano-sh"]').text()
      ).toBe('10');
      expect(
        wrapper.get('[data-testid="OperationPathInfo-Tbody-MakeSh"]').text()
      ).toBe('0');
    }
  );

  it.each([IzdType.detal, IzdType.cbed, IzdType.product])(
    'открывает задания ресурсов с поиском по сущности %s и учитывает исключения',
    async (entityType): Promise<void> => {
      // Исключение обозначения находится на второй странице; артикул не влияет на поиск.
      api.exclusions
        .mockResolvedValueOnce({
          rows: [
            { exclusionType: EnumExclusionType.article, exclusion: 'АРТ-1' }
          ],
          count: 2
        })
        .mockResolvedValueOnce({
          rows: [
            {
              exclusionType: EnumExclusionType.disignation,
              exclusion: 'Б/Ч'
            }
          ],
          count: 2
        });

      const wrapper = mountPath(
        operation(),
        entityType !== IzdType.detal,
        entityType
      );
      await wrapper.setProps({
        izdeles: {
          id: 2,
          kolvo_shipments: 5,
          kolvo_create: 0,
          [entityType]: { id: 4, name: 'Корпус & крышка', designation: 'Д-123' }
        }
      });
      await flushPromises();
      expect(api.exclusions).toHaveBeenCalledWith({ entityType, page: 0 });
      expect(api.exclusions).toHaveBeenCalledWith({ entityType, page: 1 });

      const open = vi.spyOn(window, 'open').mockReturnValue(null);

      try {
        // Повторное использование окна должно обновлять поиск без смены типа сущности.
        for (const designation of [
          'Д-123',
          undefined,
          '',
          '   ',
          'Б/Ч',
          'АРТ-1'
        ]) {
          await wrapper.setProps({
            izdeles: {
              ...wrapper.props('izdeles'),
              [entityType]: { id: 4, name: 'Корпус & крышка', designation }
            }
          });
          const expectedSearch =
            !designation?.trim() || designation === 'Б/Ч'
              ? 'Корпус & крышка'
              : designation;

          // Каждая доля открывает собственных исполнителя и оборудование в новой вкладке.
          for (const [index, button] of wrapper
            .findAll('.operation-path-resource__name')
            .entries()) {
            await button.trigger('click');
            const [path, target] = open.mock.lastCall!;
            const url = new URL(String(path), 'http://localhost');
            const assignment =
              operation().startTimeAssignments![Math.floor(index / 2)];
            const isEquipment = index % 2 === 1;
            expect(url.pathname).toBe(
              isEquipment
                ? `/equipment/${assignment.equipmentId}/null`
                : `/user/${assignment.userId}/null`
            );
            expect(Object.fromEntries(url.searchParams)).toEqual({
              q: expectedSearch,
              qAutomatic: expectedSearch,
              qOperations: expectedSearch
            });
            expect(target).toBe('_blank');
          }
        }
      } finally {
        open.mockRestore();
      }
    }
  );

  it.each([true, false])(
    'связывает данные каждой доли в одной строке (сборка: %s)',
    async (isAssembly): Promise<void> => {
      const value = operation();
      const wrapper = mountPath(value, isAssembly);
      await flushPromises();
      const rows = wrapper.findAll('.operation-path-info__operation-row');
      expect(rows).toHaveLength(2);
      expect(
        rows[0]
          .get('[data-testid="OperationPathInfo-Tbody-Number"]')
          .attributes('rowspan')
      ).toBe('2');
      expect(
        rows[1].find('[data-testid="OperationPathInfo-Tbody-Number"]').exists()
      ).toBe(false);
      expect(wrapper.text()).not.toContain('Доля');
      expect(wrapper.text()).not.toContain('Общий исполнитель');
      expect(wrapper.text()).not.toContain('Общее оборудование');
      expect(wrapper.findAll('.operation-path-info__mark-row')).toHaveLength(1);

      for (const [index, row] of rows.entries()) {
        const assignment = value.startTimeAssignments![index];
        expect(row.text()).toContain(
          `${assignment.userLogin} (${assignment.quantity}/${assignment.countCreated})`
        );
        expect(row.text()).toContain(
          `${assignment.equipmentName} (${assignment.quantity}/${assignment.countCreated})`
        );
        expect(row.findAll('.operation-path-info__start-time a')).toHaveLength(
          1
        );
        expect(row.get('.operation-path-info__start-time a').text()).toBe(
          getLocalDateAndTime(assignment.startTime, true)
        );
        expect(row.get('.operation-path-info__start-time').classes()).toContain(
          index === 0
            ? 'operation-path-work-start--automatic'
            : 'operation-path-work-start--other'
        );
        expect(
          row.get('[data-testid="OperationPathInfo-tbodysdelano-sh"]').text()
        ).toBe(String(assignment.countCreated));
        expect(
          row.get('[data-testid="OperationPathInfo-Tbody-MakeSh"]').text()
        ).toBe(String(assignment.quantity - (assignment.countCreated ?? 0)));
        expect(
          row
            .get('[data-testid="OperationPathInfo-Tbody-CalculatedStartTime"]')
            .text()
        ).toBe(getLocalDateAndTime(assignment.calculatedStartTime, true));
        expect(
          row
            .get(
              '[data-testid="OperationPathInfo-Tbody-WorkStartReadinessDelay"]'
            )
            .text()
        ).toBe(index === 0 ? '-1.00' : '-2.00');
      }
      expect(
        rows[0].get('[data-testid="OperationPathInfo-Tbody-Status"]').text()
      ).toContain('50%');
      expect(
        rows[1].get('[data-testid="OperationPathInfo-Tbody-Status"]').text()
      ).toContain('0%');
      expect(
        rows[0].get('[data-testid="OperationPathInfo-Tbody-Izdeles"]').text()
      ).toContain('40');
      expect(
        rows[1].get('[data-testid="OperationPathInfo-Tbody-Izdeles"]').text()
      ).toContain('60');
      await rows[1]
        .get('[data-testid="OperationPathStartTime-Edit"]')
        .trigger('click');
      const modal = rows[1].getComponent(ManualStartTimeModal);
      expect(modal.props('startTime')).toBe(
        value.startTimeAssignments![1].startTime
      );
      expect(modal.props('initialAdditionalHours')).toBe(2);
      expect(
        modal.get<HTMLInputElement>(
          '[data-testid="ManualStartTimeModal-Additional-time"] input'
        ).element.value
      ).toBe('2');
      modal.vm.$emit('unmount-submit', null);
      await flushPromises();
      expect(api.save).toHaveBeenLastCalledWith({
        operationPositionId: 71,
        assignmentId: 82,
        time: null
      });
      expect(wrapper.emitted('unmount-refresh')).toHaveLength(1);
      await rows[1].trigger('click');
      expect(wrapper.emitted('unmount-operation')?.at(-1)).toEqual([
        expect.objectContaining({
          countCreated: 99,
          startTimeAssignments: value.startTimeAssignments
        })
      ]);
    }
  );

  it('после отмены разделения оставляет одну обычную строку без потери даты и отметок', async (): Promise<void> => {
    const value = operation();
    const wrapper = mountPath(value);
    await wrapper.setProps({
      tp: {
        id: 3,
        operations: [
          {
            ...value,
            startTimeAssignments: [
              { ...value.startTimeAssignments![0], quantity: 5 }
            ]
          }
        ]
      }
    });
    expect(wrapper.findAll('.operation-path-info__operation-row')).toHaveLength(
      1
    );
    expect(wrapper.get('.operation-path-resource__name').text()).toBe('Первый');
    expect(wrapper.text()).not.toContain('Второй');
    expect(wrapper.text()).not.toContain('Доля');
    expect(
      wrapper.findAll('[data-testid="OperationPathStartTime-Edit"]')
    ).toHaveLength(1);
    expect(
      wrapper.get('[data-testid="OperationPathInfo-tbodysdelano-sh"]').text()
    ).toBe('1');
    expect(
      wrapper.get('[data-testid="OperationPathInfo-Tbody-MakeSh"]').text()
    ).toBe('4');
  });

  it('показывает общие отметки без дополнительных пустых строк, когда отметок больше, чем долей', async (): Promise<void> => {
    const wrapper = mountPath(operation(), false);
    await wrapper.setProps({
      tp: {
        id: 3,
        operations: [
          {
            ...operation(),
            productionTaskMarks: [
              {
                id: 91,
                kol: 1,
                quantity_shipped: 0,
                user: { login: 'Автор 1' }
              },
              {
                id: 92,
                kol: 1,
                quantity_shipped: 0,
                user: { login: 'Автор 2' }
              },
              {
                id: 93,
                kol: 1,
                quantity_shipped: 0,
                user: { login: 'Автор 3' }
              }
            ]
          }
        ]
      }
    });
    expect(wrapper.findAll('.operation-path-info__operation-row')).toHaveLength(
      2
    );
    expect(wrapper.findAll('.operation-path-info__mark-row')).toHaveLength(3);
    expect(wrapper.findAll('tbody > tr')).toHaveLength(2);
    expect(wrapper.findAll('.operation-path-info__marks-cell')).toHaveLength(1);
    expect(
      wrapper
        .findAll('.operation-path-info__marks-cell')
        .every(cell => cell.attributes('rowspan') === '2')
    ).toBe(true);
    expect(
      wrapper
        .findAll('[data-testid="OperationPathInfo-Tbody-TheNumberOfMade"]')
        .map(cell => cell.text())
    ).toEqual(['Автор 1', 'Автор 2', 'Автор 3']);
    expect(
      wrapper
        .findAll('.operation-path-info__resource')
        .every(cell => cell.attributes('rowspan') === '1')
    ).toBe(true);
    await wrapper
      .get('[data-testid="OperationPathInfo-Tbody-TheNumberOfMade"]')
      .trigger('click');
    expect(wrapper.emitted('unmount-mark')?.at(-1)).toEqual([
      expect.objectContaining({ id: 91 })
    ]);
    expect(wrapper.emitted('unmount-operation')).toBeUndefined();
    expect(wrapper.findAll('.selected-tr')).toHaveLength(0);
    expect(wrapper.findAll('.operation-path-info__mark_selected')).toHaveLength(
      4
    );
    await wrapper
      .get('[data-testid="OperationPathInfo-Tbody-TheNumberOfMade"]')
      .trigger('dblclick');
    expect(wrapper.getComponent({ name: 'ModalMark' }).props('markId')).toBe(
      91
    );
  });

  it.each([0, 1, 2, 5, 12])(
    'сохраняет две строки ресурсов при %s общих отметках',
    async (markCount): Promise<void> => {
      const wrapper = mountPath(operation(), false);
      await wrapper.setProps({
        tp: {
          id: 3,
          operations: [
            {
              ...operation(),
              productionTaskMarks: Array.from(
                { length: markCount },
                (_, index) => ({
                  id: 91 + index,
                  kol: 1,
                  quantity_shipped: 0,
                  user: { login: `Автор ${index + 1}` }
                })
              )
            }
          ]
        }
      });
      expect(wrapper.findAll('tbody > tr')).toHaveLength(2);
      expect(
        wrapper.findAll(
          '[data-testid="OperationPathInfo-Tbody-TheNumberOfMade"]'
        )
      ).toHaveLength(markCount);
      const cells = wrapper.findAll('.operation-path-info__marks-cell');
      expect(cells).toHaveLength(markCount ? 1 : 0);
      for (const cell of cells) {
        expect(cell.attributes('rowspan')).toBe('2');
        expect(cell.attributes('colspan')).toBe('4');
        expect(cell.findAll('.operation-path-info__mark')).toHaveLength(
          markCount * 4
        );
        expect(
          cell.get('.operation-path-info__marks-grid').attributes('style')
        ).toContain(`repeat(${markCount}, minmax(min-content, 1fr))`);
      }
      if (markCount === 0) {
        const empty = wrapper.get('td[colspan="4"]');
        expect(empty.attributes('rowspan')).toBe('2');
      }
    }
  );

  it('сохраняет общие данные обычной операции без назначений', async (): Promise<void> => {
    const value = { ...operation(), startTimeAssignments: [] };
    const wrapper = mountPath(value);
    await flushPromises();
    expect(wrapper.findAll('.operation-path-info__operation-row')).toHaveLength(
      1
    );
    expect(wrapper.get('.operation-path-resource__name').text()).toBe(
      'Общий исполнитель'
    );
    expect(wrapper.get('.operation-path-info__start-time a').text()).toBe(
      getLocalDateAndTime(value.startTime, true)
    );
    expect(
      wrapper.get('[data-testid="OperationPathInfo-tbodysdelano-sh"]').text()
    ).toBe('99');
  });
});
