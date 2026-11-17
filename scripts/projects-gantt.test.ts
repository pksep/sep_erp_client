import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import type {
  IBoardProjectItem,
  IBoardUserOption
} from '../src/stores/task-board-projects';
import type {
  IGanttProjectState,
  IGanttTask
} from '../src/views/TaskBoard/interface/projects-gantt';
import {
  GANTT_DAY_WIDTH,
  GANTT_ROW_HEIGHT,
  GANTT_SELF_ASSIGNEE,
  filterGanttProjectStates,
  ganttDayOrdinal,
  getGanttAssigneeIds,
  getGanttAssigneeOptions,
  getGanttBar,
  getGanttTaskBackground,
  getGanttDays,
  getGanttMonths,
  getGanttRange,
  getGanttRows,
  getGanttSelfUser,
  getGanttTaskContext,
  getGanttWindow,
  shouldRoundGanttProjectBottom
} from '../src/views/TaskBoard/utils/projects-gantt';
import { resolveProjectsView } from '../src/views/TaskBoard/utils/projects-view';
import {
  COLUMN_STATUS_OPTIONS,
  normalizeColumnStatus
} from '../src/views/TaskBoard/utils/column-status';

/** Создаёт независимый снимок задачи без обращения к рабочему серверу. */
function task(startDate: Date, dueDate: Date | null, id = 1): IGanttTask {
  return {
    boardId: 10,
    columnStatus: null,
    columnColor: null,
    task: {
      id,
      taskNumber: id,
      createdById: 1,
      title: `Task ${id}`,
      description: '',
      assigneeIds: [],
      priority: '',
      tags: [],
      dueDate,
      startDate,
      customAttributeValues: {},
      approvalStatus: '',
      columnId: 20,
      order: id,
      parentTaskId: null
    }
  };
}

