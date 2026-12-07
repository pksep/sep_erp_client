<template>
  <div
    ref="control"
    class="table-excel-export-control"
    :class="{
      'table-excel-export-control_side-panel': props.sidePanel,
      'table-excel-export-control_medium-button': props.buttonSize === 'medium'
    }"
    :data-testid="props.dataTestid"
  >
    <YTooltip
      position="top-right"
      :hint="triggerDisabledReason"
      :is-can-show="Boolean(triggerDisabledReason)"
    >
      <YButton
        class="table-excel-export-control__button"
        :data-testid="`${props.dataTestid}-Button`"
        :disabled="isTriggerDisabled"
        :size="props.buttonSize"
        :type="props.buttonType"
        @click="openColumnSelection"
      >
        <template v-if="props.buttonIcon" #left-icon>
          <YIcon height="16" width="16" :name="props.buttonIcon" />
        </template>
        {{ props.buttonLabel }}
      </YButton>
    </YTooltip>

    <Teleport
      :disabled="!sidePanelContainer"
      :to="sidePanelContainer || 'body'"
    >
      <component
        :is="props.rightModal ? ModalRight : ShiftTransition"
        v-bind="
          props.rightModal
            ? {
                open: isColumnSelectionOpen,
                width: 'min(587px, 100vw)',
                displayCloseBtn: true,
                dataTestid: `${props.dataTestid}-Modal`
              }
            : {}
        "
        :class="{ 'table-excel-export-control__modal': props.rightModal }"
        @unmount-close="closeColumnSelection"
      >
        <template v-if="props.rightModal" #title>Выбор столбцов</template>
        <div
          v-if="isColumnSelectionOpen"
          class="table-excel-export-control__column-selection no-print"
          :class="{
            'table-excel-export-control__column-selection_side-panel':
              props.sidePanel,
            'table-excel-export-control__column-selection_modal':
              props.rightModal
          }"
          :style="sidePanelStyle"
        >
          <ExportTable
            :buttons-container="props.rightModal ? modalButtonsContainer : null"
            :check-columns="selectedColumns"
            :columns="columns"
            :data-testid="props.dataTestid"
            :interactive-headers="false"
            :show-description="false"
            :type="ExportTypesEnum.excel"
            @unmount-cancel="closeColumnSelection"
            @unmount-select="handleSelectColumns"
          >
            <template #title>Выбор столбцов</template>
            <template #active-button>
              <YTooltip
                position="top-right"
                :hint="exportButtonDisabledReason"
                :is-can-show="Boolean(exportButtonDisabledReason)"
              >
                <YButton
                  class="export-table__table-button"
                  :aria-label="
                    exportButtonDisabledReason
                      ? `${props.submitLabel}. ${exportButtonDisabledReason}`
                      : props.submitLabel
                  "
                  :data-testid="`${props.dataTestid}-ExportButton`"
                  :disabled="
                    selectedColumns.size === 0 || isSubmitting || props.disabled
                  "
                  :size="props.rightModal ? 'medium' : 'little'"
                  @click="handleExport"
                >
                  {{ props.submitLabel }}
                </YButton>
              </YTooltip>
            </template>
          </ExportTable>
        </div>
        <template v-if="props.rightModal" #bottom>
          <div ref="modalButtonsContainer"></div>
        </template>
      </component>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { formatDurationLabel } from '@/utils/time';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { TableExcelExportControlProps } from './interface/table-excel-export-control';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import ModalRight from '@/UI/ModalRight.vue';
import useExcelExport from '@/extensions/excel-export/use-excel-export';
import {
  readColumnSelection,
  writeColumnSelection
} from '@/utils/table/column-selection-storage';
import {
  attachColumnHeaderSelection,
  type ColumnHeaderSelection
} from '@/utils/table/attach-column-header-selection';

