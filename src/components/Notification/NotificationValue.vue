<template>
  <span
    v-if="isLinkValue"
    v-html="formattedLinkValue"
    :class="[props.valueClass, 'notification-value--link']"
    @click.stop="handleValueClick"
  ></span>

  <div
    v-else-if="normalizedStructuredValue.length"
    class="notification-value__table-wrapper"
  >
    <table class="notification-value__table">
      <tbody>
        <tr
          v-for="item in normalizedStructuredValue"
          :key="getStructuredValueKey(item)"
        >
          <td
            v-for="column in visibleStructuredColumns"
            :key="`${getStructuredValueKey(item)}-${column.key}`"
            class="notification-value__table-cell"
          >
            <span
              v-if="getStructuredValueCell(item, column.key)"
              :class="[props.valueClass, 'notification-value__table-text']"
            >
              {{ getStructuredValueCell(item, column.key) }}
            </span>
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

type StructuredColumnKey = 'designation' | 'name' | 'quantity' | 'measure';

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
  { key: 'quantity' },
  { key: 'measure' }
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
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  min-width: 100%;
}

.notification-value__table {
  width: 100%;
  min-width: 100%;
  border-collapse: collapse;
  font-size: 16px;
  line-height: 1.35;
}

.notification-value__table-cell {
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
  border: 1px solid rgba(0, 0, 0, 0.08);
  overflow-wrap: anywhere;
}

.notification-value__table-text {
  display: inline;
}

.notification-value--link:deep(.link) {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: bottom;
}
</style>
