<template>
  <TableRow class="table-parent-row" v-bind="$attrs">
    <slot
      :handle-toggle
      :has-children
      :idx
      :is-open
      :item="props.item"
      :lvl="props.lvl"
      :prefix="props.prefix"
    />
  </TableRow>

  <template v-if="isOpen && isChildrenLoading">
    <slot
      name="children-loading"
      :idx="props.idx"
      :item="props.item"
      :lvl="props.lvl"
      :prefix="props.prefix"
    />
  </template>

  <template v-if="isOpen && hasChildren">
    <TableParentRow
      v-for="(childrenItem, idx) in children"
      :key="childrenItem.id"
      class="table-parent-row__chilren-row"
      :children-attribute="props.childrenAttribute"
      :class="{
        'table-parent-row__chilren-row_color': (props.lvl + 1) % 2 === 0
      }"
      :compare-items="props.compareItems"
      :idx="idx"
      :item="childrenItem"
      :loading-children-ids="props.loadingChildrenIds"
      :lvl="props.lvl + 1"
      :prefix="props.prefix"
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
import { computed, ref } from 'vue';

defineOptions({
  name: 'TableParentRow',
  inheritAttrs: false
});

const props = withDefaults(defineProps<ITableParentRowProps<T>>(), {
  lvl: 1,
  childrenAttribute: 'childrens',
  childrenRowClass: 'table-parent-row__chilren-row',
  loadingChildrenIds: () => []
});

const isOpen = ref(false);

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
  // Ищем идентификатор текущей строки в списке загружаемых дочерних элементов.
  return props.loadingChildrenIds.includes(props.item.id);
});

/**
 * Переключает отображение дочерних строк текущего элемента.
 */
const handleToggle = (): void => {
  // Меняем состояние раскрытия текущего уровня.
  isOpen.value = !isOpen.value;
};

defineExpose({ isOpen, handleToggle });
</script>

<style scoped>
.table-parent-row__chilren-row_color {
  background-color: var(--background-light-color);
}
</style>
