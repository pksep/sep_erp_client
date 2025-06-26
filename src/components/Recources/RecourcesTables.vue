<template>
  <div class="resources-tables">
    <RecourcesTable
      :type
      :instance
      :items="typeItems"
      header-title="Тип"
      class="resources-tables__table resources-tables__table_type"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.type, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.type, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.type, id)"
    />

    <RecourcesTable
      :type
      :instance
      :items="subtypeItems"
      header-title="Подтип"
      class="resources-tables__table resources-tables__table_subtype"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.subtype, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.subtype, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.subtype, id)"
    />

    <RecourcesTable
      :type
      :instance
      :items="entityItems"
      header-title="Наименовани"
      class="resources-tables__table resources-tables__table_name"
      @unmount-scroll="event => unmountScroll(EnumRecourceTable.entity, event)"
      @unmount-search="value => unmountSearch(EnumRecourceTable.entity, value)"
      @unmount-select="id => unmountSelect(EnumRecourceTable.entity, id)"
    />
  </div>
</template>

<script setup lang="ts">
import { EnumRecourceTable } from '@/components/Recources/enum/enum';
import {
  IRecourcesTablesEmit,
  IRecourcesTablesProps
} from '@/components/Recources/interface/interface';
import RecourcesTable from '@/components/Recources/RecourcesTable.vue';

defineOptions({
  name: 'RecourcesTables'
});

defineProps<IRecourcesTablesProps>();
const emit = defineEmits<IRecourcesTablesEmit>();

const unmountScroll = (type: EnumRecourceTable, event: Event): void =>
  emit('unmount-scroll', type, event);

const unmountSearch = (type: EnumRecourceTable, value: string): void =>
  emit('unmount-search', type, value);

const unmountSelect = (type: EnumRecourceTable, id: number | null): void =>
  emit('unmount-select', type, id);
</script>

<style scoped>
.resources-tables {
  display: flex;
  gap: var(--gap, 6px);
}
.resources-tables__table {
  flex: 1 1 0;
  height: var(--height-table, auto);
  max-height: var(--max-height-table, auto);
  margin-right: 10px;
}

.resources-tables__table:last-child {
  margin-right: 0;
}

.resources-tables__table:has(.scroll-wrapper__track_vertical) {
  margin-right: 0;
}

.resources-tables__table_subtype {
  max-width: var(--max-width-subtype, auto);
}

.resources-tables__table_type {
  max-width: var(--max-width-type, auto);
}

.resources-tables__table_name {
  max-width: var(--max-width-name, auto);
}

.resources-tables__head-row {
}

.resources-tables__th {
  height: 60px;
}

.resources-tables__row {
}

.resources-tables__table_type td,
.resources-tables__table_subtype td {
  text-align: center;
}
</style>
