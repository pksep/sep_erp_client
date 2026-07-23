<template>
  <section
    class="task-history"
    :aria-busy="state.isLoading || state.isLoadingMore"
    :data-testid="props.dataTestid"
  >
    <div
      v-if="state.isLoading"
      class="task-history__state"
      :data-testid="`${props.dataTestid}-Loading`"
    >
      <YLoader />
      <span>Загружаем историю</span>
    </div>

    <div
      v-else-if="state.error"
      class="task-history__state"
      :data-testid="`${props.dataTestid}-Error`"
    >
      <span>{{ state.error }}</span>
      <YButton type="outline" @click="loadHistory(true)"> Повторить </YButton>
    </div>

    <div
      v-else-if="!state.events.length"
      class="task-history__state"
      :data-testid="`${props.dataTestid}-Empty`"
    >
      История изменений пока пуста
    </div>

    <template v-else>
      <ol class="task-history__list">
        <li
          v-for="event in state.events"
          :key="event.id"
          class="task-history__item"
          :data-testid="`${props.dataTestid}-Item-${event.id}`"
        >
          <div class="task-history__header">
            <BoardUserAvatar
              :image="getActorImage(event)"
              :name="getActorName(event)"
              :size="32"
            />

            <span class="task-history__author">
              {{ getActorName(event) }}
            </span>

            <time
              class="task-history__time"
              :datetime="event.createdAt"
              :title="formatFullDateTime(event.createdAt)"
            >
              {{ formatDateTime(event.createdAt) }}
            </time>
          </div>

          <div class="task-history__description">
            <p
              v-for="line in buildEventLines(event)"
              :key="line.id"
              class="task-history__line"
            >
              <span
                v-for="(part, index) in line.parts"
                :key="`${line.id}-${index}`"
                :class="`task-history__part--${part.kind}`"
                :style="part.style"
              >
                {{ part.text }}
              </span>
            </p>
          </div>
        </li>
      </ol>

      <div v-if="state.nextCursor" class="task-history__pagination">
        <YButton
          type="outline"
          :aria-busy="state.isLoadingMore"
          :disabled="state.isLoadingMore"
          @click="loadHistory(false)"
        >
          {{ state.isLoadingMore ? 'Загрузка…' : 'Показать ещё' }}
        </YButton>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import useBoardApi from '@/api/board';
import BoardUserAvatar from '@/views/TaskBoard/BoardUserAvatar.vue';
import type {
  ITaskHistoryChange,
  ITaskHistoryEvent,
  ITaskHistoryLine,
  ITaskHistoryPart,
  ITaskHistoryProps,
  ITaskHistoryTagReference
} from '@/views/TaskBoard/interface/task-history';

defineOptions({ name: 'TaskHistory' });

const props = withDefaults(defineProps<ITaskHistoryProps>(), {
  boardId: null,
  dataTestid: 'TaskHistory',
  projectId: null,
  tags: () => [],
  users: () => []
});

const boardApi = useBoardApi();
const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short'
});
const fullDateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long',
  timeStyle: 'medium'
});
const dueDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long'
});

const priorityReferences: Record<string, ITaskHistoryTagReference> = {
  low: {
    label: 'Низкий',
    color: 'var(--success-color, #0fbe3f)',
    bg: 'var(--positive-color, #d8f2da)'
  },
  medium: {
    label: 'Средний',
    color: 'var(--warning-color, #ffb833)',
    bg: 'var(--ava-active-color, #ffebc1)'
  },
  high: {
    label: 'Высокий',
    color: 'var(--error-color, #ff6868)',
    bg: 'var(--ban-color, #ffefee)'
  },
  urgent: {
    label: 'Наивысший',
    color: 'var(--error-dark-color, #f42c2b)',
    bg: 'var(--ban-active-color, #ffd3ca)'
  }
};

