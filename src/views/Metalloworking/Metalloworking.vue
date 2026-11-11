<template>
  <BasePage
    class="metalloworking"
    data-testid="Metalloworking"
    data-tour-id="Metalloworking-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Металлообработка </template>

    <template #default>
      <div class="metalloworking__content" data-testid="Metalloworking-Content">
        <div
          class="metalloworking__row"
          data-testid="Metalloworking-Content-RowDetal"
        >
          <YButton
            v-permission-disabled="
              PRODUCTION_OPERATION_METALWORKING_PERMISSIONS.view
            "
            class="metalloworking__button"
            data-testid="Metalloworking-Content-RowDetal-ButtonDetalByOperation"
            data-tour-id="Metalloworking-DetalByOperation"
            size="small"
            type="outline"
            @click="handleClickDetalByOperation"
          >
            Детали по операциям
          </YButton>
        </div>

        <div
          class="metalloworking__with-filters"
          data-testid="Metalloworking-Content-WithFilters"
        >
          <div class="order-filter-controls">
            <OrderFilter
              class="metalloworking__order"
              data-testid="Metalloworking-Content-WithFilters-OrderFilter"
              data-tour-id="Metalloworking-OrderFilter"
              :selected-ids="
                stateMetalloworkinTable.typeEntity === OrderTypeEnum.buyer
                  ? stateMetalloworkinTable.shipmentsIds || []
                  : stateMetalloworkinTable.stockIds
              "
              :subtype-entity="[IzdType.detal]"
              :type-entity="stateMetalloworkinTable.typeEntity"
              @unmount-select="unmountSelectOrderFilter"
              @unmount-type="unmountChangeTypeOrderFilter"
            />

            <div
              class="metalloworking__filters"
              data-testid="Metalloworking-Content-WithFilters-Filters"
            >
              <!-- Восстанавливаем выбранные объекты из сохранённых в URL id. -->
              <ParentFilter
                class="metalloworking__objects"
                data-testid="Metalloworking-Content-WithFilters-Filters-ParentFilter"
                data-tour-id="Metalloworking-ParentFilter"
                multiple
                :initial-ids="initialParentIds"
                @unmount-select="unmountChangePrantData"
              />

              <YBaseFilter
                v-model="stateMetalloworkinTable.usersId"
                class="metalloworking__executor"
                data-testid="Metalloworking-Content-WithFilters-Filters-ExecutorFilter"
                data-tour-id="Metalloworking-ExecutorFilter"
                default-option="Все"
                title="Исполнитель:"
                is-posible-to-clear
                is-search
                is-show-mini-options
                :is-opened="state.isShowExecuter"
                :options="stateMetalloworkinTable.usersOptions"
                @click="unmountClickExecuterFilter"
              />

              <SettingsChip
                v-model="state.isOpenSettings"
                data-testid="Metalloworking-Content-WithFilters-Filters-Settings"
                data-tour-id="Metalloworking-Settings"
              />
            </div>
          </div>

          <div class="metalloworking__table-layout">
            <div
              class="metalloworking__table-wrapper"
              data-testid="Metalloworking-Content-WithFilters-Table"
            >
              <MetalloworkingTable
                class="metalloworking__table"
                data-testid="Metalloworking-Content-WithFilters-Table-Table"
                :is-error-fetch="stateMetalloworkinTable.isErrorFetch"
                :is-loading="stateMetalloworkinTable.isLoading"
                :is-paginating="stateMetalloworkinTable.isPaginating"
                :items="stateMetalloworkinTable.items"
                :selected-columns="stateMetalloworkinTable.selectColumns"
                :sort-arr="visibleColumns"
                @unmount-refresh="unmountRefresh"
                @unmount-scroll="unmountScroll"
                @unmount-search="unmountSearch"
                @unmount-select="unmountSelectMetalloworking"
                @unmount-sort="unmountChangeSortTh"
                @unmount-update="unmountUpdateByDetalId"
              />
            </div>

            <ShiftTransition>
              <ExportTable
                v-if="isOpenSelectTablePrint"
                class="metalloworking__select-print"
                data-testid="Metalloworking-Content-WithFilters-Table-SelectTablePrint"
                selection-key="views/Metalloworking/Metalloworking:print"
                :columns="printedOptionsColumn"
                @unmount-cancel="unmountCloseSelectTablePrint"
                @unmount-print="handlePrint"
                @unmount-select="unmountSelectColumn"
              />

              <ExportTable
                v-if="isOpenSelectTableExcel"
                class="metalloworking__select-print"
                data-testid="Metalloworking-Content-WithFilters-Table-SelectTableExcel"
                selection-key="views/Metalloworking/Metalloworking:excel"
                :check-columns="stateMetalloworkinTable.selectColumns"
                :columns="printedOptionsColumn"
                :type="ExportTypesEnum.excel"
                @unmount-cancel="unmountCloseSelectTableExcel"
                @unmount-select="unmountSelectColumn"
              >
                <template #title> Выбор столбцов </template>
                <template #description>
                  Укажите, какие столбцы попадут в Excel
                </template>
                <template #active-button>
                  <YTooltip
                    position="top-center"
                    :hint="exportDisabledReason"
                    :is-can-show="Boolean(exportDisabledReason)"
                  >
                    <YButton
                      size="little"
                      :aria-label="
                        exportDisabledReason
                          ? `Экспортировать. ${exportDisabledReason}`
                          : 'Экспортировать'
                      "
                      :disabled="
                        stateMetalloworkinTable.selectColumns.size === 0 ||
                        isExporting
                      "
                      @click="handleExcelExport"
                    >
                      Экспортировать
                    </YButton>
                  </YTooltip>
                </template>
              </ExportTable>

              <TableSettings
                v-if="isOpenSelectTableVisible"
                class="metalloworking__select-print"
                :check-columns="stateMetalloworkinTable.selectColumns"
                :columns="stateMetalloworkinTable.optionsSelectColumn"
                :disabled-action="isSending"
                @unmount-cancel="unmountCloseSelectTableVisiblePage"
                @unmount-save="unmountSaveConfig"
                @unmount-select="unmountSelectColumn"
              >
                <template #description>
                  Укажите какие столбцы будут отображаться в таблице
                </template>
              </TableSettings>
            </ShiftTransition>

            <div
              class="metalloworking__buttons"
              data-testid="Metalloworking-Content-WithFilters-Buttons"
            >
              <YTooltip
                class="metalloworking__tooltip"
                data-testid="Metalloworking-Content-WithFilters-Buttons-Tooltip"
                hint="Сначала закончите настройку столбцов"
                position="top-center"
                :is-can-show="isOpenSelectTablePrint || isOpenSelectTableExcel"
              >
                <YButton
                  class="metalloworking__button"
                  data-testid="Metalloworking-Content-WithFilters-Buttons-ColumnButton"
                  data-tour-id="Metalloworking-ColumnButton"
                  size="small"
                  :disabled="isOpenSelectTablePrint || isOpenSelectTableExcel"
                  @click="handleOpenSelectTablePrint"
                >
                  <template #left-icon>
                    <YIcon
                      class="metalloworking__icon"
                      data-testid="Metalloworking-Content-WithFilters-Buttons-ColumnButton-Icon"
                      height="16"
                      name="printer"
                      width="16"
                    />
                  </template>

                  <template #default> Столбцы для печати </template>
                </YButton>
              </YTooltip>

              <YButton
                class="metalloworking__button"
                data-testid="Metalloworking-Content-WithFilters-Buttons-PrintButton"
                data-tour-id="Metalloworking-ExcelExportButton"
                size="small"
                :disabled="
                  isOpenSelectTablePrint ||
                  isOpenSelectTableExcel ||
                  isExporting
                "
                @click="handleOpenSelectTableExcel"
              >
                Экспорт в EXCEL
              </YButton>

              <YButton
                v-permission-disabled="
                  PRODUCTION_METALWORKING_PERMISSIONS.archive
                "
                class="metalloworking__button"
                data-testid="Metalloworking-Content-WithFilters-Buttons-ArchiveButton"
                data-tour-id="Metalloworking-ArchiveButton"
                size="small"
                :disabled="state.selectedMetalloworkingIds.length === 0"
                @click="handleClickArchive"
              >
                <template #left-icon>
                  <YIcon
                    class="metalloworking__icon"
                    data-testid="Metalloworking-Content-WithFilters-Buttons-ArchiveButton-Icon"
                    height="16"
                    name="archive"
                    width="16"
                  />
                </template>

                <template #default> Архив </template>
              </YButton>
            </div>
          </div>
        </div>
      </div>

      <ModalUsersList
        get-one
        :data-testid="`Metalloworking-PrintControls-ModalUsersList`"
        :open="state.isShowExecuter"
        :open-modal="state.isShowExecuter"
        :users-list="responsibleUserId"
        @close="state.isShowExecuter = false"
        @unmount="unmountSelectExecuters"
      />

      <ModalWorkingsOperations
        :data-testid="`Metalloworking-PrintControls-ModalWorkingsOperations`"
        :is-type="ProductionOperationType.metalworking"
        :open="state.isShowDetalByOperation"
        @unmount-close="state.isShowDetalByOperation = false"
      />

      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="handleArchive(state.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>

        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>

      <Loader
        v-if="state.loader"
        data-testid="Metalloworking-PrintControls-Loader"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {
  IzdType,
  ModelUser,
  OrderTypeEnum,
  ProductionOperationType,
  tablesEnumConfig
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  onMounted,
  reactive,
  watch
} from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useMetalloworkinTable from '@/components/Metalloworking/extensions/use-metalloworking-table';
import type { IMetalloworkingRouteProps } from '@/components/Metalloworking/interfaces/interfaces';
import { TCroppedUser } from '@/stores/interfaces/users';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import MetalloworkingTable from '@/components/Metalloworking/MetalloworkingTable.vue';
import ExportTable from '@/UI/ExportTable/ExportTable.vue';
import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';
import { showMessage } from '@/utils';
import { useTour } from '@/extensions/use-tour';
import {
  metalloworkingBaseTour,
  metalloworkingColumnTourByField,
  metalloworkingFooterTour,
  metalloworkingTableFixedTour,
  metalloworkingTableSearchTour
} from './metalloworking.tour';
import SettingsChip from '@/UI/Chips/SettingsChip/SettingsChip.vue';
import TableSettings from '@/UI/Table/TableSettings.vue';
import type { TourStep } from '@/stores/onboarding';
import {
  PRODUCTION_METALWORKING_PERMISSIONS,
  PRODUCTION_OPERATION_METALWORKING_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const ModalUsersList = defineAsyncComponent(
  () => import('@/components/Users/ModalListUser.vue')
);
const ModalWorkingsOperations = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorkingsOperations.vue')
);