const props = withDefaults(defineProps<TableExcelExportControlProps>(), {
  dataTestid: 'TableExcelExport',
  buttonLabel: 'Экспорт в EXCEL',
  buttonType: 'primary',
  buttonSize: 'small',
  submitLabel: 'Экспортировать',
  disabled: false,
  disabledReason: '',
  sidePanel: false,
  rightModal: false,
  sidePanelTarget: ''
});
const emit = defineEmits<{
  selectionChange: [columns: Set<string>];
  selectionVisibilityChange: [isOpen: boolean];
}>();
const control = ref<HTMLElement | null>(null);
const modalButtonsContainer = ref<HTMLElement | null>(null);
const sidePanelContainer = ref<HTMLElement | null>(null);
const selectedColumns = ref<Set<string>>(new Set());
const isColumnSelectionOpen = ref(false);
const isLocalActionRunning = ref(false);
const sidePanelTop = ref<number | null>(null);
const sidePanelHeight = ref<number | null>(null);
let sidePanelResizeObserver: ResizeObserver | null = null;
let headerSelection: ColumnHeaderSelection | null = null;
const { exportDisabledReason, isExporting, startExcelExport } =
  useExcelExport();

// Локальная печать не ставит задание в очередь и не зависит от состояния Excel.
const isSubmitting = computed<boolean>(() =>
  props.submitSelection ? isLocalActionRunning.value : isExporting.value
);

const columns = computed(() =>
  Object.entries(props.columnDefinitions).map(([field, definition]) => ({
    field,
    label: formatDurationLabel(definition.header),
    group: definition.group
  }))
);

const triggerDisabledReason = computed(() => {
  if (props.disabled) {
    return props.disabledReason || 'Экспорт временно недоступен';
  }
  if (isColumnSelectionOpen.value) {
    return 'Сначала закончите настройку столбцов';
  }

  if (!props.submitSelection && !props.createRequest) {
    return 'Действие недоступно';
  }

  return props.submitSelection ? '' : exportDisabledReason.value;
});

const exportButtonDisabledReason = computed(() => {
  if (props.disabled)
    return props.disabledReason || 'Экспорт временно недоступен';
  if (isSubmitting.value)
    return props.submitSelection
      ? 'Дождитесь завершения действия'
      : exportDisabledReason.value;
  if (selectedColumns.value.size === 0) {
    return 'Выберите хотя бы один столбец';
  }

  return '';
});

const isTriggerDisabled = computed(
  () =>
    props.disabled ||
    isColumnSelectionOpen.value ||
    isSubmitting.value ||
    (!props.submitSelection && !props.createRequest)
);

const sidePanelStyle = computed(() => {
  if (
    !props.sidePanel ||
    sidePanelTop.value === null ||
    sidePanelHeight.value === null
  ) {
    return undefined;
  }

  return {
    '--excel-export-panel-top': `${sidePanelTop.value}px`,
    '--excel-export-panel-height': `${sidePanelHeight.value}px`
  };
});

const stopSidePanelAlignment = (): void => {
  sidePanelResizeObserver?.disconnect();
  sidePanelResizeObserver = null;
  window.removeEventListener('resize', updateSidePanelAlignment);
};

/** Выравнивает панель от заданной верхней границы до кнопок под таблицей. */
const updateSidePanelAlignment = (): void => {
  if (!props.sidePanel || !props.sidePanelTarget || !control.value) {
    sidePanelTop.value = null;
    sidePanelHeight.value = null;
    return;
  }

  const layoutContainer = control.value.offsetParent as HTMLElement | null;
  const target = layoutContainer?.querySelector<HTMLElement>(
    props.sidePanelTarget
  );
  const footer = control.value.parentElement;

  if (!layoutContainer || !target || !footer) {
    sidePanelTop.value = null;
    sidePanelHeight.value = null;
    return;
  }

  const layoutRect = layoutContainer.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const footerRect = footer.getBoundingClientRect();

  sidePanelTop.value = Math.max(Math.round(targetRect.top - layoutRect.top), 0);
  sidePanelHeight.value = Math.max(
    Math.round(footerRect.bottom - targetRect.top),
    0
  );
};

/** Следит за размерами таблицы, фильтров и кнопок, в том числе после смены ширины окна. */
const startSidePanelAlignment = async (): Promise<void> => {
  if (!props.sidePanel || !props.sidePanelTarget) return;

  await nextTick();
  updateSidePanelAlignment();

  const layoutContainer = control.value?.offsetParent as HTMLElement | null;
  const target = layoutContainer?.querySelector<HTMLElement>(
    props.sidePanelTarget
  );
  const footer = control.value?.parentElement;

  if (!layoutContainer || !target || !footer) return;

  sidePanelResizeObserver = new ResizeObserver(updateSidePanelAlignment);
  sidePanelResizeObserver.observe(layoutContainer);
  // При составном селекторе наблюдаем все фильтры, не только первый.
  layoutContainer
    .querySelectorAll<HTMLElement>(props.sidePanelTarget)
    .forEach(element => sidePanelResizeObserver?.observe(element));
  sidePanelResizeObserver.observe(footer);
  window.addEventListener('resize', updateSidePanelAlignment);
};