describe('task condition colors in Gantt', () => {
  const today = new Date(2026, 9, 5);
  const backgrounds = {
    completed:
      'color-mix(in srgb, var(--status-success) 20%, var(--taskboard-green-bg))',
    overdue:
      'color-mix(in srgb, var(--status-error) 20%, var(--taskboard-red-bg))',
    in_progress:
      'color-mix(in srgb, var(--text-brand) 20%, var(--taskboard-blue-bg))',
    queued:
      'color-mix(in srgb, var(--status-warning) 30%, var(--taskboard-orangeLight-bg))',
    neutral:
      'color-mix(in srgb, var(--surface-disabled, #E7E7E7) 20%, var(--surface-overlay))'
  } as const;

  it.each([
    { status: 'completed', background: backgrounds.completed },
    { status: 'in_progress', background: backgrounds.in_progress },
    { status: 'queued', background: backgrounds.queued },
    { status: 'archived', background: backgrounds.neutral },
    { status: null, background: backgrounds.neutral }
  ] as const)(
    'uses the condition color for status $status before the deadline',
    ({ status, background }): void => {
      const entry = task(today, new Date(2026, 9, 6));
      entry.columnStatus = status;
      expect(getGanttTaskBackground(entry, today)).toBe(background);
    }
  );

  it.each([
    'var(--calendar-pink-stroke)',
    'var(--taskboard-purpleLight-bg)',
    'var(--tag-blue, #3AD8FF)',
    '#123456'
  ])(
    'does not replace condition colors with column color %s',
    (color): void => {
      const entry = task(new Date(2026, 9, 1), new Date(2026, 9, 6));
      entry.columnColor = color;

      for (const status of ['completed', 'in_progress', 'queued'] as const) {
        entry.columnStatus = status;
        expect(getGanttTaskBackground(entry, today)).toBe(backgrounds[status]);
      }

      entry.task.dueDate = new Date(2026, 9, 4);
      expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.overdue);
    }
  );

  it('updates the color when the condition changes, preserving task data', (): void => {
    const entry = task(today, new Date(2026, 9, 6));
    const originalTask = { ...entry.task };
    entry.columnStatus = 'queued';
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.queued);

    entry.columnStatus = 'in_progress';
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.in_progress);
    expect(getGanttTaskBackground(entry, new Date(2026, 9, 7))).toBe(
      backgrounds.overdue
    );

    entry.columnStatus = 'completed';
    expect(getGanttTaskBackground(entry, new Date(2026, 9, 7))).toBe(
      backgrounds.completed
    );
    expect(entry.task).toEqual(originalTask);
  });

  it('keeps the existing column status selector and review normalization', (): void => {
    expect(
      COLUMN_STATUS_OPTIONS.map(option => [option.label, option.type])
    ).toEqual([
      ['В очереди', 'orange'],
      ['В работе', 'blue'],
      ['Завершено / На проверку', 'green'],
      ['Архив', 'disabled']
    ]);
    for (const value of [undefined, null, '', 'red', 'В Работе']) {
      expect(normalizeColumnStatus(value)).toBeNull();
    }
    expect(normalizeColumnStatus('in_review')).toBe('completed');
  });

  it.each([null, 'queued', 'in_progress', 'archived'] as const)(
    'marks unfinished overdue status %s red',
    (status): void => {
      const entry = task(new Date(2026, 9, 1), new Date(2026, 9, 4, 23, 59));
      entry.columnStatus = status;
      expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.overdue);
    }
  );

  it('keeps completed tasks green even after their execution date', (): void => {
    const entry = task(new Date(2026, 9, 1), new Date(2026, 9, 4, 23, 59));
    entry.columnStatus = 'completed';
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.completed);
  });

  it('does not mark today overdue and handles a task without an end date', (): void => {
    const entry = task(today, today);
    entry.columnStatus = 'in_progress';
    expect(getGanttTaskBackground(entry, new Date(2026, 9, 5, 23, 59))).toBe(
      backgrounds.in_progress
    );

    entry.task.dueDate = null;
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.in_progress);
    entry.columnStatus = null;
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.neutral);
  });

  it('does not invent an overdue date from an invalid legacy value', (): void => {
    const entry = task(today, new Date('invalid'));
    entry.columnStatus = 'queued';
    expect(getGanttTaskBackground(entry, today)).toBe(backgrounds.queued);
  });
});

/** Создаёт доступный проект для проверки группировки строк. */
function project(id: number): IBoardProjectItem {
  return {
    id,
    title: `Project ${id}`,
    prefix: `P${id}`,
    createdById: 1,
    membersCount: 1,
    membersIds: ['1'],
    createdAt: '2026-10-02',
    isFavorite: false,
    description: '',
    tags: [],
    taskAttributeDefinitions: []
  };
}

const today = new Date(2026, 9, 2);
const range = getGanttRange([], today);

describe('projects view and inline task context', () => {
  it('restores the last view unless the URL explicitly chooses another one', (): void => {
    expect(resolveProjectsView(undefined, 'gantt')).toBe('gantt');
    expect(resolveProjectsView(undefined, 'main')).toBe('main');
    expect(resolveProjectsView('main', 'gantt')).toBe('main');
    expect(resolveProjectsView('gantt', 'main')).toBe('gantt');
    expect(resolveProjectsView(undefined, 'invalid')).toBe('main');
    expect(resolveProjectsView(['gantt'], undefined)).toBe('main');
  });

  it('resolves inline task URLs only for an available project and a valid task ID', (): void => {
    expect(getGanttTaskContext('1', '67', [project(1)])).toEqual({
      projectId: 1,
      taskId: 67
    });
    expect(getGanttTaskContext('2', '67', [project(1)])).toBeNull();
    for (const invalid of [
      undefined,
      [],
      ['67'],
      '',
      '0',
      '-1',
      '1.5',
      'NaN',
      '9007199254740992'
    ]) {
      expect(getGanttTaskContext('1', invalid, [project(1)])).toBeNull();
    }
    expect(getGanttTaskContext(undefined, '67', [project(1)])).toBeNull();
  });
});

