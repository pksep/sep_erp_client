import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount,
  type VueWrapper
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import ModalTask, {
  type IModalTaskProps
} from '@/views/TaskBoard/ModalTask.vue';
import type { ITaskDraftPayload } from '@/views/TaskBoard/composables/useTaskDrafts';

const api = vi.hoisted(() => ({
  fetchProjects: vi.fn(),
  fetchProjectBoards: vi.fn(),
  fetchBoard: vi.fn(),
  loadTaskDraft: vi.fn(),
  saveTaskDraft: vi.fn()
}));

vi.mock('@/api/board', async importOriginal => ({
  ...(await importOriginal<typeof import('@/api/board')>()),
  default: () => ({
    fetchProjects: api.fetchProjects,
    fetchProjectBoards: api.fetchProjectBoards,
    fetchBoard: api.fetchBoard
  })
}));

vi.mock(
  '@/views/TaskBoard/composables/useTaskDrafts',
  async importOriginal => ({
    ...(await importOriginal<
      typeof import('@/views/TaskBoard/composables/useTaskDrafts')
    >()),
    loadTaskDraft: api.loadTaskDraft,
    saveTaskDraft: api.saveTaskDraft
  })
);

enableAutoUnmount(afterEach);

beforeEach((): void => {
  vi.clearAllMocks();
  localStorage.clear();
  api.fetchProjects.mockResolvedValue({
    ok: true,
    data: [
      { id: 10, title: 'Проект' },
      { id: 11, title: 'Другой проект' }
    ]
  });
  api.fetchProjectBoards.mockResolvedValue({
    ok: true,
    data: [{ id: 20, title: 'Доска' }]
  });
  api.fetchBoard.mockResolvedValue({
    ok: true,
    data: { columns: [{ id: 30, title: 'К выполнению' }] }
  });
  api.loadTaskDraft.mockResolvedValue(null);
  api.saveTaskDraft.mockResolvedValue(undefined);
});

/** Возвращает именно поле исполнителей, отделяя его от контроллеров. */
function getAssignees(wrapper: VueWrapper): VueWrapper {
  // Оба поля используют BoardUserFilter, поэтому выбираем по тестовому идентификатору.
  const filter = wrapper
    .findAllComponents({ name: 'BoardUserFilter' })
    .find(
      candidate => candidate.props('dataTestid') === 'ModalTask-AssigneesFilter'
    );
  if (!filter) throw new Error('Поле исполнителей не найдено');

  return filter;
}

/** Монтирует настоящую логику модалки и её расположения вне страницы проекта. */
async function mountTask(
  props: Partial<IModalTaskProps> = {}
): Promise<VueWrapper> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/production', component: { template: '<div />' } }]
  });
  await router.push('/production');

  // Заглушки скрывают редактор, сохраняя настоящие props и события выбора расположения.
  const wrapper = shallowMount(ModalTask, {
    props: { open: true, ...props },
    global: {
      plugins: [router],
      renderStubDefaultSlot: true,
      directives: { 'permission-disabled': (): void => {} },
      stubs: {
        TaskDetailLayout: {
          template: '<div><slot /><slot name="bottom" /></div>'
        }
      }
    }
  });
  await flushPromises();

  return wrapper;
}

