<template>
  <div
    ref="settingsRef"
    v-bind="$attrs"
    class="order-filter-settings"
    :data-testid="`${props.dataTestid}-Settings`"
  >
    <div
      class="order-filter-settings__types"
      :data-testid="`${props.dataTestid}-Types`"
    >
      <Chip
        v-if="isBuyerActive"
        v-model="orderType"
        class="order-filter-settings__chip"
        name="order"
        type="radio"
        :data-testid="`${props.dataTestid}-Chip-Buyer`"
        :value="OrderTypeEnum.buyer"
      >
        {{ $t('orderFilter.chips.shipment') }}
      </Chip>

      <Chip
        v-if="isStorageActive"
        v-model="orderType"
        class="order-filter-settings__chip"
        name="order"
        type="radio"
        :data-testid="`${props.dataTestid}-Chip-Storage`"
        :value="OrderTypeEnum.sclad"
      >
        {{ $t('orderFilter.chips.storage') }}
      </Chip>
    </div>

    <OrderFilterTable
      class="order-filter-settings__table"
      :data-testid="`${props.dataTestid}-Table`"
      :is-fetch-error="isFetchError"
      :is-loading="loader"
      :is-paginating
      :is-show-vertical-scroll
      :is-single
      :items
      :selected-ids="state.selectedIds"
      :type-entity="orderType"
      @unmount-click="unmountClick"
      @unmount-refresh="refreshFailedRequests"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
      @unmount-select="unmountSelect"
    />

    <ModalWorker
      :data-testid="`${props.dataTestid}-ModalWorker`"
      :open="state.isShowStorageModal"
      :stock-order-id="state.enityId"
      @unmount-close="unmountCloseStorageModal"
    />

    <ModalShipments
      :data-testid="`${props.dataTestid}-ModalShipments`"
      :id-shipments="state.enityId"
      :open="state.isShowShipemntModal"
      @unmount-close="unmountCloseShipemntModal"
    />
  </div>
</template>

<script setup lang="ts">
import Chip from '@/UI/Chips/Chip.vue';
import useOrderShipments from '@/UI/OrderFilter/extension/use-order-shipments';
import useOrderStorage from '@/UI/OrderFilter/extension/use-order-storage';
import useShipments from '@/api/shipments';
import useStockOrder from '@/api/stock-order';
import {
  IOrderFilterProps,
  IOrderFilterSettingsEmit,
  IOrderFilterTableItem
} from '@/UI/OrderFilter/interface';
import OrderFilterTable from '@/UI/OrderFilter/OrderFilterTable.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { ModelShipmentListItem, OrderTypeEnum } from '@pksep/zod-shared';
import { defineAsyncComponent, ref, useTemplateRef } from 'vue';
import { computed, onMounted, reactive, watch } from 'vue';

const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);

const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);

defineOptions({
  name: 'OrderFilterSettings',
  inheritAttrs: false
});

const props = defineProps<IOrderFilterProps>();
const emit = defineEmits<IOrderFilterSettingsEmit>();

const {
  searchString: searchShipment,
  getShipments,
  state: stateShipments,
  resetFilter: resetShipmentFilter,
  fetchShipmentPagination,
  callPagination: callShipmentsPagination,
  retryLastFetch: retryShipmentFetch
} = useOrderShipments({
  modelsInclude: props.subtypeEntity,
  isLight: false
});

const {
  searchString: seartchStorage,
  getStockOrders,
  state: stateStorage,
  fetchAllStockOrdersWithPagination,
  resetFilter: resetStorageFilter,
  callPagination: callStoragePagination,
  retryLastFetch: retryStorageFetch
} = useOrderStorage({
  modelsInclude: props.subtypeEntity
});

const { fetchAllShipmentsListPagination } = useShipments();
const { fetchAllStockOrdersPagination } = useStockOrder();

const additionalItems = ref<IOrderFilterTableItem[]>([]);

const loader = computed(
  () => stateShipments.value.loader || stateStorage.value.loader
);
const isPaginating = computed(
  () => stateShipments.value.isPaginating || stateStorage.value.isPaginating
);

const items = computed<IOrderFilterTableItem[]>(() => {
  let baseItems: IOrderFilterTableItem[] = [];
  if (orderType.value === OrderTypeEnum.buyer) {
    baseItems = getShipments.value.map<IOrderFilterTableItem>(order => ({
      id: order.id,
      name: order.number_order,
      planeDate: order.warehouse_readiness_date,
      buyerName: order.company?.name,
      productName: order.product?.name
    }));
  } else {
    baseItems = getStockOrders.value.map(order => ({
      id: order.id,
      name: order.number_order,
      urgentDate: '',
      planeDate: order.minWarehouseReadinessDate
    }));
  }

  const baseIds = new Set(baseItems.map(item => item.id));

  return [
    ...baseItems,
    ...additionalItems.value.filter(item => !baseIds.has(item.id))
  ];
});

