<template>
  <BasePage
    id="result-work"
    class="result-work"
    data-testid="ResultWork"
    data-tour-id="ResultWork-Main"
    @unmount-support="startTour"
  >
    <template #title> Результаты работы </template>
    <template #default>
      <div class="result-work__content">
        <div
          class="result-work__responsible-block"
          data-testid="ResultWork-ResponsibleBlock"
          data-tour-id="ResultWork-ResponsibleBlock"
        >
          <YCalendar
            data-testid="ResultWork-ResponsibleBlock-Calendar"
            data-tour-id="ResultWork-Calendar"
            is-range
            :range
            @change="handleRange"
          />

          <YBaseFilter
            v-model="stateTable.choosenUsers"
            v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
            class="result-work__select"
            data-testid="ResultWork-ResponsibleBlock-SelectEmployee"
            data-tour-id="ResultWork-SelectEmployee"
            default-option="Все"
            title="Сотрудники:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :options="stateTable.userInitials"
            @change="clearUserFilter"
            @click="selectUser"
          />

          <YBaseFilter
            v-model="stateTable.selectTypeOperation"
            class="result-work__responsible-select-list"
            data-testid="ResultWork-ResponsibleBlock-SelectOperation"
            data-tour-id="ResultWork-SelectOperation"
            default-option="Все"
            title="Тип операции:"
            is-posible-to-clear
            is-search
            :options="stateTable.allTypeOperations"
            @change="unmountOperation"
          />

          <YButton
            data-testid="ResultWork-ResponsibleBlock-Clear"
            data-tour-id="ResultWork-Clear"
            size="small"
            type="primary"
            :disabled="isClearDisabled"
            @click="clearResponsibleUser"
          >
            Сбросить
          </YButton>
        </div>

        <div
          class="result-work__table-wrapper"
          data-tour-id="ResultWork-Table"
          :aria-busy="stateTable.loader || Boolean(stateTable.loadingDirection)"
        >
          <TableResultWorkers
            :is-error-fetch="stateTable.isErrorFetch"
            :is-loading="stateTable.loader"
            :is-paginating="stateTable.loadingDirection === 'down'"
            :items="stateTable.items"
            :row-offset="stateTable.rowOffset"
            :search-value="stateTable.searchString"
            :selected-columns="selectedExcelColumns"
            :total-time="stateTable.resultTime"
            @unmount-refresh="retryMarks"
            @unmount-scroll="callPagination"
            @unmount-search="handleSearch"
          />
        </div>

        <div class="result-work__actions">
          <HtmlTablePrintControl
            button-size="small"
            class="result-work__print-button no-print"
            data-testid="ResultWork-Button-Print"
            data-tour-id="ResultWork-Print"
            print-target="#result-work"
            selection-key="views/ResultWork/ResultWork:print"
            side-panel-target=".result-work__table-wrapper"
            :column-definitions="ResultWorkExcelExportColumnDefinitions"
            :disabled="stateTable.loader || isPreparingPrint"
            :print-action="printPage"
          />

          <TableExcelExportControl
            data-testid="ResultWork-ExcelExport"
            data-tour-id="ResultWork-ExcelExport"
            disabled-reason="Дождитесь загрузки таблицы"
            selection-key="views/ResultWork/ResultWork:excel"
            side-panel-target=".result-work__table-wrapper"
            side-panel
            :column-definitions="ResultWorkExcelExportColumnDefinitions"
            :create-request="createResultWorkExcelExportRequest"
            :disabled="stateTable.loader"
            @selection-change="handleExcelColumnSelection"
          />
        </div>

        <Teleport v-if="printItems" to="body">
          <div ref="printTable" hidden>
            <TableResultWorkers
              for-print
              :items="printItems"
              :search-value="stateTable.searchString"
              :total-time="stateTable.resultTime"
            />
          </div>
        </Teleport>

        <ModalUsersList
          :data-testid="`ResultWork-ModalUsersList`"
          :open-modal="state.openModal"
          :users-list="stateTable.responsibleUserIds"
          @close="state.openModal = false"
          @unmount="unmountUser"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch
} from 'vue';