/** Создаёт участника с ID доски, который может отличаться от ID ERP. */
function user(key: string, serviceNumber: string): IBoardUserOption {
  return {
    key,
    value: `User ${key}`,
    hint: `User ${key}`,
    fullName: `Full name ${key}`,
    serviceNumber,
    image: null
  };
}

/** Создаёт загруженный снимок; отбор не должен менять этот источник. */
function loadedState(tasks: IGanttTask[]): IGanttProjectState {
  return {
    tasks,
    count: tasks.length,
    loading: false,
    loaded: true,
    error: false
  };
}

describe('projects Gantt assignees', () => {
  it('resolves Me using the service number, not an ERP or coincidental user ID', (): void => {
    const users = [user('1', '999'), user('42', '001')];
    expect(getGanttSelfUser(users, '001')?.key).toBe('42');
    expect(getGanttSelfUser(users, ' 001 ')?.key).toBe('42');
    expect(getGanttSelfUser(users, '1')).toBeNull();
    expect(getGanttSelfUser(users, 1)).toBeNull();
    expect(getGanttSelfUser(users, undefined)).toBeNull();
    expect(getGanttSelfUser(users, '')).toBeNull();
    expect(getGanttSelfUser([...users, user('43', '001')], '001')).toBeNull();
  });

  it('shows Me immediately and removes the duplicate self option after loading', (): void => {
    expect(getGanttAssigneeOptions([], null)).toEqual([
      {
        key: GANTT_SELF_ASSIGNEE,
        value: 'Я',
        hint: 'Я',
        fullName: 'Я',
        serviceNumber: '',
        image: null
      }
    ]);
    const users = [user('1', '999'), user('42', '001')];
    const options = getGanttAssigneeOptions(users, users[1]);
    expect(options.map(option => option.key)).toEqual([
      GANTT_SELF_ASSIGNEE,
      '1'
    ]);
    expect(options[0].value).toBe('Я');
    expect(options[0].fullName).toBe(users[1].fullName);
    expect(users[1].value).toBe('User 42');
  });

  it('resolves late user data without overwriting cleared or multiple selections', (): void => {
    expect(getGanttAssigneeIds([GANTT_SELF_ASSIGNEE], null)).toEqual([
      GANTT_SELF_ASSIGNEE
    ]);
    expect(
      getGanttAssigneeIds([GANTT_SELF_ASSIGNEE], user('42', '001'))
    ).toEqual(['42']);
    expect(getGanttAssigneeIds([], user('42', '001'))).toEqual([]);
    expect(getGanttAssigneeIds(['7'], user('42', '001'))).toEqual(['7']);
    expect(
      getGanttAssigneeIds([GANTT_SELF_ASSIGNEE, '7'], user('42', '001'))
    ).toEqual(['42', '7']);
    expect(
      getGanttAssigneeIds([GANTT_SELF_ASSIGNEE], user('9', '002'))
    ).toEqual(['9']);
  });

  it('never shows all tasks while the default Me is unresolved', (): void => {
    const entry = task(today, today);
    entry.task.assigneeIds = ['42'];
    const state = loadedState([entry]);
    const filtered = filterGanttProjectStates(
      { 1: state },
      getGanttAssigneeIds([GANTT_SELF_ASSIGNEE], null)
    );
    expect(filtered[1].tasks).toEqual([]);
    expect(filtered[1].count).toBe(0);
    expect(
      getGanttRows([project(1)], new Set([1]), filtered).map(row => row.kind)
    ).toEqual(['project']);
  });

  it('matches any selected assignee once, preserving task order and stored data', (): void => {
    const entries = [
      task(today, today, 3),
      task(today, today, 1),
      task(today, today, 2),
      task(today, today, 4)
    ];
    entries[0].task.assigneeIds = ['42', '7'];
    entries[1].task.assigneeIds = ['7'];
    entries[2].task.assigneeIds = ['9'];
    const states = { 1: loadedState(entries) };
    const before = structuredClone(states);
    const filtered = filterGanttProjectStates(states, ['42', '7']);
    expect(filtered[1].tasks.map(entry => entry.task.id)).toEqual([3, 1]);
    expect(filtered[1].count).toBe(2);
    expect(
      getGanttRows([project(1)], new Set([1]), filtered).map(row => row.key)
    ).toEqual(['project-1', 'task-3', 'task-1']);
    expect(states).toEqual(before);
    expect(filterGanttProjectStates(states, [])[1].tasks).toEqual(entries);
    expect(filterGanttProjectStates(states, [])[1].count).toBe(4);
  });

  it('does not present an unfiltered count before a collapsed project is loaded', (): void => {
    const states = { 1: { ...loadedState([]), count: 1000, loaded: false } };
    expect(filterGanttProjectStates(states, ['42'])[1].count).toBeNull();
    expect(filterGanttProjectStates(states, [])[1].count).toBe(1000);
    const failed = { 1: { ...states[1], error: true } };
    expect(filterGanttProjectStates(failed, ['42'])[1].error).toBe(true);
    expect(
      getGanttRows(
        [project(1)],
        new Set([1]),
        filterGanttProjectStates(failed, ['42'])
      ).map(row => row.kind)
    ).toEqual(['project', 'status']);
  });

  it('builds calendar dates from the same filtered snapshot as the left list', (): void => {
    const own = task(today, today, 1);
    own.task.assigneeIds = ['42'];
    const other = task(new Date(2025, 0, 1), new Date(2027, 0, 1), 2);
    other.task.assigneeIds = ['7'];
    const filtered = filterGanttProjectStates(
      { 1: loadedState([own, other]) },
      ['42']
    );
    expect(getGanttRange(filtered[1].tasks, today)).toEqual(range);
    expect(
      getGanttRows([project(1)], new Set([1]), filtered).map(row => row.key)
    ).toEqual(['project-1', 'task-1']);
  });

  it('keeps matching list rows and counts independently of whether a calendar bar exists', (): void => {
    const withoutDates = task(new Date('invalid'), null, 3);
    const withoutDueDate = task(today, null, 1);
    const dated = task(today, today, 2);
    const other = task(today, null, 4);
    withoutDates.task.assigneeIds = ['42'];
    withoutDueDate.task.assigneeIds = ['42', '7'];
    dated.task.assigneeIds = ['7'];
    other.task.assigneeIds = ['9'];
    const filtered = filterGanttProjectStates(
      { 1: loadedState([withoutDates, withoutDueDate, dated, other]) },
      ['42', '7']
    );

    expect(filtered[1].tasks.map(entry => entry.task.id)).toEqual([3, 1, 2]);
    expect(filtered[1].count).toBe(3);
    expect(getGanttBar(withoutDates, range)).toBeNull();
    expect(
      getGanttRows([project(1)], new Set([1]), filtered).map(row => row.key)
    ).toEqual(['project-1', 'task-3', 'task-1', 'task-2']);
    expect(getGanttBar(withoutDueDate, range)).not.toBeNull();
    expect(other.task.dueDate).toBeNull();
  });
});

