import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount,
  type VueWrapper
} from '@vue/test-utils';
import { nextTick } from 'vue';
import WorkloadBody from '@/components/ProductionTask/Workload/WorkloadBody.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskBoardStore } from '@/stores/task-board';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { ITaskSavePayload } from '@/views/TaskBoard/ModalTask.vue';

const mocks = vi.hoisted(() => ({
  fetchWorkload: vi.fn(),
  deleteDraft: vi.fn(),
  showError: vi.fn(),
  showSuccess: vi.fn()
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
    showSuccess: mocks.showSuccess
  })
}));

// Проверяем подключение существующего окна, не запуская редактор и его загрузки.
vi.mock('@/views/TaskBoard/ModalTask.vue', () => ({
  __esModule: true,
  default: {
    name: 'ModalTask',
    props: ['open', 'isSaving', 'users'],
    emits: ['unmount-close', 'unmount-save'],
    template: '<div />'
  }
}));

const payload: ITaskSavePayload = {
  title: 'Проверить загрузку',
  description: '<p>Описание задачи</p>',
  descriptionChanged: true,
  linkedEntity: null,
  columnId: null,
  controllerIds: ['3'],
  assigneeIds: ['5'],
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

beforeEach((): void => {
  vi.clearAllMocks();
  mocks.fetchWorkload.mockResolvedValue([]);
  mocks.deleteDraft.mockResolvedValue(undefined);
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: [`${PROJECTS_PERMISSIONS.create.resource}:create`]
  });
  vi.spyOn(useTaskBoardStore(), 'loadUsers').mockResolvedValue({
    ok: true,
    message: '',
    data: []
  });
});

afterEach((): void => {
  vi.restoreAllMocks();
});

/** Разрешает async-компонент до подменённой формы с настоящим контрактом props. */
const mountWorkload = (): VueWrapper => {
  // Иначе shallowMount создаёт заглушку async-обёртки без props самого ModalTask.
  return shallowMount(WorkloadBody, {
    global: { stubs: { ModalTask: false } }
  });
};

/** Открывает форму через событие таблицы, как при клике по плюсику. */
const openModal = async (wrapper: VueWrapper): Promise<VueWrapper> => {
  // Сам компонент формы подменён, но загрузка и обработчики родителя настоящие.
  wrapper
    .getComponent({ name: 'WorkloadTable' })
    .vm.$emit('unmount-create-task');
  await flushPromises();

  return wrapper.getComponent({ name: 'ModalTask' });
};

describe('Задача из таблицы загрузки', () => {
  it('открывает ModalTask, закрывает и открывает повторно без сброса поиска', async (): Promise<void> => {
    const wrapper = mountWorkload();
    await flushPromises();
    const table = wrapper.getComponent({ name: 'WorkloadTable' });
    table.vm.$emit('unmount-search', 'Иванов');
    const modal = await openModal(wrapper);

    expect(useTaskBoardStore().loadUsers).toHaveBeenCalledTimes(1);
    expect(modal.props('open')).toBe(true);
    expect(modal.props('users')).toEqual(useTaskBoardStore().usersOptions);
    expect(table.props('searchValue')).toBe('Иванов');
    const fetchCount = mocks.fetchWorkload.mock.calls.length;
    modal.vm.$emit('unmount-close');
    await nextTick();
    expect(modal.props('open')).toBe(false);

    await openModal(wrapper);
    expect(modal.props('open')).toBe(true);
    expect(mocks.fetchWorkload).toHaveBeenCalledTimes(fetchCount);
    expect(table.props('searchValue')).toBe('Иванов');
  });

  it('не открывает форму при ошибке загрузки пользователей и позволяет повторить', async (): Promise<void> => {
    vi.mocked(useTaskBoardStore().loadUsers).mockResolvedValueOnce({
      ok: false,
      message: 'Пользователи недоступны'
    });
    const wrapper = mountWorkload();
    wrapper
      .getComponent({ name: 'WorkloadTable' })
      .vm.$emit('unmount-create-task');
    await flushPromises();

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
      priority,
      approvalStatus,
      dueDate,
      startDate,
      customAttributeValues,
      tags
    });
    expect(modal.props('open')).toBe(false);
    expect(mocks.deleteDraft).toHaveBeenCalledWith({
      projectId: 0,
      columnId: null,
      modalKind: 'task'
    });
    expect(mocks.showSuccess).toHaveBeenCalledWith('Задача создана');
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
    expect(mocks.showError).toHaveBeenCalledWith('Не удалось сохранить задачу');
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
    wrapper
      .getComponent({ name: 'WorkloadTable' })
      .vm.$emit('unmount-create-task');
    modal.vm.$emit('unmount-save', payload);
    await flushPromises();

    expect(modal.props('open')).toBe(false);
    expect(useTaskBoardStore().loadUsers).toHaveBeenCalledTimes(loadCount);
    expect(createTask).not.toHaveBeenCalled();
  });
});