import TableResultWorkers from '@/components/ResultWork/ResultWorkTable.vue';
import { useOperationStore } from '@/stores/operation';
import { areDatesEqual } from '@/utils';

import BasePage from '@/components/BasePage/BasePage.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import useResultWorkTable from '@/components/ResultWork/extensions/use-result-work-table';
import { printTableSafely } from '@/utils/print/print-html-safely';
import { useOnboardingStore } from '@/stores/onboarding';
import { usePermissionsStore } from '@/stores/permissions';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { resultWorkTour } from '@/views/ResultWork/result-work.tour';
import {
  CreateResultWorkExcelExportDtoZodType,
  ExcelExportReportType,
  ResultWorkExcelExportColumn,
  ResultWorkExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import type { ModelMarks } from '@pksep/zod-shared';

const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);

const operationStore = useOperationStore();
const permissionsStore = usePermissionsStore();
const selectedExcelColumns = ref<Set<string>>(new Set());
const printItems = shallowRef<ModelMarks[] | null>(null);
const printTable = ref<HTMLElement | null>(null);
const isPreparingPrint = ref(false);

const props = defineProps<{
  q?: string;
  userId?: string;
  startDate?: string | null;
  endDate?: string | null;
  responsibleUserIds: string[];
  typeOperation: string;
}>();

const {
  reloadMarks,
  retryMarks,
  state: stateTable,
  callPagination,
  handleRange,
  handleSearch,
  range,
  reset,
  initUsersFilter,
  unmountUser,
  clearUserFilter,
  unmountOperation,
  initOperation,
  getExcelExportFilters,
  getPrintItems
} = useResultWorkTable({
  filters: {
    q: props.q,
    responsibleUserIds: props.responsibleUserIds
      ? Array.isArray(props.responsibleUserIds)
        ? props.responsibleUserIds.map(Number)
        : [Number(props.responsibleUserIds)]
      : [],
    selectTypeOperation: props.typeOperation
      ? Number(props.typeOperation)
      : undefined,
    rangeStart: props.startDate
      ? new Date(props.startDate)
      : props.startDate === null
        ? null
        : undefined,
    rangeEnd: props.endDate
      ? new Date(props.endDate)
      : props.endDate === null
        ? null
        : undefined
  }
});

const state = reactive({
  entity: {
    typeOperation: null,
    updateData: false
  },
  selectTypeOperation: null,
  noOpenModal: false,
  countUsers: 0,
  isClearDisabled: true,
  isClearFilter: false,
  openModal: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  allTypeOperations: [],
  keyModalUser: 0,
  totalTime: 0
});

const isClearDisabled = computed(() => {
  return (
    state.selectTypeOperation === null &&
    areDatesEqual(new Date(), range.value.start) &&
    areDatesEqual(new Date(), range.value.end) &&
    stateTable.userInitials.length === 0
  );
});

watch(
  () => props.typeOperation,
  () => {
    state.selectTypeOperation = props.typeOperation
      ? Number(props.typeOperation)
      : null;
  }
);

watch(
  () => [state.selectTypeOperation, range.value],
  () => {
    if (
      state.selectTypeOperation === 'Все' &&
      areDatesEqual(new Date(), range.value.start) &&
      areDatesEqual(new Date(), range.value.end) &&
      stateTable.userInitials.length === 0
    ) {
      state.isClearDisabled = true;
      state.isClearFilter = false;
    } else {
      state.isClearDisabled = false;
    }
  }
);

/** Формирует запрос на экспорт выбранных столбцов с активными фильтрами. */
const createResultWorkExcelExportRequest = (
  columns: string[]
): CreateResultWorkExcelExportDtoZodType => {
  return {
    reportType: ExcelExportReportType.resultWorkList,
    columns: columns as ResultWorkExcelExportColumn[],
    filters: getExcelExportFilters()
  };
};

