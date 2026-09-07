<template>
  <BasePage class="order-to-way" data-testid="OrderToWay">
    <template #title>
      {{ $t('sclad.transit') }}
    </template>

    <template #default>
      <div class="order-to-way__main" data-testid="OrderToWay-Main">
        <YTooltip
          data-testid="OrderToWay-Main-Tooltip"
          hint="Дата создания"
          position="top-center"
        >
          <YCalendar
            class="order-to-way__calendar"
            data-testid="OrderToWay-Main-Tooltip-Calendar"
            is-range
            :range
            @change="handleRange"
          />
        </YTooltip>

        <div
          class="order-to-way__content"
          data-testid="OrderToWay-Main-Content"
        >
          <div
            class="order-to-way__table-wrapper"
            data-testid="OrderToWay-Main-Content-TableWrapper"
          >
            <YSwitch
              class="order-to-way__switch"
              data-testid="OrderSuppliers-Main-Content-TableWrapper-Switch"
              theme="contrast"
              :default-value="selecteSwitchLabel"
              :disabled="isDiabledFilter"
              :items="switchType"
              @change="unmountSwitch"
            />

            <OrderToWayTable
              ref="table"
              class="order-to-way__table"
              data-testid="OrderToWay-Main-Content-TableWrapper-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPagination"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelect"
            />
          </div>

          <TableExcelExportButton
            class="order-to-way__button"
            data-testid="OrderToWay-ExcelExport"
            :create-request="createExcelExportRequest"
            :disabled="stateTable.loader || stateTable.isErrorFetch"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  reactive,
  onMounted,
  computed,
  useTemplateRef,
  onUnmounted
} from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';
import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';
import {
  ExcelExportReportType,
  type CreateOrderToWayExcelExport
} from '@pksep/zod-shared';
import TableExcelExportButton from '@/components/ExcelExport/TableExcelExportButton.vue';
import { getTimeForRequest } from '@/utils/date/default-date';
import { IOrderToWayTableOrder } from '@/components/Sclad/OrderToWay/interface';

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: string;
}>();

const {
  fetchOrderToWay,
  callPagination,
  range,
  handleRange,
  clearPagination,
  unmountSearch,
  switchType,
  unmountSwitch,
  selecteSwitchLabel,
  state: stateTable
} = useOrderToWayTable({
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          const res = await calle(...args);
          table.value?.resetSelect();

          return res;
        } finally {
          stateTable.loader = false;
        }
      };
    },
    clearPagination: calle => {
      return () => {
        state.selectedIds = [];
        table?.value?.resetSelect();
        calle();
      };
    }
  },
  filters: {
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    type: props.type ? Number(props.type) : undefined
  }
});
const isDiabledFilter = computed(
  () => stateTable.loader || stateTable.isPagination
);

const state = reactive<{
  selectedIds: number[];
  orders: IOrderToWayTableOrder[];
}>({
  selectedIds: [],
  orders: []
});

const table = useTemplateRef<InstanceType<typeof OrderToWayTable>>('table');

const unmountSelect = (ids: number[]): void => {
  state.selectedIds = ids;
};

/** Выгружает отмеченные заказы, а без отметок — всю отфильтрованную выборку. */
const createExcelExportRequest = (): CreateOrderToWayExcelExport => {
  // Передаём только идентификаторы; строки и порядок сервер получает штатным запросом.
  return {
    reportType: ExcelExportReportType.orderToWayList,
    filters: {
      searchString: stateTable.searchString,
      dateRange: getTimeForRequest(range.value),
      type: stateTable.type as CreateOrderToWayExcelExport['filters']['type'],
      selectedIds: [...state.selectedIds]
    }
  };
};

const updateData = async () => {
  await fetchOrderToWay();
};

/**
 * Повторно загружает текущую страницу заказов в пути после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами и текущей страницей.
  await fetchOrderToWay();
};

onMounted(async () => {
  stateTable.loader = true;
  await updateData();
});

onUnmounted(() => {
  clearPagination();
});
</script>

<style scoped>
.order-to-way__content,
.order-to-way__main,
.order-to-way__table-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-to-way__content {
  max-width: 1220px;
}

.order-to-way__table-wrapper {
  padding: 12px;
  background-color: var(--surface-overlay);
}

.order-to-way__table {
  height: calc(100vh - 336px);

  border-radius: 10px;
}

.order-to-way__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 1px 12px 12px;
}

.order-to-way__button {
  align-self: flex-end;
}

:deep(button.order-to-way__button) {
  padding: 8px 10px;
}

:deep(.order-to-way__calendar button.small) {
  padding: 0;
  min-height: auto;
}

.order-to-way__switch {
  align-self: flex-start;
}
</style>
