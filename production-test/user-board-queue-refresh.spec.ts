import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  enableAutoUnmount,
  flushPromises,
  shallowMount,
  type VueWrapper
} from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import TaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useUsersStore } from '@/stores/users';
import {
  IzdType,
  StockOrderType,
  WorkStartCalcType,
  tablesEnumConfig,
  type ResourceQueueSnapshot
} from '@pksep/zod-shared';
import type { IExecutorBoardTask } from '@/views/Production/ProductionTask/interface/executor-board-tasks';
import { addExecutorBoardTaskWorkload } from '@/views/Production/ProductionTask/utils/executor-board-task-rows';

const api = vi.hoisted(() => ({
  queue: vi.fn(),
  formQueue: vi.fn(),
  production: vi.fn(),
  workload: vi.fn(),
  start: vi.fn(),
  saveStart: vi.fn()
}));

const board = vi.hoisted(() => ({
  state: {
    tasks: [] as IExecutorBoardTask[],
    loading: false,
    initialized: true,
    failed: false
  }
}));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({
    fetchResourceQueue: api.queue,
    fetchFormExecutorQueue: api.formQueue,
    fetchGetTaskByUser: api.production,
    fetchWorkloadByEntity: api.workload,
    fetchGetStartTimeByUserID: api.start,
    fetchSetStartTimeByUserId: api.saveStart
  })
}));

vi.mock(
  '@/views/Production/ProductionTask/extensions/use-executor-board-tasks',
  async () => {
    const { reactive } = await import('vue');
    board.state = reactive(board.state);

    return {
      useExecutorBoardTasks: (): object => ({
        state: board.state,
        reload: vi.fn()
      })
    };
  }
);

enableAutoUnmount(afterEach);
let page: VueWrapper;

/** Создаёт задачу, включённую в общую очередь сотрудника. */
const task = (): IExecutorBoardTask => ({
  id: 99,
  projectId: 1,
  title: 'Задача между сборкой и деталью',
  columnStatus: 'in_progress',
  timeNormMinutes: 60,
  startDate: '2026-11-27T05:00:00Z',
  dueDate: '2026-11-30T13:00:00Z',
  assignees: [{ userId: 1 }]
});

it.each([
  ['queued', undefined, 60],
  ['in_progress', undefined, 60],
  ['completed', undefined, 0],
  ['archived', undefined, 0],
  ['queued', false, 0],
  ['completed', true, 60]
] as const)(
  'считает загрузку задачи по правилам колонок проекта: %s (%s)',
  (columnStatus, isProductionInProgress, minutes): void => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(2026, 10, 27, 8));
      const workload = addExecutorBoardTaskWorkload(
        [],
        [{ ...task(), columnStatus, isProductionInProgress }],
        47
      );
      const total = workload
        .flatMap(row => row.days)
        .reduce((sum, day) => sum + day.startWorkloadMinutes, 0);
      expect(total).toBe(minutes);
    } finally {
      vi.useRealTimers();
    }
  }
);

/** Ответ очереди после штатного пересчёта сервера. */
const snapshot = (): ResourceQueueSnapshot => ({
  entityType: StockOrderType.ass,
  resourceId: 47,
  revision: 1,
  pending: false,
  queueStart: null,
  sourceAfter: null,
  items: [],
  tasks: [],
  hasResettableChanges: false
});

beforeEach(async (): Promise<void> => {
  vi.resetAllMocks();
  board.state.tasks = [task()];
  api.queue.mockResolvedValue(snapshot());
  api.start.mockResolvedValue({ time: '2026-11-27T05:00:00Z' });
  api.workload.mockResolvedValue([]);
  api.production.mockResolvedValue({
    positions: [],
    count: 0,
    user: { id: 47, login: 'Исполнитель' },
    totalData: {}
  });
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: ['production.tasks:view', 'production.tasks:update']
  });
});

