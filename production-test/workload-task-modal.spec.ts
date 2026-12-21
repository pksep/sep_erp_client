import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  type VueWrapper
} from '@vue/test-utils';
import { nextTick } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { StockOrderType } from '@pksep/zod-shared';
import WorkloadExecuterTable from '@/components/ProductionTask/Workload/WorkloadExecuterTable.vue';
import { getWorkloadExecuters } from '@/components/ProductionTask/Workload/extension/use-workload-executer-table';
import WorkloadBody from '@/components/ProductionTask/Workload/WorkloadBody.vue';
import type { IWorkloadResource } from '@/components/ProductionTask/Workload/interface';
import type { IBoardUserOption } from '@/stores/task-board-projects';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskBoardStore } from '@/stores/task-board';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { ITaskSavePayload } from '@/views/TaskBoard/ModalTask.vue';

const mocks = vi.hoisted(() => ({
  fetchWorkload: vi.fn(),
  deleteDraft: vi.fn(),
  showError: vi.fn(),
  showSuccess: vi.fn(),
  showWarning: vi.fn(),
  auth: { getAuth: { id: 17 } }
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => mocks.auth
}));

vi.mock('@/api/production-task', () => ({
  default: () => ({ fetchWorkloadByEntity: mocks.fetchWorkload })
}));

vi.mock('@/views/TaskBoard/composables/useTaskDrafts', () => ({
  deleteTaskDraft: mocks.deleteDraft
}));

vi.mock('@/views/TaskBoard/composables/useBoardNotifications', () => ({
  useBoardNotifications: () => ({
    showError: mocks.showError,
    showSuccess: mocks.showSuccess,
    showWarning: mocks.showWarning
  })
}));

// Сохраняем настоящее окно YUI: только редактор и загрузки формы заменены.
vi.mock('@/views/TaskBoard/ModalTask.vue', async () => ({
  __esModule: true,
  default: {
    name: 'ModalTask',
    components: {
      TaskDetailLayout: (await import('@/views/TaskBoard/TaskDetailLayout.vue'))
        .default
    },
    props: [
      'open',
      'isSaving',
      'users',
      'initialLocation',
      'initialAssigneeIds'
    ],
    emits: ['unmount-close', 'unmount-save'],
    template: `<TaskDetailLayout :open="open" @unmount-close="$emit('unmount-close')" />`
  }
}));

const executer: IWorkloadResource = { id: 41, label: 'Иванов', tabel: '0007' };
const boardUsers: IBoardUserOption[] = [
  {
    key: '5',
    value: 'Иванов',
    hint: 'Иванов',
    fullName: 'Иванов И.И.',
    serviceNumber: '0007',
    image: null
  },
  {
    key: '6',
    value: 'Петров',
    hint: 'Петров',
    fullName: 'Петров П.П.',
    serviceNumber: '0008',
    image: null
  },
  {
    key: '41',
    value: 'Другой',
    hint: 'Другой',
    fullName: 'Другой сотрудник',
    serviceNumber: '0041',
    image: null
  }
];

const payload: ITaskSavePayload = {
  title: 'Проверить загрузку',
  description: '<p>Описание задачи</p>',
  descriptionChanged: true,
  linkedEntity: null,
  columnId: null,
  controllerIds: ['3'],
  assigneeIds: ['5'],
  responsibleIds: ['6'],
  timeNormMinutes: 60,
  priority: 'high',
  tags: [],
  dueDate: new Date('2026-11-01T00:00:00'),
  startDate: new Date('2026-10-30T00:00:00'),
  customAttributeValues: {},
  approvalStatus: '',
  taskNumber: 1,
  location: { projectId: 10, boardId: 20, columnId: 30 },
  locationFallbackUsed: false
};

enableAutoUnmount(afterEach);

let overviewRouter: Router;

beforeEach(async (): Promise<void> => {
  vi.clearAllMocks();
  localStorage.clear();
  mocks.auth.getAuth.id = 17;
  mocks.fetchWorkload.mockResolvedValue([]);
  mocks.deleteDraft.mockResolvedValue(undefined);
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: [`${PROJECTS_PERMISSIONS.create.resource}:create`]
  });
  useTaskBoardStore().$patch({ usersOptions: boardUsers });
  vi.spyOn(useTaskBoardStore(), 'loadUsers').mockResolvedValue({
    ok: true,
    message: '',
    data: boardUsers
  });
  overviewRouter = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/production',
        name: 'production',
        component: { template: '<div />' }
      }
    ]
  });
  await overviewRouter.push('/production');
});