/** Подключает выбор только к таблице своего блока, не к соседним аккордеонам. */
const startHeaderSelection = async (): Promise<void> => {
  if (!props.sidePanel) return;

  await nextTick();

  if (!isColumnSelectionOpen.value) return;

  const scope = props.sidePanelContainer
    ? control.value?.closest<HTMLElement>(props.sidePanelContainer)
    : (control.value?.offsetParent as HTMLElement | null);
  const target = props.sidePanelTarget
    ? scope?.querySelector<HTMLElement>(props.sidePanelTarget)
    : scope;

  if (!target) return;

  headerSelection?.dispose();
  headerSelection = attachColumnHeaderSelection({
    root: target,
    getColumns: () => columns.value,
    getSelected: () => selectedColumns.value,
    onToggle: (field: string): void => {
      const nextSelection = new Set(selectedColumns.value);

      if (nextSelection.has(field)) nextSelection.delete(field);
      else nextSelection.add(field);

      handleSelectColumns(nextSelection);
    }
  });
};

/** Выносит выбор рядом с аккордеоном, если экран задал внешний контейнер. */
const openColumnSelection = (): void => {
  if (isTriggerDisabled.value) return;

  // Поиск от своей кнопки изолирует панели нескольких аккордеонов на одной странице.
  sidePanelContainer.value =
    props.sidePanel && props.sidePanelContainer
      ? control.value?.closest<HTMLElement>(props.sidePanelContainer) ?? null
      : null;
  isColumnSelectionOpen.value = true;
  emit('selectionVisibilityChange', true);
  restoreColumnSelection();
  void startSidePanelAlignment();
  void startHeaderSelection();
};

/** Синхронизирует чекбоксы и подсветку заголовков, не меняя настройки таблицы. */
const handleSelectColumns = (columns: Set<string | number>): void => {
  selectedColumns.value = new Set(Array.from(columns, String));
  if (props.selectionKey) {
    writeColumnSelection(
      `table-column-selection:${props.selectionKey}`,
      selectedColumns.value,
      Object.keys(props.columnDefinitions)
    );
  }
  emit('selectionChange', new Set(selectedColumns.value));
  headerSelection?.refresh();
};

/** Закрывает только этот выбор и снимает его временную подсветку. */
const closeColumnSelection = (): void => {
  stopSidePanelAlignment();
  headerSelection?.dispose();
  headerSelection = null;
  sidePanelTop.value = null;
  sidePanelHeight.value = null;
  selectedColumns.value = new Set();
  emit('selectionChange', new Set());
  isColumnSelectionOpen.value = false;
  emit('selectionVisibilityChange', false);
};

/** Подтверждает выбранные столбцы через локальную печать либо прежний серверный экспорт. */
const handleExport = async (): Promise<void> => {
  if (props.disabled || selectedColumns.value.size === 0 || isSubmitting.value)
    return;

  // Порядок столбцов совпадает с исходной таблицей, а не с порядком кликов.
  const selected = Object.keys(props.columnDefinitions).filter(key =>
    selectedColumns.value.has(key)
  );

  if (props.submitSelection) {
    isLocalActionRunning.value = true;

    try {
      if (await props.submitSelection(selected)) closeColumnSelection();
    } finally {
      isLocalActionRunning.value = false;
    }

    return;
  }

  if (!props.createRequest) return;

  const isQueued = await startExcelExport(props.createRequest(selected));

  if (isQueued) closeColumnSelection();
};

onBeforeUnmount((): void => {
  stopSidePanelAlignment();
  headerSelection?.dispose();
});

