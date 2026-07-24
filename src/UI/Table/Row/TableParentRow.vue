<template>
  <TableRow class="table-parent-row" v-bind="$attrs">
    <slot
      :count-open-rowspan-by-children="countOpenRowspanByChildren"
      :handle-toggle
      :has-children
      :idx="props.idx"
      :is-open
      :item="props.item"
      :lvl="props.lvl"
      :prefix="rowPrefix"
    />
  </TableRow>

  <template v-if="isOpen && isChildrenLoading">
    <slot
      name="children-loading"
      :idx="props.idx"
      :item="props.item"
      :lvl="props.lvl"
      :prefix="rowPrefix"
    />
  </template>

  <template v-if="isOpen && hasChildren">
    <TableParentRow
      v-for="(childrenItem, idx) in children"
      :key="childrenItem.id"
      ref="childrenRows"
      class="table-parent-row__chilren-row"
      :children-attribute="props.childrenAttribute"
      :children-row-class="childrenRowClasses"
      :class="[
        { 'table-parent-row__chilren-row_color': (props.lvl + 1) % 2 === 0 },
        childrenRowClasses
      ]"
      :compare-items="props.compareItems"
      :idx="idx"
      :item="childrenItem"
      :loader-attribure-id="props.loaderAttribureId"
      :loading-children-ids="props.loadingChildrenIds"
      :lvl="props.lvl + 1"
      :prefix="getChildPrefix(idx)"
    >
      <template #default="slotProps">
        <slot v-bind="slotProps" />
      </template>

      <template #children-loading="slotProps">
        <slot name="children-loading" v-bind="slotProps" />
      </template>
    </TableParentRow>
  </template>
</template>

<script setup lang="ts" generic="T">
import {
  ITableParentRowProps,
  TTableParentRowItem
} from '@/UI/Table/Row/interface';
import { TableRow } from '@pksep/yui';
import { computed, ref, watchEffect } from 'vue';

defineOptions({
  name: 'TableParentRow',
  inheritAttrs: false
});

const props = withDefaults(defineProps<ITableParentRowProps<T>>(), {
  lvl: 1,
  childrenAttribute: 'childrens',
  childrenRowClass: 'table-parent-row__chilren-row',
  loadingChildrenIds: () => [],
  loaderAttribureId: 'id'
});

defineSlots<{
  'default'(props: {
    item: TTableParentRowItem<T>;
    handleToggle: () => void;
    lvl: number;
    prefix: string | number;
    isOpen: boolean;
    idx: number;
    hasChildren: boolean;
    countOpenRowspanByChildren: number;
  }): any;
  'children-loading'(props: {
    idx: number;
    item: TTableParentRowItem<T>;
    lvl: number;
    prefix: string | number;
  }): any;
}>();

const isOpen = ref(false);

const childrenRows = ref(null);
const childrenRowClasses = computed(() => {
  if (typeof props.childrenRowClass === 'string')
    return [props.childrenRowClass];

  return props.childrenRowClass;
});

const countOpenRowspanByChildren = computed((): number => {
  let count = props.lvl === 1 ? 1 : 0;

  if (isChildrenLoading.value) return count + 1;
  if (!isOpen.value || !props.item[props.childrenAttribute]?.length)
    return count;

  const grandchildrensCount =
    childrenRows.value?.reduce((acc, childrenRow) => {
      return acc + childrenRow.countOpenRowspanByChildren || 0;
    }, 0) || 0;

  const childrendsCount = props.item[props.childrenAttribute].length || 1;

  count += childrendsCount + grandchildrensCount;

  return count;
});

watchEffect(() => {});

/**
 * Возвращает полный порядковый номер текущей строки таблицы.
 */
const rowPrefix = computed((): string => {
  // Используем переданный префикс, если родительская строка уже сформировала путь.
  if (props.prefix !== undefined && props.prefix !== null) {
    // Приводим префикс к строке для единообразной склейки уровней.
    return String(props.prefix);
  }

  // Формируем номер строки по индексу, если внешний префикс не передан.
  return String((props.idx ?? 0) + 1);
});

/**
 * Возвращает дочерние строки текущего элемента с учетом переданного компаратора.
 */
const children = computed((): TTableParentRowItem<T>[] => {
  // Получаем значение поля с дочерними строками по имени из props.
  const childrenValue = props.item[props.childrenAttribute];

  // Проверяем, что поле с дочерними строками содержит массив.
  if (!Array.isArray(childrenValue)) return [];

  // Приводим значение к типу дочерних строк таблицы.
  const childrenItems = childrenValue as TTableParentRowItem<T>[];

  // Возвращаем исходный порядок, если компаратор сортировки не передан.
  if (!props.compareItems) return childrenItems;

  // Сортируем копию массива, чтобы не мутировать item.childrens.
  return [...childrenItems].sort(props.compareItems);
});

/**
 * Проверяет наличие дочерних строк для отображения вложенного уровня.
 */
const hasChildren = computed((): boolean => {
  // Проверяем наличие дочерних строк для отображения вложенного уровня.
  return children.value.length > 0;
});

/**
 * Проверяет, что для текущей строки загружаются дочерние элементы.
 */
const isChildrenLoading = computed((): boolean => {
  // Получаем значение поля, по которому текущая строка связывается с loader.
  const loadingId = props.item[props.loaderAttribureId];

  // Не отображаем loader, если выбранное поле не является допустимым идентификатором.
  if (typeof loadingId !== 'number' && typeof loadingId !== 'string') {
    return false;
  }

  // Ищем идентификатор текущей строки в списке загружаемых дочерних элементов.
  return props.loadingChildrenIds.includes(loadingId);
});

/**
 * Переключает отображение дочерних строк текущего элемента.
 */
const handleToggle = (): void => {
  // Меняем состояние раскрытия текущего уровня.
  isOpen.value = !isOpen.value;
};

/**
 * Формирует полный порядковый номер дочерней строки.
 */
const getChildPrefix = (childrenIdx: number): string => {
  // Добавляем к текущему номеру индекс дочерней строки.
  return `${rowPrefix.value}.${childrenIdx + 1}`;
};

defineExpose({ isOpen, handleToggle, countOpenRowspanByChildren });
</script>

<style scoped>
.table-parent-row__chilren-row_color :deep(td) {
  background-color: var(--table-surface-accent);
}
</style>
