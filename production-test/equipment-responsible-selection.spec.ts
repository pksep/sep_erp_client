import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import Draggable from 'vuedraggable';
import { BaseFilter, Tooltip } from '@pksep/yui';
import {
  GetProductionTaskByEquipmentDtoZod,
  IzdType,
  StockOrderType,
  type ResourceQueuePreview,
  tablesEnumConfig,
  UserTableConfigSchema,
  WorkStartCalcType
} from '@pksep/zod-shared';
import TaskByEquipment from '@/views/Production/ProductionTask/TaskByEquipment.vue';
import ExecutiveEquipment from '@/components/ProductionTask/ExecutiveEquipment.vue';
import ManualStartTimeModal from '@/components/ProductionTask/ManualStartTimeModal.vue';
import { useNotificationsStore } from '@/stores/notifications';
import { usePermissionsStore } from '@/stores/permissions';
import useTablesStore from '@/stores/tables';

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});

afterEach((): void => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const users = [
  { id: 18, login: 'Прежний исполнитель', ban: false },
  { id: 19, login: 'Новый исполнитель', ban: false }
];

const stubs = {
  BasePage: { template: '<main><slot/></main>' },
  BaseImage: true,
  Accordion: { template: '<section><slot/></section>' },
  SectionBlock: true,
  WorkloadExecuterTable: true,
  YCalendar: { props: ['setDate'], template: '<div/>' },
  FilterStartTime: true,
  SettingsChip: true,
  TableExcelExportControl: true,
  YTable: { template: '<table><slot name="body-group"/></table>' },
  YTableRow: { template: '<tr><slot/></tr>' },
  draggableComponent: {
    props: ['modelValue'],
    template:
      '<tbody><template v-for="(item, index) in modelValue"><slot name="item" :element="item" :index="index"/></template></tbody>'
  },
  ActionPopover: true,
  ManualStartTimeModal: true,
  ModalCbed: true,
  ModalShipmentsToIzed: true,
  ModalInformation: true,
  ModalUserInfo: true,
  ModalProduct: true,
  ModalDetal: true,
  ModalMaterialInformation: true,
  ModalOperationPathMetaloworking: true,
  ModalOperationPath: true,
  ModalMark: true,
  ModalOperationByPt: true,
  ModalProductionTaskByParents: true,
  teleport: true
};

describe('Оборудование: назначение исполнителя из ячейки до повторного чтения API', () => {
  it.each(
    [
      { assignmentId: null, isShowCbed: false, format: 'legacy' },
      { assignmentId: 82, isShowCbed: false, format: 'legacy' },
      { assignmentId: null, isShowCbed: true, format: 'legacy' },
      { assignmentId: 82, isShowCbed: true, format: 'legacy' },
      { assignmentId: null, isShowCbed: false, format: 'current' },
      { assignmentId: 82, isShowCbed: false, format: 'current', isCnc: true },
      { assignmentId: 82, isShowCbed: true, format: 'current' },
      { assignmentId: null, isShowCbed: true, format: 'current', isCnc: true },
      { assignmentId: 82, isShowCbed: true, format: 'current', isCnc: true },
      {
        assignmentId: null,
        isShowCbed: true,
        format: 'current',
        isCnc: true,
        workStartCalcType: WorkStartCalcType.prevOperationReadinessDate
      },
      {
        assignmentId: null,
        isShowCbed: false,
        format: 'legacy',
        initialUserId: null
      },
      {
        assignmentId: 82,
        isShowCbed: true,
        format: 'current',
        initialUserId: null
      },
      {
        assignmentId: null,
        isShowCbed: true,
        format: 'current',
        initialUserId: null,
        initialStartTime: null
      },
      {
        assignmentId: 82,
        isShowCbed: false,
        format: 'current',
        initialUserId: 18,
        initialStartTime: null
      }
    ].map(testCase => ({
      initialUserId: 18,
      initialStartTime: '2026-11-16T09:00:00Z',
      isCnc: false,
      workStartCalcType: WorkStartCalcType.automatic,
      ...testCase
    }))
  )(
    'сохраняет и показывает сотрудника: $format, cbed=$isShowCbed, ЧПУ=$isCnc, расчёт=$workStartCalcType, доля=$assignmentId, прежний=$initialUserId',
    async ({
      assignmentId,
      isShowCbed,
      format,
      initialUserId,
      initialStartTime,
      isCnc,
      workStartCalcType
    }): Promise<void> => {
      const assignedUsers = new Map<number | null, number | null>([
        [assignmentId, initialUserId],
        [83, 18]
      ]);
      const savedRequests: string[] = [];
      const readRequests: string[] = [];
      const queueRequests: ResourceQueuePreview[] = [];
      const startRequests: unknown[] = [];
      const manualStartRequests: unknown[] = [];
      const isEmployeeAssembly = isShowCbed && !isCnc;
      const isAutomatic = workStartCalcType === WorkStartCalcType.automatic;
      usePermissionsStore().$patch({
        _available: true,
        _permissionKeys: ['production.tasks:update']
      });

      // Подменяем только HTTP: страница, API-клиент, mapper и селектор настоящие.
      vi.spyOn(globalThis, 'fetch').mockImplementation(
        async (input: RequestInfo | URL): Promise<Response> => {
          const request = input instanceof Request ? input : new Request(input);
          const url = new URL(request.url);
          readRequests.push(url.pathname);

          if (url.pathname === '/api/users/list/true/false') {
            return Response.json(users);
          }

          if (url.pathname === '/api/users/by-type-operation/91') {
            return Response.json(users);
          }

          if (
            url.pathname === '/api/equipment/eq/all/true' ||
            url.pathname === '/api/equipment/by-type-operation/91'
          ) {
            return Response.json([{ id: 25, name: 'Станок', ban: false }]);
          }

          if (url.pathname === '/api/production-task/workload-by-entity') {
            return Response.json([]);
          }

          if (url.pathname === '/api/production-task/display-numbers') {
            return Response.json([]);
          }

          if (url.pathname === '/api/production-task/resource-queue/preview') {
            const query: ResourceQueuePreview = await request.json();
            queueRequests.push(query);
            // Страница проверяет настройки очереди при открытии и после назначения.
            return Response.json({
              entityType: query.entityType,
              resourceId: query.resourceId,
              revision: 0,
              pending: false,
              queueStart: null,
              sourceAfter: null,
              items: [],
              hasResettableChanges: false
            });
          }

          if (url.pathname === '/api/production-task/get/start/time/detal/25') {
            return Response.json({ id: 1, time: '2026-10-29T05:00:00Z' });
          }

          if (url.pathname === '/api/production-task/set/start/time/detal') {
            expect(request.method).toBe('POST');
            startRequests.push(await request.json());

            return Response.json({ id: 1, time: '2026-10-29T05:00:00Z' });
          }

          if (
            url.pathname ===
            '/api/production-task/operation-position/start-time'
          ) {
            expect(request.method).toBe('PUT');
            manualStartRequests.push(await request.json());
            return Response.json({});
          }

          if (url.pathname === '/api/production-task/set/responsible/71/19') {
            expect(request.method).toBe('PUT');
            const target = url.searchParams.has('assignmentId')
              ? Number(url.searchParams.get('assignmentId'))
              : null;
            assignedUsers.set(target, 19);
            savedRequests.push(url.pathname + url.search);

            return Response.json(true);
          }

          if (url.pathname === '/api/production-task/by-equipment') {
            const filters = GetProductionTaskByEquipmentDtoZod.parse(
              await request.json()
            );
            expect(filters.includeAllEntityTypes).toBe(true);
            const positions =
              filters.includeAllEntityTypes || filters.isShowCbed === isShowCbed
                ? (assignmentId === null ? [null] : [assignmentId, 83]).map(
                    shareId => ({
                      productionEntityId: 42,
                      mainEntity: { id: 3, name: 'Деталь', designation: 'А-2' },
                      entityType: isShowCbed ? IzdType.cbed : IzdType.detal,
                      operationPosType: isShowCbed
                        ? StockOrderType.ass
                        : StockOrderType.metall,
                      productionTaskId: 11,
                      operationPostionsId: 71,
                      assignmentId: shareId,
                      workStartCalcType,
                      isManualStartTime: !isAutomatic,
                      isCnc,
                      isManualQueuePosition:
                        isAutomatic && !isEmployeeAssembly && shareId !== 83,
                      startTime: initialStartTime,
                      userId: assignedUsers.get(shareId),
                      ...(format === 'current'
                        ? {
                            responsibleUser:
                              users.find(
                                user => user.id === assignedUsers.get(shareId)
                              ) ?? null
                          }
                        : {}),
                      orderedByCurrentTask: 2,
                      remainingByProductionTask: 2,
                      timeToPrepare: 2,
                      mainOperation: {
                        id: 7,
                        idx: 1,
                        name: 91,
                        fullName: 'Операция',
                        preTime: 0,
                        mainTime: 1,
                        helperTime: 0
                      }
                    })
                  )
                : [];

            return Response.json({
              positions,
              equipment: { id: 25, name: 'Станок' },
              count: positions.length,
              totalData: {}
            });
          }

          throw new Error(
            `Неожиданный запрос: ${request.method} ${url.pathname}`
          );
        }
      );

      useTablesStore().configTables = UserTableConfigSchema.parse({
        id: 1,
        user_id: 17,
        metalworking: [],
        metalworking_deficit_by_assemble: [],
        online_board_production: [],
        online_board: [],
        assemble: [],
        production_task_by_user: [],
        production_task_by_operation: [],
        production_task_by_equipment: [
          { columnName: tablesEnumConfig.responsibleEquipment },
          { columnName: tablesEnumConfig.responsibleUserName },
          { columnName: tablesEnumConfig.startTime }
        ]
      });
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          {
            path: '/equipment/:equipmentId',
            name: 'equipment',
            component: TaskByEquipment
          }
        ]
      });
      await router.push('/equipment/25');
      await router.isReady();

      const wrapper = mount(
        {
          components: { TaskByEquipment },
          /** Позволяет повторно открыть настоящую страницу с тем же ответом API. */
          data(): { showPage: boolean } {
            return { showPage: true };
          },
          template:
            '<TaskByEquipment v-if="showPage" equipment-id="25" task-id="11" />'
        },
        {
          global: {
            plugins: [router],
            renderStubDefaultSlot: true,
            stubs
          }
        }
      );
      await flushPromises();

      expect(
        wrapper
          .getComponent(
            '[data-testid="TaskByEquipment-Content-Automatic-DatePicter"]'
          )
          .props('setDate')
      ).toEqual(new Date('2026-10-29T05:00:00Z'));

      if (isCnc) {
        // Повторный выбор той же даты должен дойти до серверного пересчёта.
        const calendar = wrapper.getComponent(
          '[data-testid="TaskByEquipment-Content-Automatic-DatePicter"]'
        );
        calendar.vm.$emit('change', new Date('2026-10-29T05:00:00Z'));
        await flushPromises();
        expect(startRequests).toEqual([
          { equipmentId: 25, time: '2026-10-29T05:00:00.000Z' }
        ]);
      }

      const table = wrapper
        .findAllComponents(ExecutiveEquipment)
        .find(component => component.props('items').length > 0)!;
      expect(table).toBeDefined();
      // Закрытые селекторы не создают скрытые поля поиска на каждой доле строки.
      const filters = table.findAllComponents(BaseFilter);
      expect(filters).toHaveLength(table.props('items').length * 2);
      expect(filters.every(filter => !filter.props('isSearch'))).toBe(true);

      // Первое открытие станка включает только его штатный поиск, не соседние доли.
      filters[0].vm.$emit('unmount-open', true);
      await flushPromises();
      expect(filters[0].props('isSearch')).toBe(true);
      expect(filters.slice(1).every(filter => !filter.props('isSearch'))).toBe(
        true
      );
      filters[0].vm.$emit('unmount-open', false);
      await flushPromises();
      // Крест показывает запрет планирования сборок и прежнее начало назначенных деталей.
      expect(
        table.findAll('td.operation-path-work-start--employee')
      ).toHaveLength(
        isEmployeeAssembly
          ? table.props('items').length
          : isCnc || !initialStartTime
            ? 0
            : Number(initialUserId !== null) + Number(assignmentId !== null)
      );
      for (const cell of table.findAll(
        'td.operation-path-work-start--employee'
      )) {
        expect(cell.text()).toContain(initialStartTime ? '16.11.2026' : '-');
        const hint = isShowCbed
          ? 'Планирование сборки доступно только в ПЗ по исполнителю'
          : 'Начало работ рассчитано по очереди исполнителя';
        expect(cell.attributes('title')).toBeUndefined();
        expect(cell.attributes('aria-description')).toBe(hint);
        const tooltip = cell.getComponent(Tooltip);
        expect(tooltip.props('hint')).toBe(hint);
        expect(tooltip.props('isShow')).toBe(false);
        await cell.trigger('mouseover');
        expect(tooltip.props('isShow')).toBe(true);
        await cell.trigger('mouseleave');
        expect(tooltip.props('isShow')).toBe(false);
      }
      // Отметка доходит из API через модель до реальной ячейки и подсказки.
      expect(table.findAll('td.operation-path-work-start--other')).toHaveLength(
        isEmployeeAssembly ? 0 : 1
      );
      if (!isEmployeeAssembly && isAutomatic) {
        expect(
          table
            .find(
              '[aria-label="Тип расчёта начала работ: Положение в очереди задано вручную"]'
            )
            .exists()
        ).toBe(true);
      }

      if (initialUserId !== null) {
        expect(table.text()).toContain('Прежний исполнитель');
      } else {
        expect(table.props('items')[0].responsibleUser).toBeUndefined();
      }

      const usersLoadedBeforeSelection = readRequests.filter(
        path => path === '/api/users/list/true/false'
      ).length;
      expect(usersLoadedBeforeSelection).toBe(
        format === 'legacy' && initialUserId !== null ? 1 : 0
      );

      await table
        .get(
          `[data-testid$="-ResponsibleUser-${initialUserId === null ? 'Choose' : 'Reset'}"]`
        )
        .trigger('click');
      await flushPromises();
      const openedUserFilter = table
        .findAllComponents(BaseFilter)
        .find(filter =>
          filter.attributes('data-testid')?.endsWith('-ResponsibleUser-Filter')
        );
      expect(openedUserFilter?.props('isSearch')).toBe(true);
      const option = table
        .findAll('li')
        .find(element => element.text() === 'Новый исполнитель')!;
      expect(option).toBeDefined();
      await option.trigger('click');
      await flushPromises();

      expect(savedRequests).toEqual([
        `/api/production-task/set/responsible/71/19${assignmentId === null ? '' : `?assignmentId=${assignmentId}`}`
      ]);
      expect(table.props('items')[0].responsibleUser).toMatchObject({
        id: 19,
        login: users[1].login
      });
      expect(table.text()).toContain('Новый исполнитель');
      expect(
        table.findAll('td.operation-path-work-start--employee')
      ).toHaveLength(
        isEmployeeAssembly
          ? table.props('items').length
          : isCnc || !initialStartTime
            ? 0
            : 1 + Number(assignmentId !== null)
      );
      expect(assignedUsers.get(83)).toBe(18);

      // Нажимаем именно на календарь строки после обновления её исполнителя.
      const previewCount = queueRequests.length;
      const [calendar] = table.findAll('[data-testid$="-EditStartTime"]');

      if (isEmployeeAssembly) {
        // Сборка без ЧПУ по-прежнему планируется в очереди исполнителя.
        expect(calendar).toBeUndefined();
        expect(table.find('.drag-handle_active').exists()).toBe(false);
        for (const popover of table.findAllComponents({
          name: 'ActionPopover'
        })) {
          expect(popover.props('options')).not.toContainEqual(
            expect.objectContaining({ value: 'Изменить начало работ' })
          );
        }

        const row = table.props('items')[0];
        const requestCount = readRequests.length;
        const move = {
          source: { operationPositionId: 71, assignmentId },
          target: { operationPositionId: 71, assignmentId: 83 },
          placement: 'after',
          relativeTarget: false,
          order: []
        };

        // Прямые события не обходят запрет таблицы и обработчиков страницы.
        table.getComponent(Draggable).vm.$emit('change', {
          moved: { oldIndex: 1, newIndex: 0, element: row }
        });
        expect(table.emitted('resource-queue-move')).toBeUndefined();
        table.vm.$emit('resource-queue-move', move);
        table.vm.$emit(
          'unmount-edit-start-time',
          71,
          row.startTimeValue,
          false,
          assignmentId,
          undefined,
          true
        );
        await flushPromises();
        expect(readRequests).toHaveLength(requestCount);
      } else {
        await calendar.trigger('click');
      }

      await flushPromises();
      const crossed = !isCnc && !isShowCbed && Boolean(initialStartTime);
      expect(wrapper.getComponent(ManualStartTimeModal).props('open')).toBe(
        !isEmployeeAssembly && !crossed
      );
      if (crossed) {
        expect(queueRequests).toHaveLength(previewCount);
        expect(useNotificationsStore().getUserActionNotified).toContainEqual(
          expect.objectContaining({
            type: 'i',
            message:
              'Дату начала этой операции можно изменить только в ПЗ по исполнителю.'
          })
        );
      } else if (!isEmployeeAssembly && isAutomatic) {
        expect(queueRequests.slice(previewCount)).toContainEqual(
          expect.objectContaining({
            entityType: isCnc ? StockOrderType.metall : StockOrderType.ass,
            resourceId: isCnc ? 25 : 19,
            source: { operationPositionId: 71, assignmentId }
          })
        );
      }

      if (isShowCbed && isCnc) {
        expect(table.find('.drag-handle_active').exists()).toBe(true);
        const modal = wrapper.getComponent(ManualStartTimeModal);
        expect(modal.props('queueEnabled')).toBe(isAutomatic);
        if (!isAutomatic) expect(queueRequests).toHaveLength(previewCount);
        modal.vm.$emit('unmount-submit', new Date('2026-11-16T10:00:00Z'));
        await flushPromises();
        expect(manualStartRequests).toEqual([
          {
            equipmentId: 25,
            operationPositionId: 71,
            ...(assignmentId === null ? {} : { assignmentId }),
            time: '2026-11-16T10:00:00.000Z'
          }
        ]);
      }

      if (assignmentId !== null) {
        expect(table.props('items')[1].responsibleUser).toMatchObject({
          id: 18,
          login: users[0].login
        });
      }

      // Повторный вход на страницу заново читает назначение, без локального обновления строки.
      await wrapper.setData({ showPage: false });
      await flushPromises();
      await wrapper.setData({ showPage: true });
      await flushPromises();

      const refreshedTable = wrapper
        .findAllComponents(ExecutiveEquipment)
        .find(component => component.props('items').length > 0)!;
      expect(refreshedTable.props('items')[0].responsibleUser?.id).toBe(19);
      expect(refreshedTable.text()).toContain('Новый исполнитель');
      expect(savedRequests).toHaveLength(1);
      if (isEmployeeAssembly) {
        // Повторная загрузка не возвращает доступ к планированию сборки.
        expect(refreshedTable.find('.drag-handle_active').exists()).toBe(false);
        expect(
          refreshedTable.find('[data-testid$="-EditStartTime"]').exists()
        ).toBe(false);
      }
    }
  );
});