const approvalReferences: Record<string, ITaskHistoryTagReference> = {
  yes: {
    label: 'Да',
    color: 'var(--success-color, #0fbe3f)',
    bg: 'var(--positive-color, #d8f2da)'
  },
  no: {
    label: 'Нет',
    color: 'var(--error-color, #ff6868)',
    bg: 'var(--ban-color, #ffefee)'
  }
};

const state = reactive({
  error: '',
  events: [] as ITaskHistoryEvent[],
  isLoading: true,
  isLoadingMore: false,
  nextCursor: null as number | null,
  projectNames: {} as Record<string, string>,
  boardNames: {} as Record<string, string>,
  columnNames: {} as Record<string, string>,
  tagReferences: {} as Record<string, ITaskHistoryTagReference>
});

let historyRequestId = 0;

/**
 * Создаёт обычный текстовый фрагмент строки.
 */
const textPart = (text: string): ITaskHistoryPart => {
  // Текст отделён от визуальных значений для безопасного Vue-рендера.
  return { kind: 'text', text };
};

/**
 * Создаёт выделенный текстовый фрагмент строки.
 */
const strongPart = (text: string): ITaskHistoryPart => {
  // Важное новое значение выводится жирным без использования v-html.
  return { kind: 'strong', text };
};

/**
 * Создаёт badge в стиле фильтров проекта.
 */
const chipPart = (
  text: string,
  reference?: Partial<ITaskHistoryTagReference>
): ITaskHistoryPart => {
  // Цвета передаются через inline style, чтобы сохранить цвет проектного тега.
  return {
    kind: 'chip',
    text,
    style: {
      backgroundColor:
        reference?.bg || 'var(--background-light-color, #f2f7ff)',
      borderColor: reference?.color || 'var(--base-border, #dedede)',
      color: reference?.color || 'var(--link-color, #407bff)'
    }
  };
};

/**
 * Нормализует неизвестное значение в массив идентификаторов.
 */
const normalizeIds = (value: unknown): string[] => {
  // Сервер хранит assigneeIds и tagIds как JSON-массивы чисел.
  if (!Array.isArray(value)) {
    return [];
  }

  // Строковая форма упрощает сравнение с option.key в клиентских справочниках.
  return value.map(item => String(item));
};

/**
 * Возвращает изменение события по имени поля.
 */
const findChange = (
  event: ITaskHistoryEvent,
  field: string
): ITaskHistoryChange | undefined => {
  // Первое совпадение достаточно, поскольку сервер создаёт один diff на поле.
  return event.changes.find(change => change.field === field);
};

/**
 * Преобразует неизвестное значение в читаемый текст.
 */
const formatValue = (value: unknown): string => {
  // Пустые значения показываем нейтральным тире.
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  // Объекты не раскрываем в интерфейсе истории.
  if (typeof value === 'object') {
    return 'изменено';
  }

  // Булевы значения локализуем.
  if (typeof value === 'boolean') {
    return value ? 'Да' : 'Нет';
  }

  // Остальные примитивы безопасно приводим к строке.
  return String(value);
};

/**
 * Форматирует дату события для компактной строки.
 */
const formatDateTime = (value: string): string => {
  // Некорректную дату не скрываем, а возвращаем как пришла с сервера.
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
};

/**
 * Форматирует полный timestamp для title.
 */
const formatFullDateTime = (value: string): string => {
  // Полный формат помогает точно прочитать секунды по наведению.
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : fullDateTimeFormatter.format(date);
};

/**
 * Форматирует установленную дату выполнения.
 */
const formatDueDate = (value: unknown): string => {
  // Пустое значение обрабатывается вызывающей функцией как сброс даты.
  if (!value) {
    return '';
  }

  // ISO-строка сервера преобразуется с учётом локали пользователя.
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? String(value)
    : dueDateFormatter.format(date);
};

/**
 * Находит имя пользователя по его идентификатору.
 */
const resolveUserName = (value: unknown): string => {
  // Пользователи уже загружены для селектора исполнителей в карточке.
  const id = String(value);
  const user = props.users.find(option => option.key === id);
  return user?.fullName || user?.value || `#${id}`;
};