/** Монтирует страницу с реальным календарём и таблицей для проверки линии. */
const mountPage = async (renderQueue = false): Promise<VueWrapper> => {
  // Остальные сценарии проверяют обновления страницы через стабы.
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/user/:userId', component: { render: (): null => null } }]
  });
  await router.push('/user/47');
  const wrapper = shallowMount(TaskByUser, {
    props: { userId: '47', taskId: null },
    global: {
      plugins: [router],
      renderStubDefaultSlot: true,
      stubs: {
        BasePage: { template: '<main><slot/></main>' },
        Accordion: {
          template: '<section><slot name="title"/><slot/></section>'
        },
        ...(renderQueue
          ? {
              Calendar: false,
              DateTimePicker: false,
              TimePicker: false,
              InputNumber: false,
              PopoverWrapper: {
                props: ['open'],
                template: '<div><slot name="trigger"/><slot v-if="open"/></div>'
              },
              ExecutiveContent: false,
              Draggable: false,
              YTable: {
                template: '<table><slot name="body-group"/></table>'
              },
              YTableRow: { template: '<tr><slot/></tr>' },
              YTableTd: { template: '<td><slot/></td>' }
            }
          : { YCalendar: { props: ['setDate'], template: '<div/>' } }),
        YButton: {
          props: ['disabled'],
          template: '<button :disabled="disabled"><slot/></button>'
        }
      }
    }
  });
  await flushPromises();
  api.queue.mockClear();
  api.production.mockClear();
  api.workload.mockClear();
  api.start.mockClear();

  return wrapper;
};

it.each([false, true])(
  'проверяет норму задачи из колонки «В очереди» только при включении в ёлочку: %s',
  async (inQueue): Promise<void> => {
    const start = '2026-12-22T05:00:00.000Z';
    const nextStart = '2026-12-22T05:26:00.000Z';
    const taskId = task().id;
    const queuedTask = {
      ...task(),
      columnStatus: 'queued',
      isProductionInProgress: false,
      timeNormMinutes: 0,
      startDate: start
    };
    vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
    api.production.mockImplementation(async () => ({
      positions: [],
      count: 0,
      user: { id: 47, login: 'Исполнитель' },
      queueRows: [
        {
          operationPositionId: 24447,
          assignmentId: null,
          startTime: start,
          calculatedCreateTime: nextStart
        },
        {
          operationPositionId: 24448,
          assignmentId: null,
          startTime: nextStart,
          calculatedCreateTime: '2026-12-22T05:38:00.000Z'
        }
      ],
      totalData: {}
    }));
    api.queue.mockResolvedValue({
      ...snapshot(),
      tasks: inQueue
        ? [{ taskId, startTime: new Date(start), isManualStartTime: false }]
        : []
    });
    board.state.tasks = [queuedTask];
    const wrapper = await mountPage();
    const notice = wrapper.getComponent({ name: 'QueueViolationNotice' });
    expect(notice.props('violation')).toBeNull();

    board.state.tasks = [{ ...queuedTask, timeNormMinutes: 180 }];
    await flushPromises();

    expect(api.production).toHaveBeenCalledOnce();
    expect(
      wrapper.getComponent({ name: 'ExecutiveContent' }).props('additionalRows')
    ).toEqual([
      expect.objectContaining({
        id: taskId,
        timeNormMinutes: 180,
        startTimeValue: start,
        endTimeValue: new Date('2026-12-22T08:00:00.000Z')
      })
    ]);
    expect(notice.props('violation')).toEqual(
      inQueue ? { taskId, assignmentId: null } : null
    );
  }
);

it('показывает в календаре начало первой работы за линией среди операций ЧПУ', async (): Promise<void> => {
  const requestedStart = new Date('2026-12-09T10:00:00+01:00');
  const firstWorkStart = new Date('2026-12-10T13:51:00+01:00');
  const positions = [
    { startTime: '2026-12-09T14:01:00+01:00', isCnc: true },
    { startTime: '2026-12-10T08:51:00+01:00', isCnc: true },
    { startTime: '2026-12-10T13:21:00+01:00', isCnc: true },
    { startTime: firstWorkStart.toISOString(), isCnc: false }
  ].map((position, index) => ({
    ...position,
    productionItemId: 100 + index,
    operationPositionId: 23865 + index,
    productionTaskId: 981,
    entity: { id: 1, designation: '040.2.3-01.000 СБ', name: 'Гидроцилиндр' },
    entityType: IzdType.cbed,
    operationPosType: StockOrderType.ass,
    workStartCalcType: WorkStartCalcType.automatic,
    myQuantity: 1,
    remainingByProductionTask: 1
  }));
  vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
  board.state.tasks = [];
  api.start.mockResolvedValue({ id: 1, time: requestedStart.toISOString() });
  api.production.mockResolvedValue({
    positions,
    count: positions.length,
    user: { id: 47, login: 'Исполнитель' },
    totalData: {}
  });
  const wrapper = await mountPage(true);
  const table = wrapper.getComponent({ name: 'ExecutiveContent' });
  const calendar = wrapper.getComponent({ name: 'Calendar' });

  // Проверяем реальную линию, выбранную дату календаря и исходную опору очереди.
  expect(table.get('[data-queue-start-edge]').attributes('data-row-key')).toBe(
    'production:23868:primary'
  );
  expect(table.findAll('[data-before-queue-start]')).toHaveLength(3);
  expect(table.props('queueStart')).toEqual(requestedStart);
  expect(calendar.props('setDate')).toEqual(firstWorkStart);
  expect(calendar.get('button[aria-label="Установка времени"]').text()).toBe(
    firstWorkStart.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit'
    })
  );
  expect(api.saveStart).not.toHaveBeenCalled();

  // Подтверждение уже показанного времени не передвигает работы.
  calendar.vm.$emit('change', firstWorkStart);
  await flushPromises();
  expect(api.saveStart).not.toHaveBeenCalled();

  // Пользователь по-прежнему может явно выбрать 9 декабря, 10:00.
  api.saveStart.mockResolvedValue({
    id: 1,
    time: requestedStart.toISOString()
  });
  calendar.vm.$emit('change', requestedStart);
  await flushPromises();
  expect(api.saveStart).toHaveBeenCalledOnce();
  expect(api.saveStart).toHaveBeenCalledWith({
    userId: 47,
    time: requestedStart.toISOString()
  });
  expect(calendar.props('setDate')).toEqual(firstWorkStart);
});

