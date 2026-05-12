<template>
  <div class="filters" :data-testid="props.dataTestid">
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <button
      data-tour-id="Filter-Attention"
      :class="[`filters__btn`, { active: state.isSortedByAttention }]"
      :data-testid="`${props.dataTestid}-SortByAttention`"
      @click="toggleFilter('isSortedByAttention')"
    >
      Фильтровать по отметке
    </button>
    <button
      data-tour-id="Filter-Date"
      :class="[`filters__btn`, { active: state.isSortedByDate }]"
      :data-testid="`${props.dataTestid}-SortByDate`"
      @click="toggleFilter('isSortedByDate')"
    >
      Сортировать по дате создания
    </button>
    <button
      data-tour-id="Filter-Own"
      :class="[`filters__btn`, { active: state.isSortedByOwn }]"
      :data-testid="`${props.dataTestid}-SortByOwn`"
      :disabled="props.disableSortByOwn"
      @click="toggleFilter('isSortedByOwn')"
    >
      Показать мои
    </button>
    <button
      v-if="props.addFilterByDiscontinued"
      data-tour-id="Filter-Discontinued"
      :class="[`filters__btn`, { active: state.isDiscontinued }]"
      :data-testid="`${props.dataTestid}-DominatedProduction`"
      @click="toggleFilter('isDiscontinued')"
    >
      Снято с производства
    </button>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { IFilterProps } from '@/UI/interfaces/interfaces';

const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<IFilterProps>(), {
  disableSortByOwn: false,
  addFilterByDiscontinued: false,
  dataTestid: 'Filter',
  initialFilterParams: () => ({})
});

type FilterKey = keyof NonNullable<IFilterProps['initialFilterParams']>;

/**
 * Возвращает начальное значение фильтра из props.
 * @param key Ключ фильтра.
 * @returns Начальное boolean-значение.
 */
const getInitialFilterValue = (key: FilterKey): boolean => {
  // Приводим необязательное значение к boolean для состояния кнопки.
  return Boolean(props.initialFilterParams[key]);
};

const state = reactive({
  isSortedByAttention: getInitialFilterValue('isSortedByAttention'),
  isSortedByDate: getInitialFilterValue('isSortedByDate'),
  isSortedByOwn: getInitialFilterValue('isSortedByOwn'),
  isDiscontinued: getInitialFilterValue('isDiscontinued')
});

/**
 * Синхронизирует локальное состояние кнопок с начальными параметрами родителя.
 */
const syncInitialFilterParams = (): void => {
  // Обновляем только UI-состояние, query остается зоной ответственности родителя.
  state.isSortedByAttention = getInitialFilterValue('isSortedByAttention');
  state.isSortedByDate = getInitialFilterValue('isSortedByDate');
  state.isSortedByOwn = getInitialFilterValue('isSortedByOwn');
  state.isDiscontinued = getInitialFilterValue('isDiscontinued');
};

/**
 * Передает родителю актуальное состояние chip-фильтров.
 */
const emitFilterParams = (): void => {
  // Родитель отвечает за применение фильтров и сохранение их в query.
  emits('unmount', {
    isSortedByAttention: state.isSortedByAttention,
    isSortedByDate: state.isSortedByDate,
    isSortedByOwn: state.isSortedByOwn,
    ...(props.addFilterByDiscontinued
      ? { isDiscontinued: state.isDiscontinued }
      : {})
  });
};

/**
 * Переключает выбранный chip-фильтр и сразу сообщает родителю новое состояние.
 * @param key Ключ фильтра, который нужно переключить.
 */
const toggleFilter = (key: FilterKey): void => {
  // Сначала обновляем локальный active-класс кнопки.
  state[key] = !state[key];

  // Затем синхронно отправляем новое состояние родителю.
  emitFilterParams();
};

watch(
  () => props.initialFilterParams,
  () => {
    // Если родитель восстановил фильтры из query, отображаем их активными chip-кнопками.
    syncInitialFilterParams();
  },
  { deep: true }
);
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0;
  }

  & > p {
    margin-right: 15px;
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
  }
}

button.filters__btn {
  cursor: pointer;
  background-color: var(--white);
  color: var(--color-text, #181818);
  border: 1px solid;
  border-color: var(--base-border, #dedede);
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    background-color: var(--disabled-background, var(--button-neutral-color));
    color: var(--disabled-color, var(--text-light-color));
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active, var(--primary-color));
    }
    &.active {
      color: var(--active, var(--primary-color));
      border-color: var(--active, var(--primary-color));
    }
  }
}
</style>
