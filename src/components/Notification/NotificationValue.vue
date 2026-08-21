<template>
  <span
    v-if="isLinkValue"
    v-html="formattedLinkValue"
    :class="[props.valueClass, 'notification-value--link']"
    @click.stop="handleValueClick"
  ></span>

  <div v-else-if="normalizedStructuredValue.length">
    <table class="notification-value__table">
      <tbody>
        <tr
          v-for="item in normalizedStructuredValue"
          :key="getStructuredValueKey(item)"
          class="notification-value__table-row"
        >
          <td
            v-for="column in visibleStructuredColumns"
            :key="`${getStructuredValueKey(item)}-${column.key}`"
            :class="['notification-value__table-cell']"
          >
            <div
              v-if="
                getStructuredValueCell(item, column.key) &&
                !isStructuredCellLinkValue(item, column.key)
              "
              :class="[props.valueClass, 'notification-value__table-text']"
            >
              {{ getStructuredValueCell(item, column.key) }}
            </div>
            <span
              v-else-if="getStructuredValueCell(item, column.key)"
              v-html="getStructuredFormattedCellHtml(item, column.key)"
              :class="[
                props.valueClass,
                'notification-value__table-text',
                'notification-value--link'
              ]"
              @click.stop="handleValueClick"
            ></span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <span v-else-if="plainValue" :class="props.valueClass">
    {{ plainValue }}
  </span>
</template>

<script setup lang="ts">
import {
  formatNotificationValueHtml,
  getNotificationLinkPayloadFromTarget,
  isNotificationLinkValue
} from '@/utils/helpers/notification-link';
import type {
  INotificationStructuredValueItem,
  NotificationDiffFieldValue,
  NotificationEntityModalType
} from '@/types/notification';
import { computed } from 'vue';

type StructuredColumnKey = 'designation' | 'name' | 'measure' | 'quantity';

interface INotificationStructuredValueColumn {
  key: StructuredColumnKey;
}

const props = defineProps<{
  value?: NotificationDiffFieldValue;
  valueClass: string;
}>();

const emit = defineEmits<{
  (
    e: 'entity-click',
    payload: { id: number; type: NotificationEntityModalType }
  ): void;
}>();

const structuredValueColumns: INotificationStructuredValueColumn[] = [
  { key: 'designation' },
  { key: 'name' },
  { key: 'measure' },
  { key: 'quantity' }
];

/**
 * Проверяет, что значение пришло в новом структурированном формате.
 */
const isStructuredValueItem = (
  value: unknown
): value is INotificationStructuredValueItem => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.designation === 'string' &&
    (typeof candidate.quantity === 'number' ||
      typeof candidate.quantity === 'string') &&
    typeof candidate.measure === 'string'
  );
};

/**
 * Нормализует значение уведомления в массив структурированных записей.
 */
const normalizedStructuredValue = computed<INotificationStructuredValueItem[]>(
  () => {
    if (Array.isArray(props.value)) {
      return props.value.filter(isStructuredValueItem);
    }

    if (isStructuredValueItem(props.value)) {
      return [props.value];
    }

    return [];
  }
);

/**
 * Возвращает только те колонки таблицы, в которых есть хотя бы одно значение.
 */
const visibleStructuredColumns = computed<INotificationStructuredValueColumn[]>(
  () => {
    // Скрываем пустые столбцы, чтобы таблица для характеристик оставалась компактной.
    return structuredValueColumns.filter(column => {
      return normalizedStructuredValue.value.some(item => {
        return getStructuredValueCell(item, column.key) !== '';
      });
    });
  }
);

/**
 * Определяет, нужно ли отрисовывать значение как ссылку на сущность.
 */
const isLinkValue = computed<boolean>(() => {
  return (
    typeof props.value === 'string' && isNotificationLinkValue(props.value)
  );
});

/**
 * Возвращает html для строкового значения-ссылки.
 */
const formattedLinkValue = computed<string | null>(() => {
  if (typeof props.value !== 'string') {
    return null;
  }

  return formatNotificationValueHtml(props.value);
});

/**
 * Возвращает плоское строковое значение для простых случаев.
 */
