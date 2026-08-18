<template>
  <div class="diff">
    <div v-for="(change, i) in changes" :key="i" class="diff-block">
      <div class="diff-block__label">{{ change.label }}:</div>

      <div v-if="isGroupedStructuredChange(change)" class="diff-item">
        <div class="diff-row diff-row--tables">
          <NotificationValue
            v-if="getGroupedStructuredBeforeValue(change).length"
            value-class="diff-value--before"
            :value="getGroupedStructuredBeforeValue(change)"
            @entity-click="handleEntityClick"
          />
          <span
            v-if="
              getGroupedStructuredBeforeValue(change).length &&
              getGroupedStructuredAfterValue(change).length
            "
            class="diff-arrow"
          >
            <YIcon height="14" name="arrow-left" />
          </span>
          <NotificationValue
            v-if="getGroupedStructuredAfterValue(change).length"
            value-class="diff-value--after"
            :value="getGroupedStructuredAfterValue(change)"
            @entity-click="handleEntityClick"
          />
        </div>
      </div>

      <template v-else>
        <div v-for="(item, j) in change.items" :key="j" class="diff-item">
          <div class="diff-row">
            <span
              v-if="shouldShowItemLabel(item, change)"
              class="diff-row__label"
            >
              {{ item.label }}:
            </span>

            <template v-if="item.type === 'update'">
              <NotificationValue
                v-if="item.before"
                value-class="diff-value--before"
                :value="item.before"
                @entity-click="handleEntityClick"
              />
              <span v-if="item.before && item.after" class="diff-arrow">
                <YIcon height="14" name="arrow-left"
              /></span>
              <NotificationValue
                v-if="item.after"
                value-class="diff-value--after"
                :value="item.after"
                @entity-click="handleEntityClick"
              />
            </template>

            <template v-else-if="item.type === 'add'">
              <NotificationValue
                value-class="diff-value--after"
                :value="item.after"
                @entity-click="handleEntityClick"
              />
            </template>

            <template v-else-if="item.type === 'remove'">
              <NotificationValue
                value-class="diff-value--before"
                :value="item.before"
                @entity-click="handleEntityClick"
              />
            </template>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  INotificationStructuredValueItem,
  NotificationDiffFieldValue,
  NotificationEntityModalType
} from '@/types/notification';
import NotificationValue from '@/components/Notification/NotificationValue.vue';

type DiffValue = {
  type: 'update' | 'add' | 'remove';
  label?: string;
  groupLabel?: string;
  before?: NotificationDiffFieldValue;
  after?: NotificationDiffFieldValue;
};

type ChangeBlock = {
  type: 'update' | 'add' | 'remove';
  label: string;
  items: DiffValue[];
};

defineProps<{
  changes: ChangeBlock[];
}>();

const emit = defineEmits<{
  (
    e: 'entity-click',
    payload: { id: number; type: NotificationEntityModalType }
  ): void;
}>();

/**
 * Проверяет, что значение можно отрисовать строкой структурированной таблицы.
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
 * Приводит значение diff-поля к массиву строк таблицы.
 */
const normalizeStructuredValues = (
  value?: NotificationDiffFieldValue
): INotificationStructuredValueItem[] => {
  if (Array.isArray(value)) {
    return value.filter(isStructuredValueItem);
  }

  if (isStructuredValueItem(value)) {
    return [value];
  }

  return [];
};

/**
 * Определяет, можно ли отрисовать блок изменений как агрегированные таблицы.
 */
const isGroupedStructuredChange = (change: ChangeBlock): boolean => {
  return (
    change.items.length > 0 &&
    change.items.every(item => {
      const beforeValues = normalizeStructuredValues(item.before);
      const afterValues = normalizeStructuredValues(item.after);

      return beforeValues.length > 0 || afterValues.length > 0;
    })
  );
};

/**
 * Собирает структурированные значения "до" в одну таблицу.
 */
const getGroupedStructuredBeforeValue = (
  change: ChangeBlock
): INotificationStructuredValueItem[] => {
  return change.items.flatMap(item => normalizeStructuredValues(item.before));
};

/**
 * Собирает структурированные значения "после" в одну таблицу.
 */
const getGroupedStructuredAfterValue = (
  change: ChangeBlock
): INotificationStructuredValueItem[] => {
  return change.items.flatMap(item => normalizeStructuredValues(item.after));
};

/**
 * Проверяет, что строковый label нужно показать отдельно от значения.
 */
const shouldShowItemLabel = (item: DiffValue, change: ChangeBlock): boolean => {
  if (!item.label || item.label === change.label) {
    return false;
  }

  return (
    normalizeStructuredValues(item.before).length === 0 &&
    normalizeStructuredValues(item.after).length === 0
  );
};

/**
 * Пробрасывает клик по сущности наружу.
 */
const handleEntityClick = (payload: {
  id: number;
  type: NotificationEntityModalType;
}): void => {
  emit('entity-click', payload);
};
</script>

<style scoped>
.diff {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.diff-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.diff-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.diff-row--tables {
  display: flex;
  align-items: center;
}

.diff-row > * {
  min-width: 0;
}

.diff-row__label {
  padding-right: 6px;
}

.diff-value--before,
.diff-value--after {
  padding: 2px 5px;
  border-radius: 5px;
  color: var(--text-primary);
  min-width: 0;
}

.diff-arrow {
  flex-shrink: 0;
  transform: rotate(180deg) scaleX(1.5);
  height: 14px;
}
</style>
