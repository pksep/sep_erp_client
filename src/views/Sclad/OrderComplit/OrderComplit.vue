<template>
  <BasePage
    id="order-complect"
    class="order-complect"
    data-tour-id="OrderComplit-Main"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ $t('sclad.shipped') }}
    </template>

    <template #default>
      <main class="order-complect__main">
        <YCalendar
          class="order-complect__calendar"
          is-range
          :range
          @change="handleRange"
        />

        <div class="order-complect__content">
          <div class="order-complect__table-wrapper">
            <OrderComplitTable
              class="order-complect__table"
              :is-error-fetch="stateOrderComplitTable.isErrorFetch"
              :is-loading="stateOrderComplitTable.loader"
              :is-paginating="stateOrderComplitTable.isPaginating"
              :search-value="stateOrderComplitTable.searchString"
              :sh-complits="stateOrderComplitTable.items"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <YButton
            class="order-complect__button"
            size="small"
            @click="printOrder"
            data-tour-id="OrderComplit-Button-Pechat-1"
          >
            <template #left-icon>
              <YIcon
                class="order-complect__icon"
                height="16"
                name="printer"
                width="16"
              />
            </template>

            <template #default> Печать </template>
          </YButton>
        </div>
      </main>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { orderComplitTour } from './order-complit.tour';
import { onMounted, onUnmounted } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderComplitTable from '@/components/Sclad/OrderCompit/OrderComplitTable.vue';
import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
}>();

const {
  fetchShComplitPagination,
  callPagination,
  clearPagination,
  range,
  handleRange,
  state: stateOrderComplitTable,
  printOrder,
  unmountSearch
} = useOrderComplitTable({
  decorators: {
    fetch: calle => {
      return async (...args) => {
        return await calle(...args);
      };
    }
  },
  filters: {
    q: props.q,
    range: {
      start: props.rangeStart ? new Date(props.rangeStart) : null,
      end: props.rangeEnd ? new Date(props.rangeEnd) : null
    }
  }
});

/**
 * Загружает отгрузки с текущими параметрами таблицы.
 */
const updateData = async (): Promise<void> => {
  // Выполняем запрос с сохраненными фильтрами и страницей.
  await fetchShComplitPagination();
};

/**
 * Повторно загружает текущую страницу отгрузок после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Показываем skeleton до завершения повторного запроса.
  stateOrderComplitTable.loader = true;

  // Повторяем запрос с сохраненными фильтрами и текущей страницей.
  await updateData();
};

onMounted(async () => {
  stateOrderComplitTable.loader = true;
  await updateData();
});

onUnmounted(() => {
  clearPagination();
});

const { startThisTour } = useTour('order-complit-tour', orderComplitTour);
</script>

<style scoped>
.order-complect__main,
.order-complect__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-complect__content {
  max-width: 1430px;
}

.order-complect__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}

.order-complect__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.order-complect__table {
  height: calc(100vh - 290px);
}

:deep(.order-complect__calendar button button) {
  min-height: auto;
  padding: 0;
}

button.order-complect__button {
  align-self: flex-end;
  padding: 8px 11.5px;
  height: 40px;
}
</style>
