<template>
  <table class="base-table" data-testid="BaseTable">
    <thead class="base-table__header" data-testid="BaseTable-Header">
      <tr data-testid="BaseTable-Header-Tr">
        <th
          v-for="header in headers"
          :key="header"
          class="base-table__th"
          data-testid="BaseTable-Header-Th"
        >
          {{ header }}
        </th>
      </tr>
    </thead>
    <tbody class="base-table__body" data-testid="BaseTable-Body">
      <template v-for="(section, idx) in sections" :key="idx">
        <tr
          v-if="section.title"
          class="base-table__section-header"
          :data-testid="`BaseTable-Body-SectionTr-${idx}`"
        >
          <td
            :colspan="state.countColumn"
            :data-testid="`BaseTable-Body-SectionTd-${idx}`"
          >
            {{ section.title }}
          </td>
        </tr>
        <tr
          v-for="row in section.values"
          :key="row.id"
          class="base-table__tr"
          :data-testid="`BaseTable-Body-Tr-${idx}-${row.id}`"
        >
          <td
            v-for="(column, idy) in row.columns"
            :key="idy"
            class="base-table__td"
            :class="getAdditionalClass(idy)"
            :data-testid="`BaseTable-Body-Td-${idx}-${row.id}-${idy}`"
          >
            {{ column }}
          </td>
        </tr>
      </template>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { IBaseTable } from '@/components/BaseTable/interface/interface';
import { computed, ComputedRef, reactive } from 'vue';

defineOptions({
  name: 'BaseTable'
});

const props = defineProps<IBaseTable>();

const state = reactive<{ countColumn: ComputedRef<number> }>({
  countColumn: computed(() => props.headers.length)
});

const getAdditionalClass = (idx: number): string[] => {
  if (props.styles) {
    const columnStyles = props.styles.find(style => {
      console.log(style.columnCount, idx + 1);

      return style.columnCount === idx + 1;
    });

    if (columnStyles) return columnStyles.styles;
  }

  return [];
};
</script>

<style scoped>
.base-table {
  --border-radius: 15px;
  width: 100%;
  border: none;
  border-radius: 15px;
  border-collapse: separate;
  border-spacing: 0;

  overflow: hidden;
}

.base-table th,
.base-table td {
  border: none;
  border-left: 1px solid var(--border-grey);
  border-top: 1px solid var(--border-grey);
  font-size: 14px;
}

.base-table tr:last-child td {
  border-bottom: 1px solid var(--border-grey); /* Линия снизу */
}

/* Последние ячейки в каждой строке */
.base-table th:last-child,
.base-table td:last-child {
  border-right: 1px solid var(--border-grey); /* Линия справа */
}

.base-table__header {
  border-radius: 15px;
  overflow: hidden;
  background-color: var(--blue9);
}
.base-table__th {
  padding: 19px 16px;
  font-weight: 700;
}

.base-table__th:first-child {
  border-top-left-radius: var(--border-radius);
}

.base-table__th:last-child {
  border-top-right-radius: var(--border-radius);
}

.base-table tr:last-child td:first-child {
  border-bottom-left-radius: var(--border-radius);
}

.base-table tr:last-child td:last-child {
  border-bottom-right-radius: var(--border-radius);
}

.base-table__td {
  padding: 11.5px 8px;
}

.base-table__td_center {
  text-align: center;
}

.base-table__section-header > td {
  text-align: center;
  padding: 15px 8px;
  color: var(--blue1);
  font-size: 16px;
  font-weight: 700;
}

.base-table__tr {
  transition: all 0.2s ease;
}
</style>
