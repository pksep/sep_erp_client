<template>
  <TableRow
    class="table-parent-row"
    :class="$attrs.class"
    @click="$attrs.onClick"
  >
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

  <template v-if="isOpen && hasChildren">
    <TableParentRow
      v-for="(childrenItem, idx) in children"
      :key="childrenItem.id"
      class="table-parent-row__chilren-row"
      :children-attribute="props.childrenAttribute"
      :class="{
        'table-parent-row__chilren-row_color': (props.lvl + 1) % 2 === 0
      }"
      :idx="idx"
      :item="childrenItem"
      :lvl="props.lvl + 1"
      :prefix="props.prefix"
    >
      <template #default="slotProps">
        <slot v-bind="slotProps" />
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
  childrenRowClass: 'table-parent-row__chilren-row'
});

const isOpen = ref(false);

const children = computed((): TTableParentRowItem<T>[] => {
  // Получаем значение поля с дочерними строками по имени из props.
  const childrenValue = props.item[props.childrenAttribute];

  // Возвращаем дочерние строки только если значение является массивом.
  return Array.isArray(childrenValue)
    ? (childrenValue as TTableParentRowItem<T>[])
    : [];
});

const hasChildren = computed((): boolean => {
  // Проверяем наличие дочерних строк для отображения вложенного уровня.
  return children.value.length > 0;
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