it.each([false, true])(
  'сохраняет открытое окно и введённое время при фоновом обновлении, дата из строки очереди: %s',
  async (useRowStart): Promise<void> => {
    vi.spyOn(useUsersStore(), 'getAllUsers').mockResolvedValue([]);
    const savedStart = new Date(2026, 11, 25, useRowStart ? 7 : 8);
    const boardTask = task();
    if (useRowStart)
      boardTask.startDate = new Date(2026, 11, 25, 8).toISOString();

    board.state.tasks = [boardTask];
    api.start.mockResolvedValue({ id: 1, time: savedStart.toISOString() });
    const wrapper = await mountPage(true);
    const calendar = wrapper.getComponent({ name: 'Calendar' });
    const trigger = calendar.get('button[aria-label="Установка времени"]');
    const dialog = '[role="dialog"][aria-label="Установка начала работ"]';

    await trigger.trigger('click');
    expect(calendar.find(dialog).exists()).toBe(true);

    // Фоновый ответ Board запускает чтение даты и строк очереди.
    board.state.tasks = [{ ...boardTask, timeNormMinutes: 120 }];
    await flushPromises();
    expect(api.start).toHaveBeenCalledOnce();
    expect(calendar.find(dialog).exists()).toBe(true);

    const hours = '.time-picker__input_hour input';
    const minutes = '.time-picker__input_minute input';
    await calendar.get<HTMLInputElement>(hours).setValue('09');
    await calendar.get<HTMLInputElement>(minutes).setValue('37');

    board.state.tasks = [{ ...boardTask, timeNormMinutes: 180 }];
    await flushPromises();
    expect(api.start).toHaveBeenCalledTimes(2);
    expect(calendar.find(dialog).exists()).toBe(true);
    expect(calendar.get<HTMLInputElement>(hours).element.value).toBe('09');
    expect(calendar.get<HTMLInputElement>(minutes).element.value).toBe('37');
    expect(trigger.text()).toBe('08:00');
    expect(api.saveStart).not.toHaveBeenCalled();
  }
);