afterEach((): void => {
  vi.restoreAllMocks();
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
});

describe.each(['overview', 'executer'] as const)(
  'Задача из таблицы загрузки: %s',
  mode => {
    /** Монтирует прежнюю общую таблицу или реальные строки компактной таблицы. */
    const mountWorkload = (): VueWrapper => {
      if (mode === 'overview') {
        return mount(WorkloadBody, {
          attachTo: document.body,
          global: {
            plugins: [overviewRouter],
            stubs: {
              ModalTask: false,
              WorkloadTable: true,
              FilterSubdivision: true,
              FilterTypeOperation: true,
              YCalendar: true,
              YSwitch: true,
              transition: false
            }
          }
        });
      }

      // Подменяем только тяжёлую форму: плюс и его обработчик остаются настоящими.
      return mount(WorkloadExecuterTable, {
        attachTo: document.body,
        props: {
          type: StockOrderType.ass,
          executers: [{ executer, isDebt: false, days: [] }]
        },
        global: {
          plugins: [
            createRouter({
              history: createMemoryHistory(),
              routes: [{ path: '/', component: { template: '<div />' } }]
            })
          ],
          directives: { 'permission-disabled': (): void => {} },
          stubs: {
            ModalTask: false,
            transition: false,
            WorkloadWorkdayEditor: true,
            YTable: {
              template:
                '<table><thead><slot name="head" /></thead><tbody><slot name="body" /></tbody></table>'
            }
          }
        }
      });
    };

    /** Передаёт строку прежним событием или кликает по её настоящему плюсу. */
    const requestOpenModal = async (
      wrapper: VueWrapper,
      selectedExecuter: IWorkloadResource = executer
    ): Promise<void> => {
      if (mode === 'overview') {
        wrapper
          .getComponent({ name: 'WorkloadTable' })
          .vm.$emit('unmount-create-task', selectedExecuter);
      } else {
        // Повторяем открытие для другой строки с её собственным табелем.
        await wrapper.setProps({
          executers: [{ executer: selectedExecuter, isDebt: false, days: [] }]
        });
        await wrapper
          .get(
            `[data-testid="WorkloadExecuterTable-ExecuterPlus-${selectedExecuter.id}"]`
          )
          .trigger('click');
      }
      await vi.dynamicImportSettled();
      await flushPromises();
    };

    /** Дожидается загрузки пользователей и открытия штатной формы задачи. */
    const openModal = async (
      wrapper: VueWrapper,
      selectedExecuter: IWorkloadResource = executer
    ): Promise<VueWrapper> => {
      await requestOpenModal(wrapper, selectedExecuter);

      return wrapper.getComponent({ name: 'ModalTask' });
    };

    it('подставляет выбранного исполнителя по табелю и меняет его при открытии из другой строки', async (): Promise<void> => {
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      // Совпавший ERP ID другого Board-пользователя не используется.
      expect(modal.props('initialAssigneeIds')).toEqual(['5']);
      modal.vm.$emit('unmount-close');
      await nextTick();

      const reopenedModal = await openModal(wrapper, {
        id: 42,
        label: 'Петров',
        tabel: '0008'
      });
      expect(reopenedModal.props('initialAssigneeIds')).toEqual(['6']);
      expect(mocks.showWarning).not.toHaveBeenCalled();
    });

    it('при отсутствии однозначного соответствия оставляет исполнителя для ручного выбора', async (): Promise<void> => {
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper, { ...executer, tabel: '7' });

      expect(modal.props('open')).toBe(true);
      expect(modal.props('initialAssigneeIds')).toEqual([]);
      expect(mocks.showWarning).toHaveBeenCalledWith(
        'Не удалось определить исполнителя и его проекты. Проверьте табельный номер сотрудника.'
      );
    });

    it('открывает ModalTask, закрывает и открывает повторно без сброса поиска', async (): Promise<void> => {
      const wrapper = mountWorkload();
      await flushPromises();
      const table =
        mode === 'overview'
          ? wrapper.getComponent({ name: 'WorkloadTable' })
          : null;
      table?.vm.$emit('unmount-search', 'Иванов');
      const modal = await openModal(wrapper);

      expect(useTaskBoardStore().loadUsers).toHaveBeenCalledTimes(1);
      expect(modal.props('open')).toBe(true);
      expect(modal.props('users')).toEqual(useTaskBoardStore().usersOptions);
      if (table) expect(table.props('searchValue')).toBe('Иванов');
      const fetchCount = mocks.fetchWorkload.mock.calls.length;
      modal.vm.$emit('unmount-close');
      await nextTick();
      expect(wrapper.findComponent({ name: 'ModalTask' }).exists()).toBe(false);

      const reopenedModal = await openModal(wrapper);
      expect(reopenedModal.props('open')).toBe(true);
      expect(mocks.fetchWorkload).toHaveBeenCalledTimes(fetchCount);
      if (table) expect(table.props('searchValue')).toBe('Иванов');
    });

    it('не открывает форму при ошибке загрузки пользователей и позволяет повторить', async (): Promise<void> => {
      vi.mocked(useTaskBoardStore().loadUsers).mockResolvedValueOnce({
        ok: false,
        message: 'Пользователи недоступны'
      });
      const wrapper = mountWorkload();
      await requestOpenModal(wrapper, executer);

      expect(mocks.showError).toHaveBeenCalledWith('Пользователи недоступны');
      expect(wrapper.findComponent({ name: 'ModalTask' }).exists()).toBe(false);
      expect((await openModal(wrapper)).props('open')).toBe(true);
    });

    it('сохраняет все поля через существующий action и очищает черновик после успеха', async (): Promise<void> => {
      const createTask = vi
        .spyOn(useTaskBoardStore(), 'createTask')
        .mockResolvedValue({
          ok: true,
          message: ''
        });
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      modal.vm.$emit('unmount-save', payload);
      await flushPromises();

      const {
        title,
        description,
        linkedEntity,
        controllerIds,
        assigneeIds,
        responsibleIds,
        timeNormMinutes,
        priority,
        approvalStatus,
        dueDate,
        startDate,
        customAttributeValues,
        tags
      } = payload;
      expect(createTask).toHaveBeenCalledWith(30, {
        title,
        description,
        linkedEntity,
        controllerIds,
        assigneeIds,
        responsibleIds,
        timeNormMinutes,
        priority,
        approvalStatus,
        dueDate,
        startDate,
        customAttributeValues,
        tags
      });
      expect(wrapper.findComponent({ name: 'ModalTask' }).exists()).toBe(false);
      expect(mocks.deleteDraft).toHaveBeenCalledWith({
        projectId: 0,
        columnId: null,
        modalKind: 'task'
      });
      expect(mocks.showSuccess).toHaveBeenCalledWith('Задача создана');
      if (mode === 'executer')
        expect(wrapper.emitted('task-created')).toHaveLength(1);
    });

    it('освобождает прокрутку перед обновлением данных после создания и после повторного закрытия', async (): Promise<void> => {
      vi.spyOn(useTaskBoardStore(), 'createTask').mockResolvedValue({
        ok: true,
        message: ''
      });
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      expect(document.body.style.overflow).toBe('hidden');
      expect(wrapper.find('dialog[open]').exists()).toBe(true);

      // Уведомление и обновление начинаются только после удаления окна и его блокировки.
      mocks.showSuccess.mockImplementationOnce((): void => {
        expect(document.body.style.overflow).toBe('');
        expect(wrapper.find('dialog').exists()).toBe(false);
      });
      modal.vm.$emit('unmount-save', payload);
      await flushPromises();
      expect(mocks.showSuccess).toHaveBeenCalledWith('Задача создана');
      expect(document.body.style.overflow).toBe('');
      expect(document.body.style.paddingRight).toBe('');
      expect(wrapper.find('dialog').exists()).toBe(false);

      // Повторное открытие вновь блокирует фон, отмена освобождает его.
      const reopenedModal = await openModal(wrapper);
      expect(document.body.style.overflow).toBe('hidden');
      reopenedModal.vm.$emit('unmount-close');
      await flushPromises();
      expect(document.body.style.overflow).toBe('');
      expect(wrapper.find('dialog').exists()).toBe(false);
    });

    it('проверяет расположение, блокирует повторное сохранение и сохраняет форму после ошибки', async (): Promise<void> => {
      let finishRequest: (result: {
        ok: boolean;
        message: string;
      }) => void = (): void => {};
      const createTask = vi
        .spyOn(useTaskBoardStore(), 'createTask')
        .mockImplementation(
          () =>
            new Promise(resolve => {
              finishRequest = resolve;
            })
        );
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      modal.vm.$emit('unmount-save', {
        ...payload,
        location: { projectId: 10, boardId: 20, columnId: 0 }
      });
      await nextTick();
      expect(createTask).not.toHaveBeenCalled();
      expect(mocks.showError).toHaveBeenCalledWith(
        'Выберите проект, доску и колонку задачи'
      );

      modal.vm.$emit('unmount-save', payload);
      modal.vm.$emit('unmount-save', payload);
      modal.vm.$emit('unmount-close');
      await nextTick();
      expect(createTask).toHaveBeenCalledTimes(1);
      expect(modal.props('isSaving')).toBe(true);
      expect(modal.props('open')).toBe(true);
      finishRequest({ ok: false, message: 'Не удалось сохранить задачу' });
      await flushPromises();

      expect(modal.props('isSaving')).toBe(false);
      expect(modal.props('open')).toBe(true);
      expect(mocks.deleteDraft).not.toHaveBeenCalled();
      expect(mocks.showError).toHaveBeenCalledWith(
        'Не удалось сохранить задачу'
      );
    });

    it('проверяет право создания при открытии и при сохранении', async (): Promise<void> => {
      const createTask = vi.spyOn(useTaskBoardStore(), 'createTask');
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      modal.vm.$emit('unmount-close');
      await nextTick();
      usePermissionsStore().$patch({ _permissionKeys: [] });
      const loadCount = vi.mocked(useTaskBoardStore().loadUsers).mock.calls
        .length;
      await requestOpenModal(wrapper, executer);
      modal.vm.$emit('unmount-save', payload);
      await flushPromises();

      expect(wrapper.findComponent({ name: 'ModalTask' }).exists()).toBe(false);
      expect(useTaskBoardStore().loadUsers).toHaveBeenCalledTimes(loadCount);
      expect(createTask).not.toHaveBeenCalled();
    });

    it('запоминает проект, доску и колонку после успеха и восстанавливает их при повторном открытии и пересоздании страницы', async (): Promise<void> => {
      vi.spyOn(useTaskBoardStore(), 'createTask').mockResolvedValue({
        ok: true,
        message: ''
      });
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      expect(modal.props('initialLocation')).toBeNull();

      modal.vm.$emit('unmount-save', payload);
      await flushPromises();
      expect(
        JSON.parse(
          localStorage.getItem(
            'production-workload-task-location:executer:41'
          ) || 'null'
        )
      ).toEqual({
        projectId: 10,
        boardId: 20,
        columnId: 30
      });
      const reopenedModal = await openModal(wrapper);
      expect(reopenedModal.props('initialLocation')).toEqual({
        projectId: 10,
        boardId: 20,
        columnId: 30
      });
      wrapper.unmount();

      // Новый экземпляр не получает состояния закрытой страницы и читает localStorage.
      const reloadedPage = mountWorkload();
      const restoredModal = await openModal(reloadedPage);
      expect(restoredModal.props('initialLocation')).toEqual({
        projectId: 10,
        boardId: 20,
        columnId: 30
      });

      restoredModal.vm.$emit('unmount-save', {
        ...payload,
        location: { projectId: 11, boardId: 22, columnId: 33 }
      });
      await flushPromises();
      const reopenedRestoredModal = await openModal(reloadedPage);
      expect(reopenedRestoredModal.props('initialLocation')).toEqual({
        projectId: 11,
        boardId: 22,
        columnId: 33
      });
    });

    it.each([undefined, null, 0, -1, 1.5, '30', Number.MAX_SAFE_INTEGER + 1])(
      'сохраняет проект и доску старой записи или записи с некорректной колонкой %s',
      async (columnId): Promise<void> => {
        // Отсутствующее поле соответствует записи до добавления сохранения колонки.
        localStorage.setItem(
          'production-workload-task-location:executer:41',
          JSON.stringify({ projectId: 1, boardId: 2, columnId })
        );
        const modal = await openModal(mountWorkload());

        expect(modal.props('initialLocation')).toEqual({
          projectId: 1,
          boardId: 2
        });
      }
    );

    it('хранит выбор отдельно для исполнителей и не меняет его после отмены или ошибки сохранения', async (): Promise<void> => {
      localStorage.setItem(
        'production-workload-task-location:executer:41',
        JSON.stringify({ projectId: 1, boardId: 2, columnId: 3 })
      );
      const createTask = vi
        .spyOn(useTaskBoardStore(), 'createTask')
        .mockResolvedValue({ ok: false, message: 'Ошибка сохранения' });
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      modal.vm.$emit('unmount-save', payload);
      await flushPromises();
      modal.vm.$emit('unmount-close');
      await nextTick();
      const reopenedModal = await openModal(wrapper);
      expect(reopenedModal.props('initialLocation')).toEqual({
        projectId: 1,
        boardId: 2,
        columnId: 3
      });

      reopenedModal.vm.$emit('unmount-close');
      await nextTick();
      const otherModal = await openModal(wrapper, {
        id: 42,
        label: 'Петров',
        tabel: '0008'
      });
      expect(otherModal.props('initialLocation')).toBeNull();
      createTask.mockResolvedValue({ ok: true, message: '' });
      otherModal.vm.$emit('unmount-save', { ...payload, assigneeIds: ['6'] });
      await flushPromises();

      const restoredModal = await openModal(wrapper);
      expect(restoredModal.props('initialLocation')).toEqual({
        projectId: 1,
        boardId: 2,
        columnId: 3
      });
      expect(
        JSON.parse(
          localStorage.getItem(
            'production-workload-task-location:executer:42'
          ) || 'null'
        )
      ).toEqual({ projectId: 10, boardId: 20, columnId: 30 });
    });

    it('восстанавливает выбор исполнителя при смене аккаунта и игнорирует прежние настройки аккаунтов', async (): Promise<void> => {
      // Старый ключ с совпавшим ID нельзя принять за выбор исполнителя строки.
      localStorage.setItem(
        'production-workload-task-location:41',
        JSON.stringify({ projectId: 91, boardId: 92 })
      );
      vi.spyOn(useTaskBoardStore(), 'createTask').mockResolvedValue({
        ok: true,
        message: ''
      });
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      expect(modal.props('initialLocation')).toBeNull();
      modal.vm.$emit('unmount-save', payload);
      await flushPromises();

      mocks.auth.getAuth.id = 18;
      const reopenedModal = await openModal(wrapper);
      expect(reopenedModal.props('initialLocation')).toEqual({
        projectId: 10,
        boardId: 20,
        columnId: 30
      });
    });

    it('игнорирует повреждённые настройки и не прерывает создание при недоступном хранилище', async (): Promise<void> => {
      const createTask = vi
        .spyOn(useTaskBoardStore(), 'createTask')
        .mockResolvedValue({ ok: true, message: '' });
      localStorage.setItem(
        'production-workload-task-location:executer:41',
        '{broken json'
      );
      const wrapper = mountWorkload();
      const modal = await openModal(wrapper);
      expect(modal.props('initialLocation')).toBeNull();
      vi.spyOn(localStorage, 'setItem').mockImplementation((): never => {
        throw new Error('Хранилище недоступно');
      });

      modal.vm.$emit('unmount-save', payload);
      await flushPromises();
      expect(createTask).toHaveBeenCalledOnce();
      expect(wrapper.findComponent({ name: 'ModalTask' }).exists()).toBe(false);
      expect(mocks.showSuccess).toHaveBeenCalledWith('Задача создана');
    });
    if (mode === 'executer') {
      it('показывает плюс только у пользователей и не открывает новую вкладку при создании', async (): Promise<void> => {
        const openTab = vi.spyOn(window, 'open').mockReturnValue(null);
        const wrapper = mountWorkload();

        // Табель из ответа детальной загрузки должен дойти до формы задачи.
        await wrapper.setProps({
          executers: getWorkloadExecuters([
            {
              responsibleInfo: {
                id: executer.id,
                login: executer.label,
                tabel: executer.tabel
              },
              operationWorkload: [],
              deltaByDate: []
            }
          ])
        });
        const button = wrapper.get(
          '[data-testid="WorkloadExecuterTable-ExecuterPlus-41"]'
        );
        expect(button.element.tagName).toBe('BUTTON');
        expect(button.attributes('aria-label')).toBe(
          'Создать задачу для исполнителя'
        );
        await button.trigger('click');
        await flushPromises();
        expect(openTab).not.toHaveBeenCalled();
        expect(
          wrapper
            .getComponent({ name: 'ModalTask' })
            .props('initialAssigneeIds')
        ).toEqual(['5']);

        await wrapper.setProps({ type: StockOrderType.metall });
        expect(
          wrapper
            .find('[data-tour-id="WorkloadExecuterTable-CreateTask"]')
            .exists()
        ).toBe(false);
      });
    }
  }
);
