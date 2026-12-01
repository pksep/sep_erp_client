<template>
  <section
    class="task-history"
    :aria-busy="state.isLoading || state.isLoadingMore"
    :data-testid="props.dataTestid"
  >
    <div
      v-if="state.isLoading"
      class="task-history__skeletons"
      :data-testid="`${props.dataTestid}-Loading`"
    >
      <YSkeleton
        v-for="index in 3"
        :key="index"
        class="task-history__skeleton"
      />
    </div>

    <div
      v-else-if="state.error"
      class="task-history__state"
      :data-testid="`${props.dataTestid}-Error`"
    >
      <span>{{ state.error }}</span>
      <YButton
        data-tour-id="TaskHistory-Button-Povtorit-1"
        type="outline"
        @click="loadHistory(true)"
      >
        Повторить
      </YButton>
    </div>

    <div
      v-else-if="!displayEvents.length && !props.events"
      class="task-history__state"
      :data-testid="`${props.dataTestid}-Empty`"
    >
      История изменений пока пуста
    </div>

    <template v-else>
      <ol class="task-history__list">
        <li
          v-for="event in displayEvents"
          :key="event.id"
          class="task-history__item"
          :class="{ 'task-history__item--interactive': props.interactive }"
          :data-testid="`${props.dataTestid}-Item-${event.id}`"
          :role="props.interactive ? 'button' : undefined"
          :tabindex="props.interactive ? 0 : undefined"
          @click="openEvent(event)"
          @keydown="handleEventKeydown(event, $event)"
        >
          <slot name="event-heading" :event="event" />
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
              v-for="line in props.formatEvent
                ? props.formatEvent(event)
                : buildEventLines(event)"
              :key="line.id"
              class="task-history__line"
            >
              <template
                v-for="(part, index) in line.parts"
                :key="`${line.id}-${index}`"
              >
                <YBadges
                  v-if="part.kind === 'badge'"
                  class="task-history__badge"
                  disabled
                  :text="part.text"
                  :type="part.badgeType"
                />
                <span v-else :class="`task-history__part--${part.kind}`">
                  {{ part.text }}
                </span>
              </template>
            </p>
          </div>
        </li>
      </ol>

      <div v-if="state.nextCursor" class="task-history__pagination">
        <YButton
          data-tour-id="TaskHistory-Button-Zagruzka-2"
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
import { BadgesTypeEnum } from '@pksep/yui';
import { computed, nextTick, reactive, watch } from 'vue';
import useBoardApi from '@/api/board';
import BoardUserAvatar from '@/views/TaskBoard/BoardUserAvatar.vue';
import { normalizeTaskEntity, taskEntityLabel } from './utils/task-entity';
import type {
  ITaskHistoryChange,
  ITaskHistoryCollectionDelta,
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

const emit = defineEmits<{
  openEvent: [event: ITaskHistoryEvent];
  rendered: [];
}>();

/** Обычная история остаётся статичной; личная лента открывает задачу по всей записи. */
function openEvent(event: ITaskHistoryEvent): void {
  if (props.interactive) emit('openEvent', event);
}

/** Обработка клавиш относится только к кликабельной ленте, не к обычной истории задачи. */
function handleEventKeydown(
  event: ITaskHistoryEvent,
  keyboard: KeyboardEvent
): void {
  if (!props.interactive || !['Enter', ' '].includes(keyboard.key)) return;
  keyboard.preventDefault();
  openEvent(event);
}

const boardApi = useBoardApi();
const displayEvents = computed<ITaskHistoryEvent[]>(
  () => props.events ?? state.events
);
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
    badgeType: BadgesTypeEnum.green
  },
  medium: {
    label: 'Средний',
    badgeType: BadgesTypeEnum.orange
  },
  high: {
    label: 'Высокий',
    badgeType: BadgesTypeEnum.red
  },
  urgent: {
    label: 'Наивысший',
    badgeType: BadgesTypeEnum.red
  }
};