const ModalConfirm = defineAsyncComponent(
  () => import('@/UI/ModalConfirm.vue')
);

const props = defineProps<IMetalloworkingRouteProps>();

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  handleOpenSelectTableExcel,
  isOpenSelectTableExcel,
  unmountCloseSelectTableExcel,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  unmountChangePrantData,
  unmountArchive,
  callPagination: unmountScroll,
  clearPagination,
  fetchOrderPagination,
  handleExcelExport,
  handlePrint,
  initialParentIds,
  unmountCloseSelectTableVisible,
  isOpenSelectTableVisible,
  unmountOpenSelectTableVisible,
  handleSaveConfig,
  printedOptionsColumn,
  visibleColumns,
  isSending,
  exportDisabledReason,
  isExporting,
  unmountChangeSortTh,
  fetchInitialUserOption
} = useMetalloworkinTable({
  decorators: {
    archive: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  },
  filters: {
    q: props.q,
    parentIds: props.parentIds,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    orderType: props.orderType,
    userId: props.userId
  }
});

/**
 * Создает шаги тура для колонок таблицы в текущем пользовательском порядке.
 */
const createMetalloworkingColumnTour = (): TourStep[] => {
  // visibleColumns уже содержит только видимые колонки в сохраненном порядке.
  return visibleColumns.value.flatMap((column: tablesEnumConfig) => {
    // Шаг берется из словаря описаний по ключу колонки.
    const columnTourStep = metalloworkingColumnTourByField[column];

    // Новые или неподдержанные колонки пропускаются, чтобы тур не ломался.
    return columnTourStep ? [columnTourStep] : [];
  });
};

