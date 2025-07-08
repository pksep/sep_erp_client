<template>
  <aside class="export-table" :data-testid="`${props.dataTestid}-Aside`">
    <h4 class="export-table__title" :data-testid="`${props.dataTestid}-Title`">
      <slot name="title"> {{ $tt(`${props.translationPrefix}.title`) }} </slot>
    </h4>
    <p
      class="export-table__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      <span>*</span>
      <slot name="description">
        {{ $tt(`${props.translationPrefix}.description`) }}
      </slot>
    </p>
    <div class="export-table__table-wrapper">
      <YTable
        :data-testid="`${props.dataTestid}-Table`"
        class="export-table__table"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="export-table__table-th__checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <YCheckbox
                @change="handleCheckAll"
                :model-value="state.checkColumns.size === props.columns.length"
                size="small"
                data-testid="Checkbox-AllItems"
              />
            </YTableTh>
            <YTableTh
              class="export-table__table-th__name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('exportTable.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            :placeholder="$tt('exportTable.searchPlaceholder')"
            :data-testid="`${props.dataTestid}-Search`"
            @enter="handleSearch"
          />
        </template>
        <template #body>
          <YTableRow
            v-for="(col, idx) of props.columns"
            :key="idx"
            :data-testid="`${props.dataTestid}-TbodyRow${idx}`"
            @click="handleSelect(col.value)"
          >
            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(col.label)}`"
            >
              <YCheckbox
                :model-value="state.checkColumns.has(col.value)"
                @update:model-value="() => handleSelect(col.value)"
                @click.stop
                size="small"
                data-testid="Checkbox-Element"
              />
            </YTableTd>
            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(col.label)}`"
            >
              {{ $tt(`${props.translationPrefix}.${col.label}`) }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
    <div
      class="export-table__table-buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="export-table__table-buttons__cancel"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
        type="primary"
        size="medium"
        @click="handleCancel"
      >
        {{ $tt('exportTable.buttons.cancel') }}
      </YButton>
      <YButton
        class="export-table__table-buttons__print"
        :data-testid="`${props.dataTestid}-Buttons-Print`"
        type="outline"
        size="medium"
        @click="handlePrint"
      >
        <template #left-icon>
          <YIcon name="printer" width="16" height="16" />
        </template>
        {{ $tt('exportTable.buttons.print') }}
      </YButton>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number">
import { reactive, ref } from 'vue';
import { toPascalCase } from '@/utils';

import type {
  IExportTableEmits,
  IExportTableProps,
  IExportTableItems
} from './interface/interface';
import { ExportTypesEnum } from '@/components/Print/interfaces/interfaces';
import printJS from 'print-js';

const props = withDefaults(defineProps<IExportTableProps<T>>(), {
  dataTestid: 'ExportTable',
  type: ExportTypesEnum.pdf
});

const emits = defineEmits<IExportTableEmits>();

const state = reactive<{ checkColumns: Set<number | string> }>({
  checkColumns: new Set()
});
/**
 * Используем ref из-за конфликта generic с reactive
 */
const columns = ref<IExportTableItems<T>[]>([]);

const unmountSelect = (): void => {
  emits('select', state.checkColumns);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    columns.value.forEach(item => state.checkColumns.add(item.label));
  } else state.checkColumns.clear();
  unmountSelect();
};

const handleSelect = (id: string | number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  unmountSelect();
};

const handleSearch = (): void => {};

const handleCancel = (): void => {
  emits('cancel');
};

const handlePrint = (): void => {
  /*
  if (selectColumns.value.some(column => column.value === 'number'))
    items = items.map((item, idx) => ({
      ...item,
      number: idx + 1
    }));
    */
  printJS({
    printable: columns.value,
    properties: columns.value.map(column => ({
      field: column.label,
      displayName: `${props.translationPrefix}.${column.label}`
    })),
    type: 'json',
    documentTitle: `${props.translationPrefix}.export.title`,
    onPrintDialogClose: handleCancel()
  });
  emits('print');
};
</script>

<style scoped>
aside.export-table {
  display: grid;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--white);
  gap: 10px;
  border-radius: 10px;
}

h4.export-table__title,
p.export-table__description {
  margin: 0;
}

h4.export-table__title {
  font-size: 20px;
}

p.export-table__description {
  font-size: 14px;
  & span {
    --red1: #f42c2b;
    color: var(--red1);
  }
}

.export-table__table-buttons {
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - 310px);
  & .export-table__table {
    max-height: calc(100vh - 330px);
  }
}

.export-table__table {
  --th-vertical-padding: 24px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    line-height: 100%;
  }
  & th.export-table__table-th__checkbox {
    width: 50px;
  }
  & th.export-table__table-th__name {
    width: 232px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--white);
  }
}
</style>
