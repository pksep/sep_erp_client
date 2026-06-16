<template>
  <TableRow>
    <slot
      :handle-toggle
      :has-children
      :is-open
      :item="props.item"
      :lvl="props.lvl"
    />
  </TableRow>

  <template v-if="isOpen && hasChildren">
    <TableParentRow
      v-for="childrenItem in children"
      :key="childrenItem.id"
      :children-attribute="props.childrenAttribute"
      :item="childrenItem"
      :lvl="props.lvl + 1"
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
  name: 'TableParentRow'
});

const props = withDefaults(defineProps<ITableParentRowProps<T>>(), {
  lvl: 1,
  childrenAttribute: 'childrens'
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
  // Запрещаем раскрытие строки без дочерних элементов.
  if (!hasChildren.value) return;

  // Меняем состояние раскрытия текущего уровня.
  isOpen.value = !isOpen.value;
};

defineExpose({ isOpen, handleToggle });
</script>

<style scoped></style>
