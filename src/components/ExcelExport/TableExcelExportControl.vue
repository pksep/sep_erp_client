<template>
  <div
    ref="control"
    class="table-excel-export-control"
    :class="{
      'table-excel-export-control_side-panel': props.sidePanel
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
        size="small"
        :data-testid="`${props.dataTestid}-Button`"
        :disabled="isTriggerDisabled"
        @click="openColumnSelection"
      >
        Экспорт в EXCEL
      </YButton>
    </YTooltip>

    <Teleport
      :disabled="!sidePanelContainer"
      :to="sidePanelContainer || 'body'"
    >
      <ShiftTransition>
        <div
          v-if="isColumnSelectionOpen"
          class="table-excel-export-control__column-selection no-print"
          :class="{
            'table-excel-export-control__column-selection_side-panel':
              props.sidePanel
          }"
          :style="sidePanelStyle"
        >
          <ExportTable
            :check-columns="selectedColumns"
            :columns="columns"
            :data-testid="props.dataTestid"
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
                  size="little"
                  :aria-label="
                    exportButtonDisabledReason
                      ? `Экспортировать. ${exportButtonDisabledReason}`
                      : 'Экспортировать'
                  "
                  :data-testid="`${props.dataTestid}-ExportButton`"
                  :disabled="selectedColumns.size === 0 || isExporting"
                  @click="handleExport"
                >
                  Экспортировать
                </YButton>
              </YTooltip>
            </template>
          </ExportTable>
        </div>
      </ShiftTransition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { TableExcelExportControlProps } from './interface/table-excel-export-control';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import useExcelExport from '@/extensions/excel-export/use-excel-export';

const props = withDefaults(defineProps<TableExcelExportControlProps>(), {
  dataTestid: 'TableExcelExport',
  disabled: false,
  disabledReason: '',
  sidePanel: false,
  sidePanelTarget: '',
  sidePanelFallbackTarget: ''
});
const emit = defineEmits<{
  selectionChange: [columns: Set<string>];
}>();
const control = ref<HTMLElement | null>(null);
const sidePanelContainer = ref<HTMLElement | null>(null);
const selectedColumns = ref<Set<string>>(new Set());
const isColumnSelectionOpen = ref(false);
const sidePanelTop = ref<number | null>(null);
const sidePanelHeight = ref<number | null>(null);
let sidePanelResizeObserver: ResizeObserver | null = null;
const { exportDisabledReason, isExporting, startExcelExport } =
  useExcelExport();

const columns = computed(() =>
  Object.entries(props.columnDefinitions).map(([field, definition]) => ({
    field,
    label: definition.header
  }))
);

const triggerDisabledReason = computed(() => {
  if (props.disabled) {
    return props.disabledReason || 'Экспорт временно недоступен';
  }
  if (isColumnSelectionOpen.value) {
    return 'Сначала закончите настройку столбцов';
  }

  return exportDisabledReason.value;
});

const exportButtonDisabledReason = computed(() => {
  if (isExporting.value) return exportDisabledReason.value;
  if (selectedColumns.value.size === 0) {
    return 'Выберите хотя бы один столбец';
  }

  return '';
});

const isTriggerDisabled = computed(
  () => props.disabled || isColumnSelectionOpen.value || isExporting.value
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

/** Выравнивает панель по фильтрам либо ниже них, не меняя раскладку сводок. */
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
  let targetRect = target.getBoundingClientRect();
  const footerRect = footer.getBoundingClientRect();

  if (props.sidePanelFallbackTarget) {
    const panel = control.value.querySelector<HTMLElement>(
      '.table-excel-export-control__column-selection_side-panel'
    );
    const fallback = layoutContainer.querySelector<HTMLElement>(
      props.sidePanelFallbackTarget
    );
    // offsetWidth не зависит от анимации появления панели справа.
    const panelLeft = layoutRect.right - (panel?.offsetWidth ?? 0);
    const headers = layoutContainer.querySelectorAll<HTMLElement>(
      props.sidePanelTarget
    );
    if (
      panel &&
      fallback &&
      [...headers].some(
        header => header.getBoundingClientRect().right + 10 > panelLeft
      )
    ) {
      targetRect = fallback.getBoundingClientRect();
    }
  }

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
  // Наблюдаем также переключатель и резервную границу, не только первый фильтр.
  layoutContainer
    .querySelectorAll<HTMLElement>(
      [props.sidePanelTarget, props.sidePanelFallbackTarget]
        .filter(Boolean)
        .join(', ')
    )
    .forEach(element => sidePanelResizeObserver?.observe(element));
  sidePanelResizeObserver.observe(footer);
  window.addEventListener('resize', updateSidePanelAlignment);
};