/**
 * Возвращает отображаемое имя автора события.
 */
const getActorName = (event: ITaskHistoryEvent): string => {
  // Встроенный actor является snapshot текущей записи пользователя.
  if (event.actor?.initial || event.actor?.login) {
    return event.actor.initial || event.actor.login;
  }

  // При отсутствии relation используем общий справочник пользователей.
  if (event.actorUserId) {
    return resolveUserName(event.actorUserId);
  }

  // Системные события не должны выглядеть как неизвестная ошибка.
  return 'Система';
};

/**
 * Возвращает изображение автора события.
 */
const getActorImage = (event: ITaskHistoryEvent): string | null => {
  // Сначала используем изображение из relation события.
  if (event.actor?.image) {
    return event.actor.image;
  }

  // Затем ищем актуальный аватар в общем справочнике.
  const user = props.users.find(
    option => option.key === String(event.actorUserId || '')
  );
  return user?.image || null;
};

/**
 * Возвращает имя проекта или безопасный fallback.
 */
const resolveProjectName = (value: unknown): string => {
  // Числовой ID хранится в diff при межпроектном перемещении.
  const id = String(value);
  return state.projectNames[id] || `#${id}`;
};

/**
 * Возвращает имя доски или безопасный fallback.
 */
const resolveBoardName = (value: unknown): string => {
  // Названия досок загружаются только для упомянутых в истории ID.
  const id = String(value);
  return state.boardNames[id] || `#${id}`;
};

/**
 * Возвращает имя колонки или безопасный fallback.
 */
const resolveColumnName = (value: unknown): string => {
  // Колонки приходят вместе с точечно загруженной доской.
  const id = String(value);
  return state.columnNames[id] || `#${id}`;
};

/**
 * Возвращает параметры проектного тега или fallback.
 */
const resolveTagReference = (value: unknown): ITaskHistoryTagReference => {
  // Тег может принадлежать текущему или прежнему проекту задачи.
  const id = String(value);
  return (
    state.tagReferences[id] || {
      label: `#${id}`,
      color: 'var(--link-color, #407bff)',
      bg: 'var(--background-light-color, #f2f7ff)'
    }
  );
};

/**
 * Формирует строку изменения исполнителей.
 */
const buildAssigneesLine = (
  change: ITaskHistoryChange,
  id: string
): ITaskHistoryLine => {
  // Для истории важно итоговое состояние списка исполнителей.
  const assigneeIds = normalizeIds(change.after);

  if (!assigneeIds.length) {
    return { id, parts: [textPart('Исполнители удалены')] };
  }

  // Единственного и нескольких исполнителей подписываем грамматически корректно.
  const prefix =
    assigneeIds.length === 1
      ? 'Исполнитель установлен на '
      : 'Исполнители установлены: ';

  return {
    id,
    parts: [
      textPart(prefix),
      ...assigneeIds.flatMap((assigneeId, index) => [
        ...(index ? [textPart(' ')] : []),
        chipPart(resolveUserName(assigneeId))
      ])
    ]
  };
};

/**
 * Формирует строку изменения тегов.
 */
const buildTagsLine = (
  change: ITaskHistoryChange,
  id: string
): ITaskHistoryLine => {
  // Отображаем итоговый набор тегов, как в фильтрах задачи.
  const tagIds = normalizeIds(change.after);

  if (!tagIds.length) {
    return { id, parts: [textPart('Теги удалены')] };
  }

  return {
    id,
    parts: [
      textPart(
        tagIds.length === 1 ? 'Тег установлен на ' : 'Теги установлены: '
      ),
      ...tagIds.flatMap((tagId, index) => {
        // Цвет и подпись берём из справочника соответствующего проекта.
        const reference = resolveTagReference(tagId);
        return [
          ...(index ? [textPart(' ')] : []),
          chipPart(reference.label, reference)
        ];
      })
    ]
  };
};

/**
 * Преобразует одно серверное изменение в пользовательскую строку.
 */
