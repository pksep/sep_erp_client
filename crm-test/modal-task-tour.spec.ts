import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, type VNode } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import App from '@/App.vue';
import { useOnboardingStore } from '@/stores/onboarding';
import ModalTask from '@/views/TaskBoard/ModalTask.vue';
import type { ITask } from '@/views/TaskBoard/interface/task-card';

vi.unmock('@/extensions/use-tour');

vi.mock('@/api/board', async importOriginal => ({
  ...(await importOriginal<typeof import('@/api/board')>()),
  default: () => ({ fetchProjects: async () => ({ ok: true, data: [] }) })
}));

enableAutoUnmount(afterEach);

const task: ITask = {
  id: 1,
  taskNumber: 14,
  title: 'Проверить сборку',
  description: '',
  controllerIds: ['17'],
  assigneeIds: [],
  priority: '',
  tags: [],
  dueDate: new Date('2026-12-17T10:00:00Z'),
  startDate: new Date('2026-12-17T08:00:00Z'),
  customAttributeValues: {},
  approvalStatus: '',
  columnId: 1,
  order: 0,
  parentTaskId: null
};

/** Подготавливает маршрут без серверных запросов и страницы доски. */
async function createTaskTourRouter(): Promise<Router> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: (): null => null } }]
  });
  await router.push('/');

  return router;
}

/** Запускает тур штатной кнопкой в указанном окне. */
function startTaskTour(dialog: Element): void {
  const button = dialog.querySelector<HTMLButtonElement>(
    'button[aria-label="Помощь по задаче"]'
  );
  expect(button).not.toBeNull();
  button?.click();
}

describe('Тур окна задачи', () => {
  it('подсвечивает только подзадачу, когда родительская задача остаётся открытой', async (): Promise<void> => {
    const subtask = { ...task, id: 2, taskNumber: 15, parentTaskId: task.id };
    const router = await createTaskTourRouter();
    const openedTasks = defineComponent({
      render: (): VNode =>
        h('div', [
          h(ModalTask, {
            open: true,
            task,
            allTasks: [task, subtask],
            dataTestid: 'TourParent'
          }),
          h(ModalTask, {
            open: true,
            task: subtask,
            allTasks: [task, subtask],
            dataTestid: 'TourSubtask'
          })
        ])
    });
    mount(openedTasks, {
      attachTo: document.body,
      global: {
        plugins: [router],
        stubs: { transition: false, TiptapEditor: true, TaskComments: true }
      }
    });
    await flushPromises();

    const parentDialog = document.querySelector('[data-testid="TourParent"]');
    const subtaskDialog = document.querySelector('[data-testid="TourSubtask"]');
    expect(parentDialog).not.toBeNull();
    expect(subtaskDialog).not.toBeNull();
    if (!parentDialog || !subtaskDialog) return;

    startTaskTour(parentDialog);
    const onboarding = useOnboardingStore();
    expect(onboarding.activeTour.map(step => step.content.title)).toContain(
      'Подзадачи'
    );

    startTaskTour(subtaskDialog);
    const [main, ...fields] = onboarding.activeTour;
    expect(main?.content.title).toBe('Задача');
    expect(
      document.querySelector(main.attachTo.element) === subtaskDialog
    ).toBe(true);
    expect(fields.map(step => step.content.title)).toContain(
      'Родительская задача'
    );
    expect(fields.map(step => step.content.title)).not.toContain('Подзадачи');
    for (const step of fields) {
      expect(
        subtaskDialog.contains(document.querySelector(step.attachTo.element))
      ).toBe(true);
      expect(
        parentDialog.contains(document.querySelector(step.attachTo.element))
      ).toBe(false);
    }
  });

  it('показывает действия только для текущего режима создания или архива', async (): Promise<void> => {
    const router = await createTaskTourRouter();
    const wrapper = mount(ModalTask, {
      props: { open: true },
      attachTo: document.body,
      global: {
        plugins: [router],
        stubs: { transition: false, TiptapEditor: true, TaskComments: true }
      }
    });
    await flushPromises();
    const dialog = document.querySelector('[data-testid="ModalTask"]');
    expect(dialog).not.toBeNull();
    if (!dialog) return;

    const onboarding = useOnboardingStore();
    startTaskTour(dialog);
    expect(onboarding.activeTour.map(step => step.content.title)).toEqual(
      expect.arrayContaining(['Отмена', 'Создать'])
    );
    expect(onboarding.activeTour.map(step => step.content.title)).not.toContain(
      'В архив'
    );

    await wrapper.setProps({ task: { ...task, isArchived: true } });
    startTaskTour(dialog);
    expect(onboarding.activeTour.map(step => step.content.title)).toContain(
      'Вернуть из архива'
    );
    expect(onboarding.activeTour.map(step => step.content.title)).not.toContain(
      'Создать'
    );
  });

  it.each(['кнопкой', 'Enter'])(
    'закрывает последний шаг %s и оставляет окно задачи открытым',
    async (finishMethod): Promise<void> => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          {
            path: '/',
            component: { render: (): VNode => h(ModalTask, { open: true }) }
          }
        ]
      });
      await router.push('/');

      const wrapper = mount(App, {
        attachTo: document.body,
        global: {
          plugins: [router],
          stubs: { transition: false, TiptapEditor: true, TaskComments: true }
        }
      });
      await flushPromises();

      const taskDialog = document.querySelector('[data-testid="ModalTask"]');
      startTaskTour(taskDialog!);
      await flushPromises();

      const onboarding = useOnboardingStore();
      const tourDialog = wrapper.get<HTMLDialogElement>('.tour-dialog');
      const lastIndex = onboarding.activeTour.length - 1;

      for (let index = 0; index < lastIndex; index += 1) {
        window.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight' })
        );
        await flushPromises();
      }

      expect(tourDialog.get('.base-tour__title').text()).toBe('Создать');
      const close = tourDialog.get('.base-tour__buttons button:last-child');
      expect(close.text()).toBe('Закрыть');

      if (finishMethod === 'Enter') {
        await close.trigger('keydown', { key: 'Enter' });
        await flushPromises();

        // После закрытия отпускание той же клавиши приходит на кнопку запуска.
        const help = taskDialog!.querySelector<HTMLButtonElement>(
          'button[aria-label="Помощь по задаче"]'
        );
        help!.dispatchEvent(
          new KeyboardEvent('keyup', {
            key: 'Enter',
            bubbles: true,
            cancelable: true
          })
        );
      } else {
        await close.trigger('click');
      }
      await flushPromises();

      expect(onboarding.isTourRunning).toBe(false);
      expect(tourDialog.element.open).toBe(false);
      expect(taskDialog!.hasAttribute('open')).toBe(true);
    }
  );
});