/** Восстанавливает выбор при открытии и после загрузки доступных столбцов. */
function restoreColumnSelection(): void {
  const available = new Set(columns.value.map(column => column.field));
  const stored = props.selectionKey
    ? readColumnSelection(`table-column-selection:${props.selectionKey}`, [
        ...available
      ])
    : null;

  selectedColumns.value =
    stored ??
    new Set([...selectedColumns.value].filter(key => available.has(key)));
  emit('selectionChange', new Set(selectedColumns.value));
  headerSelection?.refresh();
}

/** Смена вида таблицы не переносит в него настройки предыдущего вида. */
watch(
  () => props.selectionKey,
  (): void => {
    selectedColumns.value = new Set();
    if (isColumnSelectionOpen.value) restoreColumnSelection();
  }
);

/** Загрузка и скрытие столбцов не перезаписывают сохранённое предпочтение. */
watch(columns, (): void => {
  if (isColumnSelectionOpen.value) restoreColumnSelection();
});

defineExpose({ closeColumnSelection });
</script>

<style scoped>
.table-excel-export-control {
  position: relative;
}

.table-excel-export-control_side-panel {
  position: static;
}

/* В панели flex/grid обёртка подсказки не оставляет кнопку короче соседей. */
.table-excel-export-control_medium-button,
.table-excel-export-control_medium-button > :deep(.tooltip-yui-kit) {
  display: flex;
  align-items: stretch;
}
.table-excel-export-control_medium-button .table-excel-export-control__button {
  height: auto;
}

/* Наведение принимает оболочка подсказки: disabled-кнопка не должна его перехватывать. */
.table-excel-export-control__button:disabled,
.export-table__table-button:disabled {
  pointer-events: none;
}

.table-excel-export-control__column-selection {
  width: 312px;
}

/* Вертикальное положение панели меняется сразу, остальные свойства сохраняют переход. */
.table-excel-export-control__column-selection:is(
    .shift-right-enter-active,
    .shift-right-leave-active
  ) {
  transition:
    all 0.2s ease,
    top 0s,
    bottom 0s,
    height 0s;
}

.table-excel-export-control__column-selection :deep(aside.export-table) {
  box-sizing: border-box;
  width: 100%;
}

.table-excel-export-control__column-selection:not(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  ) {
  position: absolute;
  /* Ниже фиксированного хэдэра (10), выше содержимого таблицы. */
  z-index: 9;
  right: 0;
  bottom: calc(100% + 10px);
}

.table-excel-export-control__column-selection_side-panel {
  position: absolute;
  z-index: 9;
  top: var(--excel-export-panel-top, 0px);
  right: 0;
  height: var(--excel-export-panel-height, 100%);
  min-height: 0;
  overflow: hidden;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(aside.export-table) {
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  min-height: 0 !important;
  --scroll-wrapper-min-height: 0px !important;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(
    :is(
        .scroll-wrapper,
        .scroll-wrapper__vertical-wrapper,
        .scroll-wrapper__horizont-wrapper
      )
  ) {
  height: 100%;
  min-height: 0;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}

.table-excel-export-control__column-selection:is(
    .table-excel-export-control__column-selection_side-panel,
    .table-excel-export-control__column-selection_modal
  )
  :deep(.export-table__table-buttons) {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  flex-shrink: 0;
}

/* Штатное правое окно; таблица под ним не участвует в расчёте его размеров. */
.table-excel-export-control__modal :deep(.modal-right__content) {
  height: 100dvh;
  box-sizing: border-box;
  overflow: hidden;
}

/* Отступ снизу задаёт родитель окна; соседняя панель не добавляет второй сдвиг. */
.table-excel-export-control__modal :deep(.modal-right__bottom) {
  bottom: 0;
  flex-shrink: 0;
}

.table-excel-export-control__modal :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
  /* Расстояние до панели кнопок задаёт gap родителя, без второго отступа списка. */
  padding-bottom: 0;
}

.table-excel-export-control__column-selection_modal {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.table-excel-export-control__column-selection.table-excel-export-control__column-selection_modal
  :deep(aside.export-table) {
  grid-template-rows: minmax(0, 1fr);
  padding: 0;
}

/* Заголовок и крестик уже находятся в шапке ModalRight. */
.table-excel-export-control__column-selection_modal
  :deep(.export-table__title) {
  display: none;
}

.table-excel-export-control__column-selection_modal
  :deep(.export-table__table-th_name) {
  width: auto;
  white-space: normal;
}
</style>