const isBuyerActive = computed(() =>
  props.accessTypeEntity.includes(OrderTypeEnum.buyer)
);

const isStorageActive = computed(() =>
  props.accessTypeEntity.includes(OrderTypeEnum.sclad)
);

const settingsRef = useTemplateRef<HTMLElement | null>('settingsRef');

const state = reactive<{
  selectedIds: number[];
  enityId: number | null;
  isShowShipemntModal: boolean;
  isShowStorageModal: boolean;
  isShipmentSelectedFetchError: boolean;
  isStorageSelectedFetchError: boolean;
}>({
  selectedIds: props.selectedIds || [],
  enityId: null,
  isShowShipemntModal: false,
  isShowStorageModal: false,
  isShipmentSelectedFetchError: false,
  isStorageSelectedFetchError: false
});

const orderType = defineModel<OrderTypeEnum>({
  default: OrderTypeEnum.buyer
});

const isFetchError = computed<boolean>(() => {
  // Возвращаем ошибку только активного типа заказов.
  if (orderType.value === OrderTypeEnum.buyer) {
    return (
      stateShipments.value.isFetchError || state.isShipmentSelectedFetchError
    );
  }

  return stateStorage.value.isFetchError || state.isStorageSelectedFetchError;
});

const unmountClick = (id: number): void => {
  state.enityId = id;

  if (orderType.value === OrderTypeEnum.buyer) {
    showShipmentModal();
  }

  if (orderType.value === OrderTypeEnum.sclad) {
    showStorageModal();
  }
};

const unmountSelect = (ids: number[]): void => {
  state.selectedIds = ids;
  emit('unmount-select', ids);
};

const unmountScroll = (event: Event): void => {
  if (orderType.value === OrderTypeEnum.buyer) {
    callShipmentsPagination(event);
  } else {
    callStoragePagination(event);
  }
};

const unmountSearch = (value: string): void => {
  if (orderType.value === OrderTypeEnum.buyer) {
    searchShipment.value = value;
  } else {
    seartchStorage.value = value;
  }
};

const unmountCloseStorageModal = (): void => {
  state.isShowStorageModal = false;
};

const unmountCloseShipemntModal = (): void => {
  state.isShowShipemntModal = false;
};

const showStorageModal = (): void => {
  if (state.enityId) state.isShowStorageModal = true;
};

const showShipmentModal = (): void => {
  if (state.enityId) state.isShowShipemntModal = true;
};

watch(orderType, async () => {
  state.selectedIds = [];

  resetShipmentFilter();
  resetStorageFilter();

  additionalItems.value = [];

  loadDate();
});

watch(
  () => props.selectedIds,
  () => {
    state.selectedIds = props.selectedIds || [];
    fetchMissingSelectedItems();
  }
);

const loadDate = async (): Promise<void> => {
  if (orderType.value === OrderTypeEnum.buyer) {
    // Первичная загрузка заменяет текущий список отгрузок.
    await fetchShipmentPagination(true);
  } else {
    // Первичная загрузка заменяет текущий список складских заказов.
    await fetchAllStockOrdersWithPagination(true);
  }

  // После основной загрузки восстанавливаем отсутствующие выбранные строки.
  await fetchMissingSelectedItems();
};

/**
 * Загружает выбранные заказы, отсутствующие в текущей странице таблицы.
 */