const metalloworkingTour = computed<TourStep[]>(() => [
  ...metalloworkingBaseTour,
  ...metalloworkingTableSearchTour,
  ...metalloworkingTableFixedTour,
  ...createMetalloworkingColumnTour(),
  ...metalloworkingFooterTour
]);

const { startThisTour } = useTour('metalloworking-tour', metalloworkingTour);

const responsibleUserId = computed(() =>
  stateMetalloworkinTable.usersId.map(id => Number(id))
);

const state = reactive<{
  isShowExecuter: boolean;
  isShowDetalByOperation: boolean;
  isShowConfirm: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
  loader: boolean;
  keyModal: number;
  isOpenSettings: boolean;
}>({
  isShowExecuter: false,
  isShowDetalByOperation: false,
  isShowConfirm: false,
  selectExecuter: null,
  selectedMetalloworkingIds: [],
  loader: false,
  keyModal: 0,
  isOpenSettings: false
});
const unmountCloseModal = (): void => {
  state.isShowExecuter = false;
  state.isShowDetalByOperation = false;
  state.isShowConfirm = false;
};

const unmountSelectMetalloworking = (ids: number[]): void => {
  state.selectedMetalloworkingIds = ids;
};

/**
 * Повторно загружает текущую страницу металлообработки после ошибки запроса.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateMetalloworkinTable.isLoading = true;

  // Composable повторяет запрос с сохраненными фильтрами, сортировкой и страницей.
  await fetchOrderPagination();
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateMetalloworkinTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateMetalloworkinTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateMetalloworkinTable.stockIds = ids;
      break;
  }
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateMetalloworkinTable.typeEntity = type;
};
const unmountClickExecuterFilter = (): void => {
  state.isShowExecuter = true;
};

const unmountSelectExecuters = (value: TCroppedUser): void => {
  stateMetalloworkinTable.usersOptions = [
    {
      hint: value.initial,
      key: String(value.id),
      value: value.login
    }
  ];

  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(
    user => user.key
  );
};

const handleClickDetalByOperation = (): void => {
  state.isShowDetalByOperation = true;
};

const handleArchive = async (ids: number[]): Promise<void> => {
  try {
    await unmountArchive(ids);
    state.selectedMetalloworkingIds = [];
  } catch (error) {
    showMessage('', 'Не удалось переместить в архив', 'e');
  }
};

const handleClickArchive = (): void => {
  state.isShowConfirm = true;
};

const unmountSaveConfig = async (
  results: Parameters<typeof handleSaveConfig>[0]
): Promise<void> => {
  await handleSaveConfig(results);

  unmountCloseSelectTableVisiblePage();
};

const unmountCloseSelectTableVisiblePage = (): void => {
  state.isOpenSettings = false;
  unmountCloseSelectTableVisible();
};

watch(
  () => state.isOpenSettings,
  () => {
    if (state.isOpenSettings) {
      unmountOpenSelectTableVisible();
    } else {
      unmountCloseSelectTableVisible();
    }
  }
);

onMounted(async () => {
  clearPagination();
  await fetchInitialUserOption();
  await fetchOrderPagination();
});

onBeforeUnmount(async () => {
  clearPagination();
});
</script>
<style scoped>
.metalloworking__main,
.metalloworking__content {
  display: grid;
  align-content: start;
}

.metalloworking__main {
  gap: 15px;
}

.metalloworking__content {
  gap: 10px;
}

.metalloworking__with-filters {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.metalloworking__table-layout {
  width: 100%;
  min-width: 0;
  display: grid;
  gap: 15px;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    'table'
    'footer';
}

.metalloworking__table-layout:has(.metalloworking__select-print) {
  grid-template-columns: minmax(0, 1fr) 312px;
  grid-template-areas:
    'table select'
    'footer select';
}

.metalloworking__select-print {
  grid-area: select;
  --export-table-offset: 453px;
  max-width: 312px;
}

.metalloworking__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
}

.metalloworking__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
}

.metalloworking__objects {
  width: var(--width);
}

.metalloworking__executor {
  --width: max-width;
  --filter-padding: 10.5px 10px;
}

.metalloworking__executor :deep(.filter__options) {
  display: none;
}

.metalloworking__table-wrapper {
  width: 100%;
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 330px);
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking__table {
  height: calc(100vh - 360px);
}

.metalloworking__buttons {
  grid-area: footer;
  display: flex;
  justify-self: end;
  gap: 10px;
}

.metalloworking__chip {
  color: var(--text-secondary);
  max-height: 44px;
  padding: 9px;
}
</style>