const buildChangeLine = (
  change: ITaskHistoryChange,
  event: ITaskHistoryEvent,
  index: number
): ITaskHistoryLine | null => {
  // Стабильный ключ связывает строку с событием и полем.
  const id = `${event.id}-${change.field}-${index}`;

  switch (change.field) {
    case 'title':
      return {
        id,
        parts: [
          textPart('Изменил название задачи с '),
          strongPart(`«${formatValue(change.before)}»`),
          textPart(' на '),
          strongPart(`«${formatValue(change.after)}»`)
        ]
      };
    case 'description':
      return {
        id,
        parts: [textPart('Изменил описание задачи')]
      };
    case 'status':
      return {
        id,
        parts: [
          textPart('Статус установлен на '),
          chipPart(formatValue(change.after))
        ]
      };
    case 'approvalStatus': {
      // Да/Нет получают те же семантические цвета, что и в форме задачи.
      const reference =
        approvalReferences[String(change.after)] ||
        ({
          label: formatValue(change.after),
          color: 'var(--link-color, #407bff)',
          bg: 'var(--background-light-color, #f2f7ff)'
        } satisfies ITaskHistoryTagReference);
      return {
        id,
        parts: [
          textPart('Утверждено в работу установлено на '),
          chipPart(reference.label, reference)
        ]
      };
    }
    case 'priority': {
      // Приоритет отображается существующими цветами TaskPrioritySelect.
      const reference =
        priorityReferences[String(change.after)] ||
        ({
          label: formatValue(change.after),
          color: 'var(--link-color, #407bff)',
          bg: 'var(--background-light-color, #f2f7ff)'
        } satisfies ITaskHistoryTagReference);
      return {
        id,
        parts: [
          textPart('Приоритет установлен на '),
          chipPart(reference.label, reference)
        ]
      };
    }
    case 'assigneeIds':
      return buildAssigneesLine(change, id);
    case 'tagIds':
      return buildTagsLine(change, id);
    case 'dueDate':
      return {
        id,
        parts: change.after
          ? [
              textPart('Дата выполнения установлена на '),
              strongPart(formatDueDate(change.after))
            ]
          : [textPart('Дата выполнения сброшена')]
      };
    case 'projectId':
      return {
        id,
        parts: [
          textPart('Проект изменён на '),
          chipPart(resolveProjectName(change.after))
        ]
      };
    case 'boardId':
      return {
        id,
        parts: [
          textPart('Доска изменена на '),
          chipPart(resolveBoardName(change.after))
        ]
      };
    case 'columnId':
      return {
        id,
        parts: change.after
          ? [
              textPart('Карточка перенесена в колонку '),
              chipPart(resolveColumnName(change.after))
            ]
          : [textPart('Карточка удалена из колонки')]
      };
    case 'parentTaskId':
      return change.after
        ? {
            id,
            parts: [
              textPart('Задача стала подзадачей задачи '),
              chipPart(`#${formatValue(change.after)}`)
            ]
          }
        : null;
    case 'order':
      return {
        id,
        parts: [textPart('Изменил положение карточки в колонке')]
      };
    case 'taskNumber':
      // Номер меняется технически при переносе между проектами.
      return null;
    default:
      return {
        id,
        parts: [textPart(`Изменил поле «${change.field}»`)]
      };
  }
};

/**
 * Формирует строки одной записи истории.
 */
