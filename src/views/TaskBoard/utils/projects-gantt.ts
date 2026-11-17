import type {
  IBoardProjectItem,
  IBoardUserOption
} from '@/stores/interface/task-board-projects';
import type {
  IGanttBar,
  IGanttDay,
  IGanttMonth,
  IGanttProjectState,
  IGanttRange,
  IGanttTask,
  IGanttTaskContext,
  IGanttWindow,
  TGanttRow
} from '../interface/projects-gantt';
import { getColumnStatusBackground } from './column-status';

export const GANTT_DAY_WIDTH = 30;
export const GANTT_ROW_HEIGHT = 50;
export const GANTT_SELF_ASSIGNEE = 'gantt:self';
const DAY_MS = 86_400_000;
const ganttDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'UTC'
});

// Цвета условий смешиваются с подложками доски, сохраняя оттенки из макета в обеих темах.
const GANTT_TASK_BACKGROUNDS = {
  completed:
    'color-mix(in srgb, var(--status-success) 20%, var(--taskboard-green-bg))',
  overdue:
    'color-mix(in srgb, var(--status-error) 20%, var(--taskboard-red-bg))',
  in_progress:
    'color-mix(in srgb, var(--text-brand) 20%, var(--taskboard-blue-bg))',
  queued:
    'color-mix(in srgb, var(--status-warning) 30%, var(--taskboard-orangeLight-bg))'
} as const;

/** Разрешает окно задачи только для корректного ID и доступного проекта. */
export function getGanttTaskContext(
  projectQuery: unknown,
  taskQuery: unknown,
  projects: IBoardProjectItem[]
): IGanttTaskContext | null {
  if (typeof projectQuery !== 'string' || typeof taskQuery !== 'string')
    return null;

  const projectId = Number(projectQuery);
  const taskId = Number(taskQuery);
  if (
    !Number.isSafeInteger(taskId) ||
    taskId <= 0 ||
    !projects.some(project => project.id === projectId)
  )
    return null;

  return { projectId, taskId };
}

/** Находит свой ID доски по табелю ERP, не подменяя его совпавшим ID или логином. */
export function getGanttSelfUser(
  users: IBoardUserOption[],
  serviceNumber: unknown
): IBoardUserOption | null {
  if (typeof serviceNumber !== 'string' || !serviceNumber.trim()) return null;

  // Ведущие нули значимы; неоднозначное сопоставление не выбирает чужой аккаунт.
  const matches = users.filter(
    user => user.serviceNumber.trim() === serviceNumber.trim()
  );

  return matches.length === 1 ? matches[0] : null;
}

/** Добавляет «Я» в штатный список, не дублируя текущего участника после загрузки. */
export function getGanttAssigneeOptions(
  users: IBoardUserOption[],
  self: IBoardUserOption | null
): IBoardUserOption[] {
  const selfOption: IBoardUserOption = self
    ? { ...self, key: GANTT_SELF_ASSIGNEE, value: 'Я' }
    : {
        key: GANTT_SELF_ASSIGNEE,
        value: 'Я',
        hint: 'Я',
        fullName: 'Я',
        serviceNumber: '',
        image: null
      };

  return [selfOption, ...users.filter(user => user.key !== self?.key)];
}

/** Разрешает «Я» при появлении пользователей, не меняя ручной выбор или очистку. */
export function getGanttAssigneeIds(
  selected: string[],
  self: IBoardUserOption | null
): string[] {
  // Неизвестный «Я» остаётся отдельным ключом: он не снимает фильтр до загрузки.
  return selected.map(key =>
    key === GANTT_SELF_ASSIGNEE ? self?.key ?? GANTT_SELF_ASSIGNEE : key
  );
}

/** Отбирает снимки для списка, полос и счётчиков, сохраняя исходные задачи и порядок. */
export function filterGanttProjectStates(
  states: Record<number, IGanttProjectState>,
  assigneeIds: string[]
): Record<number, IGanttProjectState> {
  const filtered: Record<number, IGanttProjectState> = {};

  for (const [id, state] of Object.entries(states)) {
    // Как в фильтре доски: подходит любой выбранный исполнитель, не обязательно все.
    const tasks = assigneeIds.length
      ? state.tasks.filter(entry =>
          assigneeIds.some(id => entry.task.assigneeIds.includes(id))
        )
      : state.tasks;
    filtered[Number(id)] = {
      ...state,
      tasks,
      count:
        state.loaded && !state.error
          ? tasks.length
          : assigneeIds.length
            ? null
            : state.count
    };
  }

  return filtered;
}

/** Скругляет конец списка, если последний проект закрыт или не имеет задач после фильтров. */
export function shouldRoundGanttProjectBottom(
  projectId: number,
  projects: IBoardProjectItem[],
  expanded: Set<number>,
  states: Record<number, IGanttProjectState>
): boolean {
  if (projects[projects.length - 1]?.id !== projectId) return false;
  if (!expanded.has(projectId)) return true;

  const state = states[projectId];
  // Загрузка и ошибка не доказывают пустой результат; проверяем готовый текущий снимок.
  return Boolean(state?.loaded && !state.error && state.tasks.length === 0);
}