const handleExcelColumnSelection = (columns: Set<string>): void => {
  selectedExcelColumns.value = columns;
};

/** Печатает весь просмотренный диапазон, в том числе страницы вне текущего окна. */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  isPreparingPrint.value = true;

  try {
    const rows = await getPrintItems();
    if (rows === null) return;

    let printable: HTMLElement | string = 'result-work';
    if (rows) {
      // Подготавливаем отдельное тело таблицы, не меняя прокрутку и окно на экране.
      printItems.value = rows;
      await nextTick();

      const source = document.getElementById('result-work');
      const completeBody = printTable.value?.querySelector(
        '.result-work-table tbody'
      );
      const copy = source?.cloneNode(true);
      const visibleBody =
        copy instanceof HTMLElement &&
        copy.querySelector('.result-work-table tbody');
      if (!visibleBody || !completeBody || !(copy instanceof HTMLElement))
        throw new Error('Не найдена таблица результатов работ для печати.');

      visibleBody.replaceWith(completeBody.cloneNode(true));
      printable = copy;
      printItems.value = null;
    }

    await printTableSafely({
      columnSelection,
      printable,
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Результаты работы',
      font_size: '10pt',
      style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.7;
        }
        .no-print {
          display: none !important;
        }
      }
    `
    });
  } finally {
    printItems.value = null;
    isPreparingPrint.value = false;
  }
};

/** Открывает выбор сотрудников только при наличии права на их просмотр. */
const selectUser = (): void => {
  // Программная проверка дополняет блокировку и tooltip глобальной директивы.
  if (!permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)) return;

  state.openModal = true;
};

/** Возвращает фильтры страницы к значениям по умолчанию. */
const clearResponsibleUser = (): void => {
  reset();
  state.selectTypeOperation = null;
  state.entity.typeOperation = null;
};

const onboardingStore = useOnboardingStore();

const startTour = () => {
  onboardingStore.runTour('result-work');
};

const init = async (): Promise<void> => {
  onboardingStore.registerTour('result-work', resultWorkTour);
  await Promise.allSettled([initOperation(), initUsersFilter(), reloadMarks()]);
};

onMounted(async () => {
  init();
});
</script>

<style scoped>
.result-work__content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

:global(
    .result-work__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}

:global(
    .result-work__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.result-work__table-wrapper, .result-work__actions)
  ) {
  margin-right: 322px;
}

.result-work__responsible-block {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 10px;
}

button.button-yui-kit.outline-yui-kit.result-work__responsible-select-employee {
  border-radius: 10px;
  padding: 10px 13px;
  border-color: var(--border-table);
  color: var(--text-secondary);
  background: var(--surface-overlay);
  font-size: 14px;
  &:hover {
    border-color: var(--border-hover);
  }
  &:focus-visible,
  &:focus {
    border-color: var(--border-table);
  }
  &.active {
    cursor: pointer;
    color: var(--text-brand);
    border-color: var(--border-hover);
  }
}

.result-work .result-work__select {
  --filter-padding: 11px 10px;
  width: auto;
  & :deep(.filter__header) {
    max-width: inherit;
  }
}

.result-work__table-wrapper {
  padding: 15px 6px 15px 15px;
  background-color: var(--table-surface);
  border-radius: 10px;
  transition: all 0.2s ease;
}

.result-work__table-wrapper:not(:has(.scroll-wrapper__track_vertical)) {
  padding: 15px;
}

.result-work .result-work__select :deep(.filter__options) {
  display: none;
}

.result-work__responsible-select-list {
  & :deep(.filter__header) {
    padding-block: 11px;
    width: inherit;
    max-width: calc(161px + 20ch);
  }

  & :deep(.filter__options) {
    max-height: 425px;
  }
}

:deep(button.date-picker-yui-kit__header-btn) {
  & button.ghost-yui-kit {
    padding: 0;
    margin: 0;
    min-height: 24px;
  }
}

.result-work__actions {
  align-self: flex-end;
  display: flex;
  gap: 10px;
}
</style>