const buildEventLines = (event: ITaskHistoryEvent): ITaskHistoryLine[] => {
  // Создание и удаление имеют отдельную краткую формулировку.
  const titleChange = findChange(event, 'title');

  if (event.actionType === 'created') {
    const lines: ITaskHistoryLine[] = [
      {
        id: `${event.id}-created`,
        parts: [
          textPart(
            event.changes.some(
              change => change.field === 'parentTaskId' && change.after
            )
              ? 'Создал подзадачу '
              : 'Создал задачу '
          ),
          strongPart(`«${formatValue(titleChange?.after)}»`)
        ]
      }
    ];

    // После основной строки показываем только значимые заданные атрибуты.
    event.changes
      .filter(change =>
        [
          'priority',
          'approvalStatus',
          'assigneeIds',
          'tagIds',
          'dueDate'
        ].includes(change.field)
      )
      .forEach((change, index) => {
        const line = buildChangeLine(change, event, index);
        if (line && change.after && normalizeIds(change.after).length !== 0) {
          lines.push(line);
        } else if (
          line &&
          !['assigneeIds', 'tagIds'].includes(change.field) &&
          change.after
        ) {
          lines.push(line);
        }
      });

    return lines;
  }

  if (event.actionType === 'deleted') {
    return [
      {
        id: `${event.id}-deleted`,
        parts: [
          textPart('Удалил задачу '),
          strongPart(`«${formatValue(titleChange?.before)}»`)
        ]
      }
    ];
  }

  // Остальные действия строятся из отфильтрованного field diff.
  const lines = event.changes
    .map((change, index) => buildChangeLine(change, event, index))
    .filter((line): line is ITaskHistoryLine => Boolean(line));

  // Не оставляем запись без понятного пользовательского текста.
  if (!lines.length) {
    return [
      {
        id: `${event.id}-fallback`,
        parts: [
          textPart(
            event.actionType === 'moved'
              ? 'Переместил карточку'
              : 'Изменил задачу'
          )
        ]
      }
    ];
  }

  return lines;
};

/**
 * Собирает ID конкретного поля из всех событий.
 */
const collectChangedIds = (
  events: ITaskHistoryEvent[],
  field: string
): number[] => {
  // Set исключает повторные запросы одинаковых справочников.
  const ids = new Set<number>();

  events.forEach(event => {
    event.changes
      .filter(change => change.field === field)
      .forEach(change => {
        // Для перехода нужны обе стороны изменения.
        [change.before, change.after].forEach(value => {
          const id = Number(value);
          if (Number.isInteger(id) && id > 0) {
            ids.add(id);
          }
        });
      });
  });

  return [...ids];
};

/**
 * Загружает названия сущностей, упомянутых в истории.
 */
const loadReferences = async (
  events: ITaskHistoryEvent[],
  requestId: number
): Promise<void> => {
  // Текущие теги доступны без дополнительного запроса.
  props.tags.forEach(tag => {
    state.tagReferences[tag.value] = {
      label: tag.label,
      color: tag.color,
      bg: tag.bg
    };
  });

  // Проекты нужны для подписей и загрузки архивных тегов.
  const projectIds = new Set<number>(
    events.map(event => Number(event.projectId)).filter(Boolean)
  );
  if (props.projectId) {
    projectIds.add(props.projectId);
  }
  collectChangedIds(events, 'projectId').forEach(id => projectIds.add(id));

  const projectsResult = await boardApi.fetchProjects();
  if (requestId !== historyRequestId) {
    return;
  }

  if (projectsResult.ok && Array.isArray(projectsResult.data)) {
    projectsResult.data.forEach((project: any) => {
      // Сохраняем только необходимые для истории поля.
      state.projectNames[String(project.id)] = String(
        project.title || project.name || `#${project.id}`
      );
    });
  }

  // Теги разных проектов загружаются параллельно и не блокируют друг друга.
  await Promise.all(
    [...projectIds].map(async projectId => {
      const result = await boardApi.fetchProjectTags(projectId);
      if (
        requestId !== historyRequestId ||
        !result.ok ||
        !Array.isArray(result.data)
      ) {
        return;
      }

      result.data.forEach((tag: any) => {
        // API может не вернуть bg, поэтому используем общий фон тегов доски.
        state.tagReferences[String(tag.id)] = {
          label: String(tag.label || `#${tag.id}`),
          color: String(tag.color || 'var(--link-color, #407bff)'),
          bg: String(tag.bg || '#e8eeff')
        };
      });
    })
  );

  // Доски и колонки получаем только для реально упомянутых перемещений.
  const boardIds = new Set<number>(collectChangedIds(events, 'boardId'));
  if (props.boardId) {
    boardIds.add(props.boardId);
  }

  await Promise.all(
    [...boardIds].map(async boardId => {
      const result = await boardApi.fetchBoard(boardId);
      if (requestId !== historyRequestId || !result.ok || !result.data) {
        return;
      }

      // Одна загрузка доски даёт и её название, и все названия колонок.
      state.boardNames[String(boardId)] = String(
        result.data.title || result.data.name || `#${boardId}`
      );
      if (Array.isArray(result.data.columns)) {
        result.data.columns.forEach((column: any) => {
          state.columnNames[String(column.id)] = String(
            column.title || column.name || `#${column.id}`
          );
        });
      }
    })
  );
};