describe('Подстановка расположения задачи из таблицы загрузки', () => {
  it('подставляет исполнителя строки вместо исполнителя черновика и разрешает изменить поле', async (): Promise<void> => {
    const draft: ITaskDraftPayload = {
      title: 'Черновик',
      description: '',
      assigneeIds: ['99'],
      dueDate: new Date('2026-11-01T00:00:00'),
      startDate: new Date('2026-10-30T00:00:00'),
      customAttributeValues: {},
      approvalStatus: '',
      priority: '',
      tags: [],
      taskNumber: 1,
      updatedAt: '2026-10-30T00:00:00Z'
    };
    api.loadTaskDraft.mockResolvedValue(draft);
    const wrapper = await mountTask({ initialAssigneeIds: ['5'] });
    const filter = getAssignees(wrapper);
    expect(filter.props('modelValue')).toEqual(['5']);
    filter.vm.$emit('update:modelValue', ['6']);
    await flushPromises();
    expect(filter.props('modelValue')).toEqual(['6']);

    await wrapper.setProps({ open: false });
    await wrapper.setProps({ open: true, initialAssigneeIds: ['7'] });
    await flushPromises();
    expect(filter.props('modelValue')).toEqual(['7']);

    // Без параметра открытия прежние потребители продолжают восстанавливать черновик.
    const unscoped = await mountTask();
    expect(getAssignees(unscoped).props('modelValue')).toEqual(['99']);
  });

  it('при пустой явной подстановке не возвращает исполнителя предыдущей строки из черновика', async (): Promise<void> => {
    api.loadTaskDraft.mockResolvedValue({
      title: 'Черновик',
      description: '',
      assigneeIds: ['99'],
      dueDate: null,
      startDate: null,
      customAttributeValues: {},
      approvalStatus: '',
      priority: '',
      tags: [],
      taskNumber: 1
    });
    const wrapper = await mountTask({ initialAssigneeIds: [] });

    expect(getAssignees(wrapper).props('modelValue')).toEqual([]);
  });

  it('подставляет проект и доску, загружает колонки и разрешает поменять выбор', async (): Promise<void> => {
    const wrapper = await mountTask({
      initialLocation: { projectId: 10, boardId: 20 }
    });
    const picker = wrapper.getComponent({ name: 'TaskLocationPicker' });

    expect(picker.props('projectId')).toBe('10');
    expect(picker.props('boardId')).toBe('20');
    expect(picker.props('columnId')).toBe('');
    expect(picker.props('projectDisabled')).toBe(false);
    expect(picker.props('boardDisabled')).toBe(false);
    expect(api.fetchProjectBoards).toHaveBeenCalledWith(10);
    expect(api.fetchBoard).toHaveBeenCalledWith(20);
    expect(picker.props('columnOptions')).toEqual([
      { key: '30', value: 'К выполнению' }
    ]);
    expect(api.loadTaskDraft).toHaveBeenCalledWith(
      expect.objectContaining({ projectId: 0 })
    );

    picker.vm.$emit('update:projectId', '11');
    picker.vm.$emit('select-project', '11');
    await flushPromises();
    expect(picker.props('projectId')).toBe('11');
    expect(picker.props('boardId')).toBe('');
    expect(api.fetchProjectBoards).toHaveBeenLastCalledWith(11);
  });

  it('подставляет сохранённую колонку и обновляет её при следующем открытии', async (): Promise<void> => {
    api.fetchBoard.mockResolvedValue({
      ok: true,
      data: {
        columns: [
          { id: 30, title: 'К выполнению' },
          { id: 31, title: 'В работе' }
        ]
      }
    });
    const wrapper = await mountTask({
      initialLocation: { projectId: 10, boardId: 20, columnId: 30 }
    });
    const picker = wrapper.getComponent({ name: 'TaskLocationPicker' });

    expect(picker.props('columnId')).toBe('30');
    expect(picker.props('columnDisabled')).toBe(false);

    // Смена только колонки должна обновить подстановку в том же экземпляре окна.
    await wrapper.setProps({
      initialLocation: { projectId: 10, boardId: 20, columnId: 31 }
    });
    await flushPromises();
    expect(picker.props('columnId')).toBe('31');

    picker.vm.$emit('update:boardId', '20');
    picker.vm.$emit('select-board', '20');
    await flushPromises();
    expect(picker.props('columnId')).toBe('');
  });

  it('оставляет проект и доску без недоступной колонки и не отправляет её при сохранении', async (): Promise<void> => {
    const wrapper = await mountTask({
      initialLocation: { projectId: 10, boardId: 20, columnId: 999 }
    });
    const picker = wrapper.getComponent({ name: 'TaskLocationPicker' });

    expect(picker.props('projectId')).toBe('10');
    expect(picker.props('boardId')).toBe('20');
    expect(picker.props('columnId')).toBe('');
    await wrapper
      .get('[data-testid="ModalTask-TitleInput"]')
      .setValue('Задача без удалённой колонки');
    const saveButton = wrapper
      .findAllComponents({ name: 'YButton' })
      .find(button => button.props('dataTestid') === 'ModalTask-SaveBtn');
    if (!saveButton) throw new Error('Кнопка создания задачи не найдена');

    await saveButton.trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      location: { projectId: 10, boardId: 20, columnId: 0 }
    });
  });

  it('без явной подстановки не читает настройку таблицы и сохраняет фиксированное расположение проекта', async (): Promise<void> => {
    localStorage.setItem(
      'production-workload-task-location:executer:41',
      JSON.stringify({ projectId: 10, boardId: 20 })
    );
    const unscoped = await mountTask();
    const emptyPicker = unscoped.getComponent({ name: 'TaskLocationPicker' });
    expect(emptyPicker.props('projectId')).toBe('');
    expect(emptyPicker.props('boardId')).toBe('');
    expect(api.fetchProjectBoards).not.toHaveBeenCalled();
    await unscoped
      .get('[data-testid="ModalTask-TitleInput"]')
      .setValue('Задача без подстановки');
    const saveButton = unscoped
      .findAllComponents({ name: 'YButton' })
      .find(button => button.props('dataTestid') === 'ModalTask-SaveBtn');
    if (!saveButton) throw new Error('Кнопка создания задачи не найдена');

    expect(saveButton.props('disabled')).toBe(false);
    await saveButton.trigger('click');
    expect(unscoped.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      location: { projectId: 0, boardId: 0, columnId: 0 }
    });

    const fixed = await mountTask({ projectId: 10, boardId: 20, columnId: 30 });
    const fixedPicker = fixed.getComponent({ name: 'TaskLocationPicker' });
    expect(fixedPicker.props('projectId')).toBe('10');
    expect(fixedPicker.props('boardId')).toBe('20');
    expect(fixedPicker.props('columnId')).toBe('30');
    expect(fixedPicker.props('projectDisabled')).toBe(true);
    expect(fixedPicker.props('boardDisabled')).toBe(true);
    expect(api.loadTaskDraft).toHaveBeenLastCalledWith(
      expect.objectContaining({ projectId: 10, columnId: 30 })
    );
  });

  it('сбрасывает недоступный проект и позволяет выбрать другой', async (): Promise<void> => {
    const wrapper = await mountTask({
      initialLocation: { projectId: 999, boardId: 20, columnId: 30 }
    });
    const picker = wrapper.getComponent({ name: 'TaskLocationPicker' });

    expect(picker.props('projectId')).toBe('');
    expect(picker.props('boardId')).toBe('');
    expect(picker.props('columnId')).toBe('');
    expect(api.fetchProjectBoards).not.toHaveBeenCalled();
    expect(api.fetchBoard).not.toHaveBeenCalled();
  });

  it('оставляет доступный проект, если сохранённой доски в нём больше нет', async (): Promise<void> => {
    const wrapper = await mountTask({
      initialLocation: { projectId: 10, boardId: 999, columnId: 30 }
    });
    const picker = wrapper.getComponent({ name: 'TaskLocationPicker' });

    expect(picker.props('projectId')).toBe('10');
    expect(picker.props('boardId')).toBe('');
    expect(picker.props('columnId')).toBe('');
    expect(api.fetchProjectBoards).toHaveBeenCalledWith(10);
    expect(api.fetchBoard).not.toHaveBeenCalled();
  });
});
