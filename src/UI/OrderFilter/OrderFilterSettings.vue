<template>
  <div ref="settingsRef" v-bind="$attrs" class="order-filter-settings">
    <div class="order-filter-settings__types">
      <Chip
        v-if="isBuyerActive"
        name="order"
        type="radio"
        v-model="orderType"
        :value="OrderTypeEnum.buyer"
        class="order-filter-settings__chip"
      >
        Задачи на отгрузку
      </Chip>

      <Chip
        v-if="isStorageActive"
        name="order"
        type="radio"
        v-model="orderType"
        :value="OrderTypeEnum.sclad"
        class="order-filter-settings__chip"
      >
        Задачи на отгрузку
      </Chip>
    </div>

    <OrderFilterTable
      class="order-filter-settings__table"
      :selected-ids="state.selectedIds"
      :is-show-vertical-scroll
      :items
      :is-single
      @unmount-click="unmountClick"
      @unmount-select="unmountSelect"
      @unmount-search="unmountSearch"
      @unmount-scroll="unmountScroll"
    />

    <OrderModal
      :type="state.typeModal"
      :open="state.isShowShipemntModal"
      @unmount-close="closeShipmentsModal"
    />
  </div>
</template>

<script setup lang="ts">
import Chip from '@/UI/Chips/Chip.vue';
import useOrderShipments from '@/UI/OrderFilter/extension/use-order-shipments';
import useOrderStorage from '@/UI/OrderFilter/extension/use-order-storage';
import {
  IOrderFilterProps,
  IOrderFilterSettingsEmit,
  IOrderFilterTableItem,
  TOrderModalType
} from '@/UI/OrderFilter/interface';
import OrderFilterTable from '@/UI/OrderFilter/OrderFilterTable.vue';
import OrderModal from '@/UI/OrderFilter/OrderModal.vue';
import { OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { useTemplateRef } from 'vue';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderFilterSettings',
  inheritAttrs: false
});

const props = defineProps<IOrderFilterProps>();
const emit = defineEmits<IOrderFilterSettingsEmit>();

const {
  searchString: searchShipment,
  getShipments,
  resetFilter: resetShipmentFilter,
  fetchShipmentPagination,
  callPagination: callShipmentsPagination
} = useOrderShipments();

const {
  searchString: seartchStorage,
  getStockOrders,
  fetchAllStockOrdersWithPagination,
  resetFilter: resetStorageFilter,
  callPagination: callStoragePagination
} = useOrderStorage();

const items = computed<IOrderFilterTableItem[]>(() => {
  if (orderType.value === OrderTypeEnum.buyer) {
    return getShipments.value.map<IOrderFilterTableItem>(order => ({
      id: order.id,
      name: order.number_order,
      urgentDate: order.date_by_urgency,
      planeDate: order.date_shipments,
      buyerName: order.buyer?.name,
      productName: order.product?.name
    }));
  } else {
    return getStockOrders.value.map(order => ({
      id: order.id,
      name: order.number_order,
      urgentDate: '',
      planeDate: order.date_order
    }));
  }
});

const isBuyerActive = computed(() =>
  props.accessTypeEntity.includes(OrderTypeEnum.buyer)
);

const isStorageActive = computed(() =>
  props.accessTypeEntity.includes(OrderTypeEnum.sclad)
);

const settingsRef = useTemplateRef<HTMLElement | null>('settingsRef');

const state = reactive<{
  orders: IOrderFilterTableItem[];
  selectedIds: number[];
  shipmentsId: number | null;

  isShowShipemntModal: boolean;
  typeModal: TOrderModalType;
}>({
  orders: [
    {
      id: 1,
      name: 'Заказ 1',
      urgentDate: '2023-10-01',
      planeDate: '2023-10-05',
      buyerName: 'Покупатель 1',
      productName: 'Товар 1'
    },
    {
      id: 2,
      name: 'Заказ 2',
      urgentDate: '2023-10-02',
      planeDate: '2023-10-06'
    },
    {
      id: 3,
      name: 'Заказ 3',
      urgentDate: '2023-10-03',
      planeDate: '2023-10-07'
    },
    {
      id: 4,
      name: 'Заказ 4',
      urgentDate: '2023-10-04',
      planeDate: '2023-10-08'
    },
    {
      id: 5,
      name: 'Заказ 5',
      urgentDate: '2023-10-05',
      planeDate: '2023-10-09'
    }
  ],
  selectedIds: props.selectedIds || [],
  shipmentsId: null,
  isShowShipemntModal: false,
  typeModal: 'show'
});

const orderType = defineModel<OrderTypeEnum>({
  default: OrderTypeEnum.buyer
});

const unmountClick = (id: number): void => {
  state.shipmentsId = id;
  // showShipmentsModal();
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

// const showShipmentsModal = (): void => {
//   state.isShowShipemntModal = true;
// };

const closeShipmentsModal = (): void => {
  state.isShowShipemntModal = false;
};

watch(orderType, async () => {
  state.selectedIds = [];
  resetShipmentFilter();
  resetStorageFilter();

  loadDate();
});

watch(
  () => props.selectedIds,
  () => {
    state.selectedIds = props.selectedIds || [];
  }
);

const loadDate = async (): Promise<void> => {
  if (orderType.value === OrderTypeEnum.buyer) {
    await fetchShipmentPagination();
  } else {
    await fetchAllStockOrdersWithPagination();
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