const fetchMissingSelectedItems = async (): Promise<void> => {
  // Используем локальный выбор: при смене типа он очищается раньше обновления props.
  const selectedIds = [...state.selectedIds];

  if (selectedIds.length === 0) {
    // При отсутствии выбранных строк очищаем ошибки дополнительных запросов.
    state.isShipmentSelectedFetchError = false;
    state.isStorageSelectedFetchError = false;
    return;
  }

  // Исключаем заказы, уже присутствующие в основном или дополнительном списке.
  const missingIds = selectedIds.filter(
    id => !items.value.some(item => item.id === id)
  );

  if (missingIds.length === 0) {
    // Сбрасываем ошибку активного дополнительного запроса.
    if (orderType.value === OrderTypeEnum.buyer) {
      state.isShipmentSelectedFetchError = false;
    } else {
      state.isStorageSelectedFetchError = false;
    }
    return;
  }

  // Сбрасываем только ошибку активного запроса выбранных заказов.
  if (orderType.value === OrderTypeEnum.buyer) {
    state.isShipmentSelectedFetchError = false;
  } else {
    state.isStorageSelectedFetchError = false;
  }

  // Показываем общий loader на время восстановления выбранных строк.
  stateStorage.value.loader = true;
  stateShipments.value.loader = true;

  try {
    if (orderType.value === OrderTypeEnum.buyer) {
      const restoredShipments: ModelShipmentListItem[] = [];

      // Сервер возвращает не более 40 строк: проверяем ID пакетами без потери активных заказов.
      for (let offset = 0; offset < missingIds.length; offset += 40) {
        const res = await fetchAllShipmentsListPagination(
          {
            attributes: ['buyerName', 'productName'],
            page: 1,
            modelsInclude: JSON.stringify(props.subtypeEntity),
            searchString: '',
            shipmentIds: missingIds.slice(offset, offset + 40)
          },
          true
        );

        if (!Array.isArray(res?.rows)) {
          // Отсутствие корректного ответа остаётся ошибкой и не сбрасывает выбор.
          state.isShipmentSelectedFetchError = true;
          showMessage('', 'Сообщение об ошибке', 'e');
          return;
        }

        restoredShipments.push(...res.rows);
      }

      if (
        orderType.value !== OrderTypeEnum.buyer ||
        selectedIds.length !== state.selectedIds.length ||
        selectedIds.some((id, index) => id !== state.selectedIds[index])
      ) {
        // Ответ прежнего выбора не должен менять заказы после действий пользователя.
        return;
      }

      // Добавляем строки только после успешной проверки всех пакетов.
      for (const order of restoredShipments) {
        additionalItems.value.push({
          id: order.id,
          name: order.number_order,
          planeDate: order.warehouse_readiness_date,
          buyerName: order.company?.name,
          productName: order.product?.name
        });
      }

      const restoredIds = new Set(restoredShipments.map(order => order.id));
      const unavailableIds = new Set(
        missingIds.filter(id => !restoredIds.has(id))
      );

      if (unavailableIds.size) {
        // Завершённые отгрузки исключены сервером: событие обновит URL и перезапросит табло.
        unmountSelect(selectedIds.filter(id => !unavailableIds.has(id)));
      }
    } else {
      // Загружаем отсутствующие выбранные складские заказы.
      const res = await fetchAllStockOrdersPagination({
        isArchive: false,
        modelsInclude: JSON.stringify(props.subtypeEntity),
        searchString: '',
        page: 1,
        stockOrderIds: missingIds
      });

      if (!res?.rows?.length) {
        // Пустой ответ для ожидаемых идентификаторов считаем ошибкой.
        state.isStorageSelectedFetchError = true;
        showMessage('', 'Сообщение об ошибке', 'e');
        return;
      }

      // Добавляем строки только после успешного ответа.
      for (const order of res.rows) {
        additionalItems.value.push({
          id: order.id,
          name: order.number_order,
          planeDate: order.minWarehouseReadinessDate
        });
      }
    }
  } catch (error) {
    // Отмененный запрос не отображаем как ошибку таблицы.
    if (isAbortError(error)) return;

    // Устанавливаем ошибку только активного дополнительного запроса.
    if (orderType.value === OrderTypeEnum.buyer) {
      state.isShipmentSelectedFetchError = true;
    } else {
      state.isStorageSelectedFetchError = true;
    }

    if (isClientError(error)) {
      // Показываем серверное сообщение через общий helper.
      showMessage('', error.message, 'e');
      return;
    }

    // Для неизвестной ошибки показываем общее сообщение без проброса ошибки.
    showMessage('', 'Сообщение об ошибке', 'e');
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    stateStorage.value.loader = false;
    stateShipments.value.loader = false;
  }
};

/**
 * Повторяет только запросы активной таблицы, завершившиеся ошибкой.
 */
const refreshFailedRequests = async (): Promise<void> => {
  if (orderType.value === OrderTypeEnum.buyer) {
    // Повторяем последний основной запрос отгрузок при его ошибке.
    if (stateShipments.value.isFetchError) {
      await retryShipmentFetch();
    }

    // Повторяем запрос отсутствующих выбранных отгрузок отдельно.
    if (state.isShipmentSelectedFetchError) {
      await fetchMissingSelectedItems();
    }
  } else {
    // Повторяем последний основной запрос складских заказов при его ошибке.
    if (stateStorage.value.isFetchError) {
      await retryStorageFetch();
    }

    // Повторяем запрос отсутствующих выбранных складских заказов отдельно.
    if (state.isStorageSelectedFetchError) {
      await fetchMissingSelectedItems();
    }
  }
};

const intersectionObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(async entry => {
    if (entry.isIntersecting) {
      resetShipmentFilter();
      resetStorageFilter();
      await loadDate();

      observer.unobserve(entry.target);
    }
  });
});

onMounted(async () => {
  if (settingsRef.value) {
    intersectionObserver.observe(settingsRef.value);
  }
});
</script>

<style scoped>
.order-filter-settings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.order-filter-settings__types {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
}

.order-filter-settings__table {
  height: var(--order-filter-table-height);
}
</style>
