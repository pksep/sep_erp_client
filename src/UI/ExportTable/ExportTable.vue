<template>
  <aside
    ref="panel"
    class="export-table"
    :data-testid="`${props.dataTestid}-Aside`"
  >
    <h4 class="export-table__title" :data-testid="`${props.dataTestid}-Title`">
      <slot name="title">
        {{ $tt(`${state.setInformationOfExport}.title`) }}
      </slot>
    </h4>
    <p
      v-if="props.showDescription"
      class="export-table__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      <span>*</span>
      <slot name="description">
        {{ $tt(`${state.setInformationOfExport}.description`) }}
      </slot>
    </p>
    <div class="export-table__table-wrapper">
      <YTable
        class="export-table__table"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="export-table__table-th export-table__table-th_checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="export-table__wrapper"
                data-testid="TotalCheckbox-Wrapper"
              >
                <YCheckbox
                  data-testid="Checkbox-AllItems"
                  size="small"
                  :disabled="state.columns.length === 0"
                  :model-value="totalChecked"
                  @change="handleCheckAll"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="export-table__table-th export-table__table-th_name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('exportTable.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchString"
            :data-testid="`${props.dataTestid}-Search`"
            :placeholder="$tt('exportTable.searchPlaceholder')"
          />
        </template>
        <template #body>
          <template v-for="(col, idx) of state.columns" :key="col.field ?? idx">
            <YTableRow
              v-if="
                col.group &&
                (idx === 0 || col.group !== state.columns[idx - 1].group)
              "
              class="export-table__group"
              :data-testid="`${props.dataTestid}-Group${idx}`"
            >
              <YTableTd class="export-table__group-title" :colspan="2">
                {{ col.group }}
              </YTableTd>
            </YTableRow>
            <YTableRow
              :data-testid="`${props.dataTestid}-TbodyRow${idx}`"
              @click="handleSelect(col.field)"
            >
              <YTableTd
                class="center"
                :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(col.label)}`"
              >
                <div
                  class="export-table__wrapper"
                  data-testid="Checkbox-Wrapper"
                >
                  <YCheckbox
                    data-testid="Checkbox-Element"
                    size="small"
                    :model-value="state.checkColumns.has(col.field)"
                    @click.stop
                    @update:model-value="() => handleSelect(col.field)"
                  />
                </div>
              </YTableTd>

              <YTableTd
                :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(col.label)}`"
              >
                {{
                  props.translationPrefix
                    ? $tt(
                        `${props.translationPrefix}.${col.translationKey || col.field}`
                      )
                    : col.label
                }}
              </YTableTd>
            </YTableRow>
          </template>
        </template>
      </YTable>
    </div>
    <Teleport
      :disabled="!props.buttonsContainer"
      :to="props.buttonsContainer || 'body'"
    >
      <div
        class="export-table__table-buttons"
        :class="{
          'export-table__table-buttons_external': props.buttonsContainer
        }"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          class="export-table__table-button export-table__table-button_cancel"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Cancel`"
          :size="props.buttonsContainer ? 'medium' : 'little'"
          @click="handleCancel"
        >
          {{ $tt('exportTable.buttons.cancel') }}
        </YButton>

        <slot name="active-button">
          <YButton
            class="export-table__table-button export-table__table-button_print"
            :data-testid="`${props.dataTestid}-Buttons-Print`"
            :disabled="!isCanPrint"
            :size="props.buttonsContainer ? 'medium' : 'little'"
            @click="handlePrint"
          >
            <template #left-icon>
              <YIcon height="16" name="printer" width="16" />
            </template>

            {{ $tt('exportTable.buttons.print') }}
          </YButton>
        </slot>
      </div>
    </Teleport>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import {
  reactive,
  computed,
  watch,
  ComputedRef,
  ref,
  onMounted,
  onBeforeUnmount,
  nextTick
} from 'vue';
import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import {
  readColumnSelection,
  writeColumnSelection
} from '@/utils/table/column-selection-storage';
import {
  attachColumnHeaderSelection,
  findColumnSelectionTable,
  type ColumnHeaderSelection,
  type ColumnHeaderChoice
} from '@/utils/table/attach-column-header-selection';

import type {
  IExportTableEmits,
  IExportTableItems,
  IExportTableProps
} from './interface/interface';
import { ExportTypesEnum } from './interface/interface';

const props = withDefaults(defineProps<IExportTableProps<T, ExportData>>(), {
  dataTestid: 'ExportTable',
  showDescription: true,
  interactiveHeaders: true,
  type: ExportTypesEnum.pdf
});

const emits = defineEmits<IExportTableEmits>();
const panel = ref<HTMLElement | null>(null);
let headerSelection: ColumnHeaderSelection | null = null;

const isCanPrint = computed(() => state.checkColumns.size !== 0);

const state = reactive<{
  checkColumns: Set<number | string>;
  setInformationOfExport: ComputedRef<string>;
  columns: IExportTableItems<T>[];
  searchString: string;
}>({
  checkColumns: props.checkColumns ?? new Set(),
  setInformationOfExport: computed(() =>
    props.type === ExportTypesEnum.pdf ? 'exportTable.pdf' : 'exportTable.excel'
  ),
  columns: [],
  searchString: ''
});

// Общий флажок всегда отражает видимые строки, а не отдельное устаревшее состояние.
const totalChecked = computed(
  () =>
    state.columns.length > 0 &&
    state.columns.every(column => state.checkColumns.has(column.field))
);

watch(
  () => props.checkColumns,
  columns => {
    // Выбор может измениться как в панели, так и по клику на заголовок таблицы.
    state.checkColumns = new Set(columns ?? []);
    headerSelection?.refresh();
  },
  { deep: true, immediate: true }
);