describe('обновление общей ёлочки после изменений Board', (): void => {
  beforeEach(async (): Promise<void> => {
    page = await mountPage();
  });

  it('переносит линию с точными секундами без сдвига работ, а календарь сохраняет прежний режим', async (): Promise<void> => {
    const boundary = new Date('2026-12-02T07:35:36.123Z');
    api.saveStart.mockResolvedValue({ id: 1, time: boundary.toISOString() });
    api.start.mockResolvedValue({ id: 1, time: boundary.toISOString() });
    const table = page.getComponent({ name: 'ExecutiveContent' });
    const before = { operationPositionId: 8, assignmentId: null };
    api.queue.mockResolvedValue({ ...snapshot(), queueStartBefore: before });
    table.vm.$emit('queue-start-change', boundary, before);
    table.vm.$emit('queue-start-change', boundary, before);
    await flushPromises();

    expect(api.saveStart).toHaveBeenCalledTimes(1);
    expect(api.saveStart).toHaveBeenCalledWith({
      userId: 47,
      time: boundary.toISOString(),
      preserveQueueDates: true,
      queueRevision: 1,
      queueStartBefore: before
    });
    expect(table.props('queueStart')).toEqual(boundary);
    expect(table.props('queueStartBefore')).toEqual(before);
    expect(table.props('queueBusy')).toBe(false);

    const calendarDate = new Date('2026-12-03T08:12:34Z');
    const minute = new Date('2026-12-03T08:12:00Z');
    api.saveStart.mockResolvedValue({ id: 1, time: minute.toISOString() });
    api.start.mockResolvedValue({ id: 1, time: minute.toISOString() });
    api.queue.mockResolvedValue(snapshot());
    page
      .getComponent('[data-testid="TaskByUser-Content-Automatic-DatePicter"]')
      .vm.$emit('change', calendarDate);
    await flushPromises();

    expect(api.saveStart).toHaveBeenLastCalledWith({
      userId: 47,
      time: minute.toISOString()
    });
  });

  it('обновляет поле начала после завершения фонового пересчёта по отметке', async (): Promise<void> => {
    vi.useFakeTimers();
    try {
      const source = { operationPositionId: 8, assignmentId: null };
      api.queue.mockResolvedValue({
        ...snapshot(),
        pending: true,
        items: [source]
      });
      page
        .getComponent({ name: 'ExecutiveContent' })
        .vm.$emit('queue-operation-completed', source);
      await vi.advanceTimersByTimeAsync(6750);
      expect(api.start).not.toHaveBeenCalled();

      api.queue.mockResolvedValue(snapshot());
      api.start.mockResolvedValue({ time: '2026-12-28T13:05:00Z' });
      await vi.advanceTimersByTimeAsync(750);
      await flushPromises();

      const calendar = page.getComponent(
        '[data-testid="TaskByUser-Content-Automatic-DatePicter"]'
      );
      expect(calendar.props('setDate')).toEqual(
        new Date('2026-12-28T13:05:00Z')
      );
      expect(api.saveStart).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('показывает стандартный лоадер страницы до получения обновлённых строк', async (): Promise<void> => {
    let finishReload!: () => void;
    api.formQueue.mockResolvedValue(snapshot());
    api.production.mockImplementationOnce(async (): Promise<object> => {
      await new Promise<void>(resolve => {
        finishReload = resolve;
      });

      return { positions: [], count: 0, user: { id: 47 }, totalData: {} };
    });
    const button = page.get('[data-testid="TaskByUser-FormQueue"]');
    const progress = '[data-testid="TaskByUser-Loader"]';
    await button.trigger('click');
    await button.trigger('click');
    await flushPromises();
    expect(api.formQueue).toHaveBeenCalledOnce();
    expect(page.find(progress).exists()).toBe(true);
    expect(button.attributes('disabled')).toBeDefined();

    finishReload();
    await flushPromises();
    expect(page.find(progress).exists()).toBe(false);

    api.formQueue.mockRejectedValueOnce(new Error('Ошибка пересчёта'));
    await button.trigger('click');
    await flushPromises();
    expect(api.formQueue).toHaveBeenCalledTimes(2);
    expect(page.find(progress).exists()).toBe(false);
  });

  it('показывает нарушение на задаче без ПЗ и сохраняет плашку в фильтре «Доска задач»', async (): Promise<void> => {
    const target = { taskId: 99, assignmentId: null };
    api.production.mockResolvedValue({
      positions: [],
      count: 0,
      user: { id: 47, login: 'Исполнитель' },
      queueViolation: null,
      queueViolations: [target]
    });
    board.state.tasks = [{ ...task(), timeNormMinutes: 120 }];
    await flushPromises();

    const notice = page.getComponent({ name: 'QueueViolationNotice' });
    expect(notice.props('violation')).toEqual(target);
    page
      .getComponent({ name: 'FilterStartTime' })
      .vm.$emit('update:modelValue', 'board');
    await flushPromises();
    expect(notice.props('violation')).toEqual(target);
    expect(
      page.getComponent({ name: 'ExecutiveContent' }).props('positions')
    ).toEqual([]);

    // Завершённая задача исчезает из видимых строк и больше не является целью.
    board.state.tasks = [{ ...task(), columnStatus: 'done' }];
    await flushPromises();
    expect(notice.props('violation')).toBeNull();
  });

  it('показывает начало доступной смены из календаря без сохранения запасной даты', async (): Promise<void> => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date(2026, 10, 27, 23, 45));
      api.start.mockResolvedValue({ time: '2026-11-27T05:00:00Z' });
      board.state.tasks = [{ ...task(), timeNormMinutes: 120 }];
      await flushPromises();

      const calendar = page.getComponent(
        '[data-testid="TaskByUser-Content-Automatic-DatePicter"]'
      );
      expect(calendar.props('setDate')).toEqual(
        new Date('2026-11-27T05:00:00Z')
      );
      expect(api.saveStart).not.toHaveBeenCalled();

      vi.setSystemTime(new Date(2026, 10, 28, 0, 15));
      api.start.mockResolvedValue({ time: '2026-11-30T05:00:00Z' });
      board.state.tasks = [{ ...task(), timeNormMinutes: 180 }];
      await flushPromises();
      expect(calendar.props('setDate')).toEqual(
        new Date('2026-11-30T05:00:00Z')
      );
      expect(api.saveStart).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it.each(['norm', 'status'])(
    'обновляет даты операций после пересчёта задачи: %s',
    async (change): Promise<void> => {
      api.start.mockResolvedValueOnce({ time: '2026-11-27T06:17:00Z' });
      let finish: (value: ReturnType<typeof snapshot>) => void = (): void => {};
      api.queue.mockImplementationOnce(
        () =>
          new Promise<ResourceQueueSnapshot>(resolve => {
            finish = resolve;
          })
      );
      board.state.tasks = [
        {
          ...task(),
          ...(change === 'norm'
            ? { timeNormMinutes: 120 }
            : { columnStatus: 'completed' })
        }
      ];
      await flushPromises();
      expect(api.queue).toHaveBeenCalledOnce();
      expect(api.production).not.toHaveBeenCalled();

      finish(snapshot());
      await flushPromises();
      expect(api.production).toHaveBeenCalledOnce();
      expect(api.workload).toHaveBeenCalledOnce();
      const calendar = page.getComponent(
        '[data-testid="TaskByUser-Content-Automatic-DatePicter"]'
      );
      expect(calendar.props('setDate').toISOString()).toBe(
        '2026-11-27T06:17:00.000Z'
      );
      expect(api.saveStart).not.toHaveBeenCalled();
    }
  );

  it('не теряет обновление дат, если повторный ответ Board пришёл во время ожидания', async (): Promise<void> => {
    let finish: (value: ResourceQueueSnapshot) => void = (): void => {};
    api.queue.mockImplementationOnce(
      () =>
        new Promise<ResourceQueueSnapshot>(resolve => {
          finish = resolve;
        })
    );
    board.state.tasks = [{ ...task(), timeNormMinutes: 120 }];
    await flushPromises();
    expect(api.production).not.toHaveBeenCalled();

    board.state.tasks = [{ ...task(), timeNormMinutes: 120 }];
    await flushPromises();
    expect(api.production).toHaveBeenCalledOnce();

    finish(snapshot());
    await flushPromises();
    expect(api.production).toHaveBeenCalledOnce();
    expect(api.workload).toHaveBeenCalledOnce();
  });

  it('не перечитывает операции при повторном ответе Board с теми же работами', async (): Promise<void> => {
    board.state.tasks = [task()];
    await flushPromises();
    expect(api.queue).toHaveBeenCalledOnce();
    expect(api.production).not.toHaveBeenCalled();
    expect(api.workload).not.toHaveBeenCalled();
  });

  it('подхватывает расчёт, завершившийся после обновления карточки Board', async (): Promise<void> => {
    api.queue.mockResolvedValueOnce({ ...snapshot(), revision: 2 });
    board.state.tasks = [task()];
    await flushPromises();
    expect(api.production).toHaveBeenCalledOnce();
    expect(api.workload).toHaveBeenCalledOnce();
  });

  it('показывает сентябрьское начало и новый срок из редактора задачи', async (): Promise<void> => {
    const start = '2026-09-10T06:00:00.000Z';
    const due = '2026-10-14T06:00:00.000Z';
    api.queue.mockResolvedValueOnce({
      ...snapshot(),
      revision: 2,
      tasks: [
        { taskId: 99, startTime: new Date(start), isManualStartTime: true }
      ]
    });
    board.state.tasks = [{ ...task(), startDate: start, dueDate: due }];
    await flushPromises();

    const rows = page
      .getComponent({ name: 'ExecutiveContent' })
      .props('additionalRows');
    expect(rows[0]).toMatchObject({
      startTimeValue: start,
      isManualStartTime: true
    });
    expect(rows[0].cells[tablesEnumConfig.calculateNeedsTime]).toContain(
      '10.09.2026'
    );
    expect(rows[0].cells[tablesEnumConfig.calculatedCreateTime]).toContain(
      '14.10.2026'
    );
  });
});