/** Превращает локальную календарную дату в номер дня без скачков летнего времени. */
export function ganttDayOrdinal(date: Date | null): number | null {
  if (!date || !Number.isFinite(date.getTime())) return null;

  // UTC используется только для арифметики; день берётся из локального календаря.
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/** Окрашивает полосу по состоянию задачи; завершение имеет приоритет над просрочкой. */
export function getGanttTaskBackground(entry: IGanttTask, today: Date): string {
  // Цвет, выбранный для заголовка колонки, не меняет смысл индикации условий.
  if (entry.columnStatus === 'completed') {
    return GANTT_TASK_BACKGROUNDS.completed;
  }

  const dueDay = ganttDayOrdinal(entry.task.dueDate);
  const todayDay = ganttDayOrdinal(today);

  if (dueDay !== null && todayDay !== null && dueDay < todayDay) {
    return GANTT_TASK_BACKGROUNDS.overdue;
  }

  if (entry.columnStatus === 'in_progress' || entry.columnStatus === 'queued') {
    return GANTT_TASK_BACKGROUNDS[entry.columnStatus];
  }

  // Без выбранного статуса и для архива сохраняется прежняя нейтральная индикация.
  return `color-mix(in srgb, ${getColumnStatusBackground(entry.columnStatus)} 20%, var(--surface-overlay))`;
}

/** Формирует диапазон полных месяцев, включающий сроки задач и сегодняшний день. */
export function getGanttRange(tasks: IGanttTask[], today: Date): IGanttRange {
  const current = ganttDayOrdinal(today) ?? 0;
  let start = current;
  let end = current;

  for (const { task } of tasks) {
    for (const date of [task.startDate, task.dueDate]) {
      const ordinal = ganttDayOrdinal(date);
      if (ordinal === null) continue;

      start = Math.min(start, ordinal);
      end = Math.max(end, ordinal);
    }
  }

  // Дополнительный месяц справа оставляет место для навигации после текущих сроков.
  const first = new Date(start * DAY_MS);
  const last = new Date(end * DAY_MS);

  return {
    start: Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1) / DAY_MS,
    end: Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 2, 0) / DAY_MS
  };
}

/** Создаёт заголовки дней с фиксированным шагом в 30 px. */
export function getGanttDays(range: IGanttRange, today: Date): IGanttDay[] {
  const current = ganttDayOrdinal(today);

  return Array.from({ length: range.end - range.start + 1 }, (_, index) => {
    const ordinal = range.start + index;
    const date = new Date(ordinal * DAY_MS);

    return {
      ordinal,
      number: date.getUTCDate(),
      monthStart: date.getUTCDate() === 1,
      today: ordinal === current
    };
  });
}

/** Группирует дни в месяцы, не меняя ширину отдельных календарных ячеек. */
export function getGanttMonths(days: IGanttDay[]): IGanttMonth[] {
  const months: IGanttMonth[] = [];

  for (const day of days) {
    const date = new Date(day.ordinal * DAY_MS);
    if (!months.length || day.monthStart) {
      const label = date.toLocaleDateString('ru-RU', {
        month: 'long',
        timeZone: 'UTC'
      });
      months.push({
        key: day.ordinal,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        width: 0
      });
    }

    months[months.length - 1].width += GANTT_DAY_WIDTH;
  }

  return months;
}

/** Строит полосу включительно по обеим датам, не исправляя данные задачи. */
export function getGanttBar(
  entry: IGanttTask,
  range: IGanttRange
): IGanttBar | null {
  const start = ganttDayOrdinal(entry.task.startDate);
  const end = ganttDayOrdinal(entry.task.dueDate);
  if (start === null && end === null) return null;

  // При отсутствии одной даты показываем только известный день, а не выдуманный срок.
  const first = Math.min(start ?? end!, end ?? start!);
  const last = Math.max(start ?? end!, end ?? start!);
  if (last < range.start || first > range.end) return null;

  const dateLabel = `${ganttDateFormatter.format(new Date(first * DAY_MS))} — ${ganttDateFormatter.format(new Date(last * DAY_MS))}`;
  // Подсказка сохраняет назначение и полные даты, независимо от обрезки или старого обратного диапазона.
  const startLabel =
    start === null ? '—' : ganttDateFormatter.format(new Date(start * DAY_MS));
  const endLabel =
    end === null ? '—' : ganttDateFormatter.format(new Date(end * DAY_MS));

  return {
    left: (Math.max(first, range.start) - range.start) * GANTT_DAY_WIDTH,
    width:
      (Math.min(last, range.end) - Math.max(first, range.start) + 1) *
      GANTT_DAY_WIDTH,
    label: `${entry.task.title}: ${dateLabel}`,
    hint: `Дата начала работ: ${startLabel}\nТребуемое время готовности: ${endLabel}`
  };
}

/** Создаёт общий порядок строк для меню и календаря, включая свёрнутые проекты. */
export function getGanttRows(
  projects: IBoardProjectItem[],
  expanded: Set<number>,
  states: Record<number, IGanttProjectState>
): TGanttRow[] {
  const rows: TGanttRow[] = [];

  for (const project of projects) {
    rows.push({ kind: 'project', key: `project-${project.id}`, project });
    if (!expanded.has(project.id)) continue;

    const state = states[project.id];
    if (!state?.loaded || state.error) {
      rows.push({ kind: 'status', key: `status-${project.id}`, project });
      continue;
    }

    // Готовый пустой список заканчивается заголовком: не создаём строку-зазор.
    for (const entry of state.tasks) {
      rows.push({ kind: 'task', key: `task-${entry.task.id}`, project, entry });
    }
  }

  return rows;
}

/** Ограничивает DOM видимыми строками с небольшим запасом для плавной прокрутки. */
export function getGanttWindow(
  scrollTop: number,
  viewportHeight: number,
  rowCount: number
): IGanttWindow {
  const start = Math.max(0, Math.floor(scrollTop / GANTT_ROW_HEIGHT) - 5);
  const end = Math.min(
    rowCount,
    Math.ceil((scrollTop + viewportHeight) / GANTT_ROW_HEIGHT) + 5
  );

  return { start: Math.min(start, rowCount), end };
}