/** Выносит выбор рядом с аккордеоном, если экран задал внешний контейнер. */
const openColumnSelection = (): void => {
  // Поиск от своей кнопки изолирует панели нескольких аккордеонов на одной странице.
  sidePanelContainer.value =
    props.sidePanel && props.sidePanelContainer
      ? control.value?.closest<HTMLElement>(props.sidePanelContainer) ?? null
      : null;
  isColumnSelectionOpen.value = true;
  void startSidePanelAlignment();
};

const handleSelectColumns = (columns: Set<string | number>): void => {
  selectedColumns.value = new Set(Array.from(columns, String));
  emit('selectionChange', new Set(selectedColumns.value));
};

const closeColumnSelection = (): void => {
  stopSidePanelAlignment();
  sidePanelTop.value = null;
  sidePanelHeight.value = null;
  selectedColumns.value = new Set();
  emit('selectionChange', new Set());
  isColumnSelectionOpen.value = false;
};

const handleExport = async (): Promise<void> => {
  if (selectedColumns.value.size === 0 || isExporting.value) return;

  const isQueued = await startExcelExport(
    props.createRequest(
      Object.keys(props.columnDefinitions).filter(key =>
        selectedColumns.value.has(key)
      )
    )
  );

  if (isQueued) closeColumnSelection();
};

onBeforeUnmount(stopSidePanelAlignment);

/** Скрытая в основной таблице колонка не должна остаться выбранной для Excel. */
watch(columns, () => {
  const available = new Set(columns.value.map(column => column.field));
  selectedColumns.value = new Set(
    [...selectedColumns.value].filter(key => available.has(key))
  );
  emit('selectionChange', new Set(selectedColumns.value));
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

/* Наведение принимает оболочка подсказки: disabled-кнопка не должна его перехватывать. */
.table-excel-export-control__button:disabled,
.export-table__table-button:disabled {
  pointer-events: none;
}

.table-excel-export-control__column-selection {
  width: 312px;
}

.table-excel-export-control__column-selection :deep(aside.export-table) {
  box-sizing: border-box;
  width: 100%;
}

.table-excel-export-control__column-selection:not(
    .table-excel-export-control__column-selection_side-panel
  ) {
  position: absolute;
  z-index: 20;
  right: 0;
  bottom: calc(100% + 10px);
}

.table-excel-export-control__column-selection_side-panel {
  position: absolute;
  z-index: 20;
  top: var(--excel-export-panel-top, 0px);
  right: 0;
  height: var(--excel-export-panel-height, 100%);
  min-height: 0;
  overflow: hidden;
}

.table-excel-export-control__column-selection_side-panel
  :deep(aside.export-table) {
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.table-excel-export-control__column-selection_side-panel
  :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}

.table-excel-export-control__column-selection_side-panel
  :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  min-height: 0 !important;
  --scroll-wrapper-min-height: 0px !important;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}

.table-excel-export-control__column-selection_side-panel :deep(.scroll-wrapper),
.table-excel-export-control__column-selection_side-panel
  :deep(.scroll-wrapper__vertical-wrapper),
.table-excel-export-control__column-selection_side-panel
  :deep(.scroll-wrapper__horizont-wrapper) {
  height: 100%;
  min-height: 0;
}

.table-excel-export-control__column-selection_side-panel
  :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}

.table-excel-export-control__column-selection_side-panel
  :deep(.export-table__table-buttons) {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  flex-shrink: 0;
}
</style>