/** Передаёт Excel-столбцы в порядке таблицы, независимо от порядка кликов. */
const unmountSelect = (): void => {
  // Set хранит историю включения: повторный выбор не должен перемещать колонку.
  const selectedColumns =
    props.type === ExportTypesEnum.excel
      ? new Set(
          props.columns
            .filter(column => state.checkColumns.has(column.field))
            .map(column => column.field)
        )
      : state.checkColumns;

  if (props.selectionKey) {
    writeColumnSelection(
      `table-column-selection:${props.selectionKey}`,
      selectedColumns,
      (props.columns ?? []).flatMap(column =>
        column.field === undefined ? [] : [column.field]
      )
    );
  }
  emits('unmount-select', selectedColumns);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    state.columns.forEach(item => state.checkColumns.add(item.field));
  } else state.checkColumns.clear();
  unmountSelect();
  headerSelection?.refresh();
};

const handleSelect = (id: string | number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  unmountSelect();
  headerSelection?.refresh();
};

/** Возвращает доступные поля и переведённые подписи для выбора через заголовки. */
const getHeaderChoices = (): ColumnHeaderChoice[] => {
  return (props.columns ?? [])
    .filter(column => column.field !== undefined)
    .map(column => ({
      field: String(column.field),
      label: props.translationPrefix
        ? $tt(
            `${props.translationPrefix}.${column.translationKey || column.field}`
          )
        : column.label
    }));
};

onMounted(async (): Promise<void> => {
  if (!props.interactiveHeaders) return;

  await nextTick();

  if (!panel.value) return;

  const table = findColumnSelectionTable(panel.value, getHeaderChoices());

  if (!table) return;

  headerSelection = attachColumnHeaderSelection({
    root: table,
    getColumns: getHeaderChoices,
    getSelected: () => new Set(Array.from(state.checkColumns, String)),
    onToggle: (field: string): void => {
      const column = props.columns?.find(item => String(item.field) === field);

      if (column?.field !== undefined) handleSelect(column.field);
    }
  });
});

onBeforeUnmount((): void => {
  headerSelection?.dispose();
});

const initColumns = (cols: unknown[]): void => {
  state.columns = JSON.parse(JSON.stringify(cols));
};

const handleSearch = (key: string): void => {
  if (key !== '') {
    state.columns = JSON.parse(
      JSON.stringify(
        props.columns.filter(col =>
          key
            .toLowerCase()
            .split(' ')
            .every(val => {
              const field = props.translationPrefix
                ? $tt(`${props.translationPrefix}.${col.field}`)
                : col.label;

              return `${col.group || ''} ${field}`.toLowerCase().includes(val);
            })
        )
      )
    );
    return;
  }
  initColumns(props.columns);
};

watch(
  () => state.searchString,
  () => {
    handleSearch(state.searchString);
  }
);

/** Закрывает панель; отмена действия не отменяет уже выбранные настройки. */
const handleCancel = (): void => {
  if (props.selectionKey) {
    // Снимаем временную подсветку страницы, не перезаписывая запомненные галочки.
    state.checkColumns = new Set();
    emits('unmount-select', new Set());
  }
  emits('unmount-cancel');
};

const handlePrint = (): void => {
  emits('unmount-print');
};

watch(
  [() => props.columns, () => props.selectionKey],
  ([newVal, key], [, previousKey]) => {
    initColumns(newVal ?? []);
    if (props.selectionKey) {
      const available = (newVal ?? []).flatMap(column =>
        column.field === undefined ? [] : [column.field]
      );
      const stored = readColumnSelection(
        `table-column-selection:${props.selectionKey}`,
        available
      );

      if (previousKey !== undefined && key !== previousKey) {
        state.checkColumns = new Set();
      }
      state.checkColumns =
        stored ??
        new Set(
          [...state.checkColumns].filter(field =>
            available.some(item => item === field)
          )
        );
      // Родитель получает восстановленный выбор до запуска печати или экспорта.
      emits('unmount-select', new Set(state.checkColumns));
    }
    headerSelection?.refresh();
  },
  { immediate: true }
);
</script>

<style scoped>
aside.export-table {
  display: grid;
  align-content: start;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--surface-overlay);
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
    --red1: var(--status-errorDark);
    color: var(--red1);
  }
}

.export-table__table-buttons {
  width: 100%;
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

/* При переносе рамку и отступы уже предоставляет штатная панель ModalRight. */
.export-table__table-buttons_external {
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
  align-items: center;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - var(--export-table-offset, 350px));
  & .export-table__table {
    max-height: calc(100vh - var(--export-table-offset, 350px));
  }
}

.export-table__table {
  --th-vertical-padding: 25px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    --td-vertical-padding: 11px;
  }
  & td {
    line-height: 100%;
  }
  & th.export-table__table-th_checkbox {
    width: 50px;
  }
  & th.export-table__table-th_name {
    width: 225px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--surface-overlay);
  }
}

button.export-table__table-button {
  gap: 10px;
}

.export-table__wrapper {
  display: flex;
  justify-content: center;
}

/* Разделители повторяют ячейку TableSpecification, не оформление заголовков столбцов. */
.export-table__table td.export-table__group-title {
  height: 40px;
  padding: 14.5px 0 !important;
  font-size: 16px;
  font-weight: bold;
  line-height: normal;
  text-align: center;
  color: var(--text-brand);
  background-color: var(--surface-overlay);
  border-top: 0.5px solid var(--border-table);
  border-bottom: none;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--surface-overlay);
  }
}
</style>