const plainValue = computed<string>(() => {
  return typeof props.value === 'string' ? props.value : '';
});

/**
 * Собирает стабильный ключ для строки структурированного значения.
 */
const getStructuredValueKey = (
  value: INotificationStructuredValueItem
): string => {
  // Собираем ключ из полей значения, чтобы Vue корректно обновлял строки таблицы.
  return [
    value.id,
    value.designation,
    value.name,
    value.quantity,
    value.measure
  ].join(':');
};

/**
 * Возвращает текст ячейки для выбранной колонки таблицы.
 */
const getStructuredValueCell = (
  value: INotificationStructuredValueItem,
  columnKey: StructuredColumnKey
): string => {
  // Нормализуем пустые значения, чтобы проще было скрывать пустые колонки.
  const cellValue = value[columnKey];

  if (cellValue === null || cellValue === undefined || cellValue === '') {
    return '';
  }

  // Приводим значение к строке для стабильного отображения в ячейках.
  return String(cellValue);
};

/**
 * Проверяет, что значение ячейки структурированной таблицы является ссылкой.
 */
const isStructuredCellLinkValue = (
  value: INotificationStructuredValueItem,
  columnKey: StructuredColumnKey
): boolean => {
  return isNotificationLinkValue(getStructuredValueCell(value, columnKey));
};

/**
 * Возвращает html для ссылки внутри структурированной ячейки.
 */
const getStructuredFormattedCellHtml = (
  value: INotificationStructuredValueItem,
  columnKey: StructuredColumnKey
): string | null => {
  return formatNotificationValueHtml(getStructuredValueCell(value, columnKey));
};

/**
 * Пробрасывает клик по ссылке внутри значения уведомления наружу.
 */
const handleValueClick = (event: MouseEvent): void => {
  // Забираем id и тип сущности из вложенного mark-элемента.
  const payload = getNotificationLinkPayloadFromTarget(event.target);

  if (!payload) {
    return;
  }

  // Не даем клику раскрывать само уведомление.
  event.stopPropagation();
  emit('entity-click', payload);
};
</script>

<style scoped>
.notification-value__table-wrapper {
  display: block;
  overflow-x: auto;
}

.notification-value__table {
  table-layout: fixed;
  border: 0;
  border-collapse: separate;
  border-spacing: 0;
}

.notification-value__table-row:first-child
  .notification-value__table-cell:first-child {
  border-top-left-radius: 10px;
}

.notification-value__table-row:first-child
  .notification-value__table-cell:last-child {
  border-top-right-radius: 10px;
}

.notification-value__table-row:last-child
  .notification-value__table-cell:first-child {
  border-bottom-left-radius: 10px;
}

.notification-value__table-row:last-child
  .notification-value__table-cell:last-child {
  border-bottom-right-radius: 10px;
}

.notification-value__table-cell {
  padding: 5px;
  text-align: left;
  font-size: 14px;
  vertical-align: middle;
  border: 0.5px var(--border-table) solid;
  max-width: 300px;
}

.notification-value__table-cell {
  border-left: 0;
  border-bottom: 0;
}

.notification-value__table-cell:first-child {
  border-left: 0.5px var(--border-table) solid;
}

.notification-value__table-row:last-child .notification-value__table-cell {
  border-bottom: 0.5px var(--border-table) solid;
}

.notification-value__table-cell:nth-last-child(1),
.notification-value__table-cell:nth-last-child(2) {
  min-width: 35px;
  white-space: nowrap;
  text-align: center;
}

.notification-value__table-text {
  display: inline;
  border-radius: 5px;
  gap: 10px;
  opacity: 1;
  padding: 2px 5px;
}

.notification-value--link:deep(.link) {
  display: inline-block;
  max-width: 100%;
  line-height: inherit;
  vertical-align: top;
  color: var(--text-primary) !important;
  text-decoration: none;
  border-bottom: 1px solid currentColor;
  padding-bottom: 1px;
  box-sizing: border-box;
}

.diff-value--before {
  background: var(--border-table);
  display: inline-block;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.diff-value--after {
  background: var(--table-surface-green);
  display: inline-block;
  max-width: 100%;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
}
</style>