describe('projects Gantt calendar', () => {
  it('rounds the last empty or collapsed project for any project count', (): void => {
    for (const count of [1, 2, 3, 4]) {
      const projects = Array.from({ length: count }, (_, index) =>
        project(index + 1)
      );
      const expanded = new Set(projects.map(entry => entry.id));
      const states = { [count]: loadedState([]) };
      expect(
        shouldRoundGanttProjectBottom(count, projects, expanded, states)
      ).toBe(true);
      expect(
        shouldRoundGanttProjectBottom(count, projects, new Set(), {})
      ).toBe(true);
      expect(
        shouldRoundGanttProjectBottom(count, projects, expanded, {
          [count]: loadedState([task(today, today)])
        })
      ).toBe(false);
      if (count > 1)
        expect(
          shouldRoundGanttProjectBottom(count - 1, projects, expanded, states)
        ).toBe(false);
    }
  });

  it('uses the filtered task list rather than the project total', (): void => {
    const entry = task(today, today);
    entry.task.assigneeIds = ['7'];
    const states = { 1: loadedState([entry]) };
    const projects = [project(1)];
    const expanded = new Set([1]);
    expect(
      shouldRoundGanttProjectBottom(
        1,
        projects,
        expanded,
        filterGanttProjectStates(states, ['42'])
      )
    ).toBe(true);
    expect(
      shouldRoundGanttProjectBottom(
        1,
        projects,
        expanded,
        filterGanttProjectStates(states, ['7'])
      )
    ).toBe(false);
    expect(shouldRoundGanttProjectBottom(1, projects, expanded, states)).toBe(
      false
    );
  });

  it('does not mistake pending or failed task loading for an empty result', (): void => {
    for (const state of [
      { ...loadedState([]), loaded: false, loading: true },
      { ...loadedState([]), error: true }
    ]) {
      expect(
        shouldRoundGanttProjectBottom(1, [project(1)], new Set([1]), {
          1: state
        })
      ).toBe(false);
    }
    expect(shouldRoundGanttProjectBottom(1, [], new Set(), {})).toBe(false);
  });

  it('keeps a day 30px and the task list row 50px', (): void => {
    expect(GANTT_DAY_WIDTH).toBe(30);
    expect(GANTT_ROW_HEIGHT).toBe(50);
  });

  it('uses local calendar dates rather than UTC day boundaries', (): void => {
    const local = new Date(2026, 9, 2, 23, 59);
    expect(ganttDayOrdinal(local)).toBe(Date.UTC(2026, 9, 2) / 86_400_000);
    expect(ganttDayOrdinal(new Date('invalid'))).toBeNull();
    expect(ganttDayOrdinal(null)).toBeNull();
  });

  it('shows current and next month for an empty project', (): void => {
    const days = getGanttDays(range, today);
    expect(days).toHaveLength(61);
    expect(days.filter(day => day.today)).toEqual([
      {
        ordinal: ganttDayOrdinal(today),
        number: 2,
        monthStart: false,
        today: true
      }
    ]);
    expect(getGanttMonths(days)).toEqual([
      { key: range.start, label: 'Октябрь', width: 31 * 30 },
      { key: range.start + 31, label: 'Ноябрь', width: 30 * 30 }
    ]);
  });

  it('includes dates before today, future deadlines and year boundaries', (): void => {
    const result = getGanttRange(
      [task(new Date(2025, 11, 31), new Date(2027, 0, 3))],
      today
    );
    expect(result.start).toBe(ganttDayOrdinal(new Date(2025, 11, 1))!);
    expect(result.end).toBe(ganttDayOrdinal(new Date(2027, 1, 28))!);
  });

  it('counts both endpoints and gives a one-day task exactly one cell', (): void => {
    const result = getGanttBar(
      task(new Date(2026, 9, 2), new Date(2026, 9, 4)),
      range
    );
    expect(result?.left).toBe(30);
    expect(result?.width).toBe(90);
    expect(getGanttBar(task(today, today), range)?.width).toBe(30);
  });

  it('does not invent a duration when no deadline was set', (): void => {
    expect(getGanttBar(task(today, null), range)?.width).toBe(30);
    expect(getGanttBar(task(new Date('invalid'), null), range)).toBeNull();
  });

  it('renders reversed legacy dates without mutating the saved task', (): void => {
    const entry = task(new Date(2026, 9, 5), today);
    expect(getGanttBar(entry, range)?.width).toBe(120);
    expect(entry.task.startDate.getDate()).toBe(5);
    expect(entry.task.dueDate?.getDate()).toBe(2);
  });

  it('clips dates at the visible range without negative widths', (): void => {
    expect(getGanttBar(task(new Date(2026, 8, 30), today), range)?.left).toBe(
      0
    );
    expect(getGanttBar(task(new Date(2026, 8, 30), today), range)?.width).toBe(
      60
    );
    expect(
      getGanttBar(task(new Date(2025, 0, 1), new Date(2025, 0, 2)), range)
    ).toBeNull();
  });

  it('shows the original named dates in the standard tooltip, not clipped or reordered endpoints', (): void => {
    expect(getGanttBar(task(new Date(2026, 8, 30), today), range)?.hint).toBe(
      'Дата начала работ: 30.09.2026\nТребуемое время готовности: 02.10.2026'
    );
    expect(getGanttBar(task(new Date(2026, 9, 5), today), range)?.hint).toBe(
      'Дата начала работ: 05.10.2026\nТребуемое время готовности: 02.10.2026'
    );
    expect(getGanttBar(task(today, null), range)?.hint).toBe(
      'Дата начала работ: 02.10.2026\nТребуемое время готовности: —'
    );
    expect(getGanttBar(task(new Date('invalid'), today), range)?.hint).toBe(
      'Дата начала работ: —\nТребуемое время готовности: 02.10.2026'
    );
  });

  it('keeps menu and calendar order identical and respects collapsed projects', (): void => {
    const state: IGanttProjectState = {
      tasks: [task(today, today)],
      count: 1,
      loading: false,
      loaded: true,
      error: false
    };
    const projects = [project(2), project(1)];
    expect(
      getGanttRows(projects, new Set([1]), { 1: state }).map(row => row.key)
    ).toEqual(['project-2', 'project-1', 'task-1']);
    expect(
      getGanttRows(projects, new Set(), { 1: state }).map(row => row.key)
    ).toEqual(['project-2', 'project-1']);
  });

  it('uses one status row only during loading or on errors', (): void => {
    const states: IGanttProjectState[] = [
      { tasks: [], count: null, loading: true, loaded: false, error: false },
      { tasks: [], count: 1, loading: false, loaded: false, error: true }
    ];
    for (const state of states) {
      expect(
        getGanttRows([project(1)], new Set([1]), { 1: state }).map(
          row => row.kind
        )
      ).toEqual(['project', 'status']);
    }
  });

  it('keeps consecutive empty expanded projects adjacent in the filtered list', (): void => {
    const hiddenTask = task(today, today, 10);
    hiddenTask.task.assigneeIds = ['7'];
    const visibleTask = task(today, today, 20);
    visibleTask.task.assigneeIds = ['42'];
    const states = {
      1: loadedState([hiddenTask]),
      2: loadedState([]),
      3: loadedState([visibleTask])
    };
    const filtered = filterGanttProjectStates(states, ['42']);
    const rows = getGanttRows(
      [project(1), project(2), project(3)],
      new Set([1, 2, 3]),
      filtered
    );

    expect(rows.map(row => row.key)).toEqual([
      'project-1',
      'project-2',
      'project-3',
      'task-20'
    ]);
    expect(rows.map((_, index) => index * GANTT_ROW_HEIGHT)).toEqual([
      0, 50, 100, 150
    ]);
    expect(
      getGanttRows([project(1)], new Set([1]), { 1: loadedState([]) }).map(
        row => row.kind
      )
    ).toEqual(['project']);
    expect(
      getGanttRows([project(1)], new Set([1]), {}).map(row => row.kind)
    ).toEqual(['project', 'status']);
  });

  it('limits rendering of thousands of rows and clamps an empty list', (): void => {
    expect(getGanttWindow(25_000, 500, 10_000)).toEqual({
      start: 495,
      end: 515
    });
    expect(getGanttWindow(0, 500, 2)).toEqual({ start: 0, end: 2 });
    expect(getGanttWindow(25_000, 500, 0)).toEqual({ start: 0, end: 0 });
  });

  it('reuses standard controls, guards account changes and keeps existing list editors', (): void => {
    const page = readFileSync(
      new URL('../src/views/TaskBoard/ProjectsPage.vue', import.meta.url),
      'utf8'
    ).replace(/\r\n/g, '\n');
    const gantt = readFileSync(
      new URL('../src/views/TaskBoard/ProjectsGantt.vue', import.meta.url),
      'utf8'
    ).replace(/\r\n/g, '\n');
    const card = readFileSync(
      new URL('../src/views/TaskBoard/TaskCard.vue', import.meta.url),
      'utf8'
    ).replace(/\r\n/g, '\n');
    expect(page).toContain('<YSwitch');
    expect(page).toContain("['Основной вид', 'Диаграмма']");
    expect(page).not.toContain('Диаграмма Ганта');
    expect(page).toContain('margin-top: 0;');
    expect(page).toContain('margin-bottom: 10px;');
    expect(page).toContain("route.query.view === 'gantt'");
    expect(page).toContain('router.replace');
    expect(gantt).toContain('<YBaseFilter');
    expect(gantt).toContain('<BoardUserFilter');
    expect(gantt).toContain('class="projects-gantt__bar-tooltip"');
    expect(gantt).toContain(':hint="item.bar.hint"');
    expect(gantt).toContain(':is-can-show="!isPanning"');
    expect(gantt).not.toContain(':title="item.bar.label"');
    expect(gantt).toContain('title="Исполнители:"');
    expect(gantt).not.toContain('Нет задач для выбранных исполнителей');
    expect(gantt).not.toContain('Нет активных задач');
    expect(gantt).toContain('ref<string[]>([GANTT_SELF_ASSIGNEE])');
    expect(gantt).toContain('selectedAssignees.value = [GANTT_SELF_ASSIGNEE]');
    expect(gantt).toContain('fetchProject: api.fetchProjectGantt');
    expect(gantt).not.toContain('api.fetchBoardTasks');
    expect(gantt).not.toContain('api.fetchBoard(');
    expect(gantt).toContain('grid-template-columns: 550px minmax(0, 1fr);');
    expect(gantt).toContain('width: 550px;');
    expect(gantt).toContain('gap: 10px;');
    expect(gantt).not.toContain('projects-gantt__list-header');
    expect(gantt).toContain('<ProjectPage');
    expect(gantt).toContain('modal-only');
    expect(gantt).toContain('taskProject: row.project.id');
    expect(gantt).toContain('<RouterLink');
    expect(gantt).toContain("name: 'project'");
    expect(gantt).toContain('params: { id: item.row.project.id }');
    const inlineOpen = gantt.match(
      /function openTask\(row: TGanttRow\): void \{[\s\S]*?\n\}/
    )?.[0];
    expect(inlineOpen).toContain('taskProject: row.project.id');
    expect(inlineOpen).not.toContain("name: 'project'");
    expect(gantt).toContain('border-radius: 5px 5px 0 0;');
    expect(gantt).toContain(
      "'projects-gantt__project--first': item.index === 0"
    );
    expect(gantt).toContain("'projects-gantt__project--last-rounded':");
    expect(gantt).toContain('shouldRoundGanttProjectBottom(');
    const projectStyle = gantt.match(
      /\.projects-gantt__project \{[\s\S]*?\n\}/
    )?.[0];
    expect(projectStyle).toContain('border-radius: 0;');
    expect(gantt).toContain(
      '.projects-gantt__project--last-rounded {\n  border-radius: 0 0 5px 5px;'
    );
    expect(gantt).toContain(
      "'projects-gantt__left-row--task': item.row.kind === 'task'"
    );
    expect(gantt).toContain(
      '.projects-gantt__left-row--task {\n  border-left: 1px solid var(--border-table);'
    );
    expect(projectStyle).not.toContain('border-right');
    const statusStyle = gantt.match(
      /\.projects-gantt__status \{[\s\S]*?\n\}/
    )?.[0];
    expect(statusStyle).not.toContain('border-right');
    expect(
      gantt.match(/border-left: 1px solid var\(--border-table\);/g)?.length
    ).toBe(1);
    expect(gantt).not.toContain('border-right:');
    const calendarRowStyle = gantt.match(
      /\.projects-gantt__calendar-row \{[\s\S]*?\n\}/
    )?.[0];
    expect(calendarRowStyle).not.toContain('border-bottom');
    expect(projectStyle).toContain('border-left: 5px solid var(--text-brand);');
    expect(gantt).toContain('font-weight: 400;');
    const monthStyle = gantt.match(
      /\.projects-gantt__month \{[\s\S]*?\n\}/
    )?.[0];
    expect(monthStyle).toContain('color: var(--action-primary-bg, #77a6ff);');
    expect(monthStyle).toContain('font-size: 12px;');
    expect(monthStyle).toContain('font-weight: 400;');
    expect(monthStyle).toContain('font-style: normal;');
    const dayStyle = gantt.match(/\.projects-gantt__day \{[\s\S]*?\n\}/)?.[0];
    const headerDaysStyle = gantt.match(
      /\.projects-gantt__days \{[\s\S]*?\n\}/
    )?.[0];
    const gridStyle = gantt.match(
      /\.projects-gantt__grid \{\n {2}background-image:[\s\S]*?\n\}/
    )?.[0];
    const barGridStyle = gantt.match(
      /\.projects-gantt__bar::after \{[\s\S]*?\n\}/
    )?.[0];
    const gridBackground = gantt.match(
      /--gantt-grid-background: linear-gradient\([\s\S]*?\);/
    )?.[0];
    expect(dayStyle).not.toContain('border-right');
    expect(gridBackground).toContain('var(--border-table) 1px,');
    for (const style of [headerDaysStyle, gridStyle, barGridStyle]) {
      expect(style).toContain(
        'background-image: var(--gantt-grid-background);'
      );
      expect(style).toContain('background-size: var(--gantt-day-width)');
    }
    expect(gantt).toContain('width: 1.5px;');
    expect(gantt).toContain('width: 2px;');
    expect(gantt).toContain('width: 8px;');
    expect(gantt).toContain('height: 8px;');
    expect(gantt).toContain('background: var(--status-error, #ff6868);');
    expect(gantt).toContain('background: var(--border-hover, #9cbeff);');
    expect(gantt).toContain('@pointerdown="startPan"');
    expect(gantt).toContain('@click.capture="suppressPanClick"');
    expect(gantt).not.toContain('.projects-gantt__timeline::-webkit-scrollbar');
    const timelineStyle = gantt.match(
      /\.projects-gantt__timeline \{[\s\S]*?\n\}/
    )?.[0];
    expect(timelineStyle).not.toContain('scrollbar-width');
    expect(timelineStyle).not.toContain('scrollbar-color');
    expect(gantt).toContain(
      '.projects-gantt__timeline:focus {\n  outline: none;'
    );
    expect(page).toContain('task-board-projects-view:');
    expect(page).toContain(
      'window.localStorage.setItem(viewStorageKey.value, view)'
    );
    expect(page).toContain('.projects-view-switch.switch-yui-kit-list');
    expect(page).toContain('background: var(--surface-overlay)');
    expect(gantt).toContain('<TaskCard');
    expect(gantt).toContain('summary-only');
    expect(gantt).toContain('projectsStore.sessionRevision');
    const loader = readFileSync(
      new URL(
        '../src/views/TaskBoard/composables/useProjectsGanttData.ts',
        import.meta.url
      ),
      'utf8'
    );
    expect(loader).toContain('version === generation');
    expect(gantt).toContain(
      'background-size: var(--gantt-day-width) var(--gantt-row-height)'
    );
    expect(gantt).not.toMatch(/api\.(create|update|delete|restore)/);
    expect(card).toContain('summaryOnly: false');
    expect(card).toContain('<TaskPrioritySelect');
    expect(card).toContain('<TaskTagsSelect');
    expect(card).toContain('<YCalendar');
  });
});