const approvalReferences: Record<string, ITaskHistoryTagReference> = {
  yes: {
    label: 'Да',
    badgeType: BadgesTypeEnum.green
  },
  no: {
    label: 'Нет',
    badgeType: BadgesTypeEnum.red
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
let externalReferencesLoaded = false;
const resolvedExternalEvents = new Set<number>();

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
 * Создаёт фрагмент с плашкой из дизайн-системы SEP UI.
 */
const badgePart = (
  text: string,
  badgeType: BadgesTypeEnum = BadgesTypeEnum.blue
): ITaskHistoryPart => {
  // Тип передаётся штатному YBadges без локальных цветов и геометрии.
  return {
    badgeType,
    kind: 'badge',
    text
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
 * Вычисляет только добавленные и удалённые элементы множественного поля.
 */
const getCollectionDelta = (
  change: ITaskHistoryChange
): ITaskHistoryCollectionDelta => {
  // Set позволяет не включать в историю элементы, оставшиеся без изменений.
  const beforeIds = new Set(normalizeIds(change.before));
  const afterIds = new Set(normalizeIds(change.after));

  return {
    // Сохраняем порядок итогового выбора для добавленных элементов.
    addedIds: [...afterIds].filter(id => !beforeIds.has(id)),
    // Для удалённых элементов сохраняем их прежний порядок.
    removedIds: [...beforeIds].filter(id => !afterIds.has(id))
  };
};

/**
 * Преобразует список идентификаторов в разделённые пробелами SEP UI badges.
 */
const buildBadgeParts = (
  ids: string[],
  resolveLabel: (id: string) => string,
  resolveType?: (id: string) => BadgesTypeEnum
): ITaskHistoryPart[] => {
  // Каждый изменённый элемент получает отдельную штатную плашку.
  return ids.flatMap((id, index) => [
    ...(index ? [textPart(' ')] : []),
    badgePart(resolveLabel(id), resolveType?.(id))
  ]);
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
  return user?.value || user?.fullName || `#${id}`;
};

/**
 * Возвращает отображаемое имя автора события.
 */
const getActorName = (event: ITaskHistoryEvent): string => {
  // Поле login содержит требуемую компактную подпись автора.
  if (event.actor?.login || event.actor?.initial) {
    return event.actor.login || event.actor.initial || 'Система';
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
      badgeType: BadgesTypeEnum.blue
    }
  );
};

/**
 * Формирует строку изменения назначений исполнителей или контроллеров.
 */
const buildAssigneesLine = (
  change: ITaskHistoryChange,
  id: string
): ITaskHistoryLine | null => {
  // Показываем только фактически добавленных и удалённых исполнителей.
  const { addedIds, removedIds } = getCollectionDelta(change);
  const parts: ITaskHistoryPart[] = [];
  const role =
    change.field === 'controllerIds'
      ? ['Контроллер', 'Контроллеры']
      : change.field === 'responsibleIds'
        ? ['Ответственный', 'Ответственные']
        : ['Исполнитель', 'Исполнители'];

  if (addedIds.length) {
    parts.push(
      textPart(
        addedIds.length === 1
          ? `${role[0]} добавлен: `
          : `${role[1]} добавлены: `
      ),
      ...buildBadgeParts(addedIds, resolveUserName)
    );
  }

  if (removedIds.length) {
    if (parts.length) {
      parts.push(textPart('; '));
    }
    parts.push(
      textPart(
        removedIds.length === 1 ? `${role[0]} удалён: ` : `${role[1]} удалены: `
      ),
      ...buildBadgeParts(removedIds, resolveUserName)
    );
  }

  // Пустая дельта не должна создавать вводящую в заблуждение строку.
  return parts.length ? { id, parts } : null;
};

/**
 * Формирует строку изменения тегов.
 */
const buildTagsLine = (
  change: ITaskHistoryChange,
  id: string
): ITaskHistoryLine | null => {
  // Показываем только фактически добавленные и удалённые проектные теги.
  const { addedIds, removedIds } = getCollectionDelta(change);
  const parts: ITaskHistoryPart[] = [];
  /** Возвращает подпись проектного тега. */
  const resolveTagLabel = (tagId: string): string =>
    resolveTagReference(tagId).label;
  /** Возвращает тип SEP UI badge для проектного тега. */
  const resolveTagType = (tagId: string): BadgesTypeEnum =>
    resolveTagReference(tagId).badgeType;

  if (addedIds.length) {
    parts.push(
      textPart(addedIds.length === 1 ? 'Тег добавлен: ' : 'Теги добавлены: '),
      ...buildBadgeParts(addedIds, resolveTagLabel, resolveTagType)
    );
  }

  if (removedIds.length) {
    if (parts.length) {
      parts.push(textPart('; '));
    }
    parts.push(
      textPart(removedIds.length === 1 ? 'Тег удалён: ' : 'Теги удалены: '),
      ...buildBadgeParts(removedIds, resolveTagLabel, resolveTagType)
    );
  }

  // Пустая дельта не должна создавать вводящую в заблуждение строку.
  return parts.length ? { id, parts } : null;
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
          badgePart(formatValue(change.after))
        ]
      };
    case 'approvalStatus': {
      // Да/Нет получают те же семантические цвета, что и в форме задачи.
      const reference =
        approvalReferences[String(change.after)] ||
        ({
          label: formatValue(change.after),
          badgeType: BadgesTypeEnum.blue
        } satisfies ITaskHistoryTagReference);
      return {
        id,
        parts: [
          textPart('Утверждено в работу установлено на '),
          badgePart(reference.label, reference.badgeType)
        ]
      };
    }
    case 'priority': {
      // Приоритет отображается существующими цветами TaskPrioritySelect.
      const reference =
        priorityReferences[String(change.after)] ||
        ({
          label: formatValue(change.after),
          badgeType: BadgesTypeEnum.blue
        } satisfies ITaskHistoryTagReference);
      return {
        id,
        parts: [
          textPart('Приоритет установлен на '),
          badgePart(reference.label, reference.badgeType)
        ]
      };
    }
    case 'assigneeIds':
    case 'controllerIds':
    case 'responsibleIds':
      return buildAssigneesLine(change, id);
    case 'timeNormMinutes':
      return {
        id,
        parts: change.after
          ? [
              textPart('Норма времени установлена: '),
              strongPart(`${change.after} мин.`)
            ]
          : [textPart('Норма времени сброшена')]
      };
    case 'tagIds':
      return buildTagsLine(change, id);
    case 'dueDate':
      return {
        id,
        parts: change.after
          ? [
              textPart('Требуемое время готовности установлено на '),
              strongPart(formatDueDate(change.after))
            ]
          : [textPart('Требуемое время готовности сброшено')]
      };
    case 'startDate':
      return {
        id,
        parts: change.after
          ? [
              textPart('Дата начала работ установлена на '),
              strongPart(formatDueDate(change.after))
            ]
          : [textPart('Дата начала работ сброшена')]
      };
    case 'linkedEntity':
      return {
        id,
        parts: change.after
          ? [
              textPart('Сущность выбрана: '),
              badgePart(taskEntityLabel(normalizeTaskEntity(change.after)))
            ]
          : [textPart('Связь с сущностью убрана')]
      };
    case 'customAttributeValues':
      return {
        id,
        parts: [textPart('Изменил пользовательские атрибуты задачи')]
      };
    case 'projectId':
      return {
        id,
        parts: [
          textPart('Проект изменён на '),
          badgePart(resolveProjectName(change.after))
        ]
      };
    case 'boardId':
      return {
        id,
        parts: [
          textPart('Доска изменена на '),
          badgePart(resolveBoardName(change.after))
        ]
      };
    case 'columnId':
      return {
        id,
        parts: change.after
          ? [
              textPart('Карточка перенесена в колонку '),
              badgePart(resolveColumnName(change.after))
            ]
          : [textPart('Карточка удалена из колонки')]
      };
    case 'parentTaskId':
      return change.after
        ? {
            id,
            parts: [
              textPart('Задача стала подзадачей задачи '),
              badgePart(`#${formatValue(change.after)}`)
            ]
          }
        : {
            id,
            parts: [textPart('Открепил задачу от родительской задачи')]
          };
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

  if (event.actionType === 'commented') {
    return [
      {
        id: `${event.id}-comment`,
        parts: [textPart('Добавил комментарий к задаче')]
      }
    ];
  }

  if (event.metadata.eventType === 'subtask_created') {
    // Событие хранится у родителя, а название созданной подзадачи — в metadata.
    return [
      {
        id: `${event.id}-subtask-created`,
        parts: [
          textPart('Создал подзадачу '),
          strongPart(`«${formatValue(event.metadata.subtaskTitle)}»`)
        ]
      }
    ];
  }

  if (event.actionType === 'created') {
    const lines: ITaskHistoryLine[] = [
      {
        id: `${event.id}-created`,
        parts: [
          // В собственной истории и обычная задача, и подзадача создаются как задача.
          textPart('Создал задачу '),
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
          'controllerIds',
          'responsibleIds',
          'timeNormMinutes',
          'tagIds',
          'dueDate',
          'startDate',
          'linkedEntity',
          'customAttributeValues'
        ].includes(change.field)
      )
      .forEach((change, index) => {
        const line = buildChangeLine(change, event, index);
        if (line && change.after && normalizeIds(change.after).length !== 0) {
          lines.push(line);
        } else if (
          line &&
          ![
            'assigneeIds',
            'controllerIds',
            'responsibleIds',
            'tagIds'
          ].includes(change.field) &&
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
      badgeType: BadgesTypeEnum.blue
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

  const projectsResult =
    props.events && [...projectIds].every(id => state.projectNames[String(id)])
      ? null
      : await boardApi.fetchProjects();
  if (requestId !== historyRequestId) {
    return;
  }

  if (projectsResult?.ok && Array.isArray(projectsResult.data)) {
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
      if (
        props.events &&
        !events.some(
          event =>
            event.projectId === projectId &&
            event.changes.some(change => change.field === 'tagIds')
        )
      )
        return;
      const result = await boardApi.fetchProjectTags(projectId);
      if (
        requestId !== historyRequestId ||
        !result.ok ||
        !Array.isArray(result.data)
      ) {
        return;
      }

      result.data.forEach((tag: any) => {
        // Проектные теги отображаются стандартной синей плашкой SEP UI.
        state.tagReferences[String(tag.id)] = {
          label: String(tag.label || `#${tag.id}`),
          badgeType: BadgesTypeEnum.blue
        };
      });
    })
  );

  // Доски и колонки получаем только для реально упомянутых перемещений.
  const boardIds = new Set<number>(collectChangedIds(events, 'boardId'));
  events.forEach(event => {
    const id = Number(event.metadata.activityBoardId);
    if (Number.isSafeInteger(id) && id > 0) boardIds.add(id);
  });
  if (props.boardId) {
    boardIds.add(props.boardId);
  }

  await Promise.all(
    [...boardIds].map(async boardId => {
      if (
        props.events &&
        state.boardNames[String(boardId)] &&
        collectChangedIds(events, 'columnId').every(
          id => state.columnNames[String(id)]
        )
      )
        return;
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
  [() => props.taskId, () => props.events],
  () => {
    if (props.events) {
      const requestId = ++historyRequestId;
      // Незавершённые справочники остаются в следующем запросе при конкурентном событии.
      const newEvents = props.events.filter(
        event => !resolvedExternalEvents.has(event.id)
      );
      const needsReferences =
        !props.formatEvent &&
        newEvents.some(event =>
          event.changes.some(change =>
            ['projectId', 'boardId', 'columnId', 'tagIds'].includes(
              change.field
            )
          )
        );
      // Уже показанную ленту не скрываем ради фоновых подписей новых действий.
      state.isLoading = needsReferences && !externalReferencesLoaded;
      state.events = [];
      state.nextCursor = null;
      state.error = '';
      if (!props.events.length) {
        resolvedExternalEvents.clear();
        externalReferencesLoaded = false;
        state.projectNames = {};
        state.boardNames = {};
        state.columnNames = {};
        state.tagReferences = {};
        return;
      }
      // Даты, приоритеты и участники уже имеют подписи; не запрашиваем справочники ради них.
      if (!needsReferences) {
        newEvents.forEach(event => resolvedExternalEvents.add(event.id));
        externalReferencesLoaded = true;
        return;
      }
      void loadReferences(newEvents, requestId).finally(() => {
        if (requestId === historyRequestId) {
          newEvents.forEach(event => resolvedExternalEvents.add(event.id));
          externalReferencesLoaded = true;
          state.isLoading = false;
        }
      });
      return;
    }
    // При смене открытой задачи история полностью перезагружается.
    void loadHistory(true);
  },
  { immediate: true }
);

watch(
  [() => state.isLoading, displayEvents],
  async (): Promise<void> => {
    if (state.isLoading) return;
    // Наблюдать просмотр можно лишь после вывода записей, включая загрузку справочников.
    await nextTick();
    emit('rendered');
  },
  { immediate: true, flush: 'post' }
);
</script>

<style scoped>
.task-history {
  width: 100%;
  min-width: 0;
  color: var(--text-primary, var(--text-primary));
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
  color: var(--text-secondary, var(--text-secondary));
  font-size: 14px;
  text-align: center;
}

.task-history__list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.task-history__skeletons {
  display: grid;
  gap: 12px;
}

.task-history__skeleton {
  height: 110px;
  border-radius: 5px;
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

.task-history__item--interactive {
  cursor: pointer;
}

.task-history__item--interactive:hover {
  background: var(--surface-input-secondary);
}

.task-history__item--interactive:focus-visible {
  outline: 1px solid var(--border-hover);
  outline-offset: -1px;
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
  color: var(--text-primary, var(--text-primary));
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-history__time {
  flex: 0 0 auto;
  margin-left: 4px;
  color: var(--text-secondary, var(--text-secondary));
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
  color: var(--text-primary, var(--text-primary));
  font-size: 13px;
  line-height: 18px;
}

.task-history__part--strong {
  font-weight: 700;
}

.task-history__badge {
  flex: 0 0 auto;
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