/**
 * Загружает первую или следующую страницу истории.
 */
const loadHistory = async (reset: boolean): Promise<void> => {
  // Новый полный запрос инвалидирует результаты предыдущего taskId.
  const requestId = reset ? ++historyRequestId : historyRequestId;
  state.error = '';
  state.isLoading = reset;
  state.isLoadingMore = !reset;

  if (reset) {
    // Не показываем историю предыдущей задачи во время загрузки.
    state.events = [];
    state.nextCursor = null;
  }

  const result = await boardApi.fetchTaskHistory(
    props.taskId,
    reset ? null : state.nextCursor
  );

  if (requestId !== historyRequestId) {
    return;
  }

  if (!result.ok || !result.data || !Array.isArray(result.data.items)) {
    state.error = 'Не удалось загрузить историю задачи';
    state.isLoading = false;
    state.isLoadingMore = false;
    return;
  }

  // Сервер возвращает события от новых к старым.
  state.events = reset
    ? result.data.items
    : [...state.events, ...result.data.items];
  state.nextCursor = result.data.nextCursor;

  // Справочники разрешаются после получения самих событий.
  await loadReferences(result.data.items, requestId);
  if (requestId === historyRequestId) {
    state.isLoading = false;
    state.isLoadingMore = false;
  }
};

watch(
  () => props.taskId,
  () => {
    // При смене открытой задачи история полностью перезагружается.
    void loadHistory(true);
  },
  { immediate: true }
);
</script>

<style scoped>
.task-history {
  width: 100%;
  min-width: 0;
  color: var(--text-color, #181818);
}

.task-history__state {
  display: flex;
  min-height: 160px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px dashed var(--border-color, #e8e8e8);
  border-radius: 8px;
  background: var(--background-light-color, #f8f8f8);
  color: var(--text-neutral-color, #757d8a);
  font-size: 14px;
  text-align: center;
}

.task-history__list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.task-history__item {
  box-sizing: border-box;
  min-height: 67px;
  padding: 16px;
  border-bottom: 1px solid var(--border-color, #e7e7e7);
}

.task-history__item:first-child {
  border-top: 1px solid var(--border-color, #e7e7e7);
}

.task-history__header {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.task-history__author {
  min-width: 0;
  overflow: hidden;
  color: var(--text-color, #181818);
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-history__time {
  flex: 0 0 auto;
  margin-left: 4px;
  color: var(--text-neutral-color, #757d8a);
  font-size: 12px;
  white-space: nowrap;
}

.task-history__description {
  display: grid;
  gap: 6px;
  padding-left: 38px;
  margin-top: 6px;
}

.task-history__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: var(--text-color, #181818);
  font-size: 13px;
  line-height: 18px;
}

.task-history__part--strong {
  font-weight: 700;
}

.task-history__part--chip {
  display: inline-flex;
  min-height: 22px;
  align-items: center;
  padding: 2px 8px;
  border: 1px solid;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  white-space: nowrap;
}

.task-history__pagination {
  display: flex;
  justify-content: center;
  padding: 16px;
}

@media (max-width: 560px) {
  .task-history__header {
    flex-wrap: wrap;
  }

  .task-history__time {
    width: calc(100% - 38px);
    margin-left: 38px;
  }

  .task-history__description {
    padding-left: 0;
  }
}
</style>
