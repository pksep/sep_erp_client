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
        name="order"
        type="radio"
        v-model="orderType"
        :value="OrderTypeEnum.buyer"
        class="order-filter-settings__chip"
        :data-testid="`${props.dataTestid}-Chip-Buyer`"
      >
        {{ $t('orderFilter.chips.shipment') }}
      </Chip>

      <Chip
        v-if="isStorageActive"
        name="order"
        type="radio"
        v-model="orderType"
        :value="OrderTypeEnum.sclad"
        class="order-filter-settings__chip"
        :data-testid="`${props.dataTestid}-Chip-Storage`"
      >
        {{ $t('orderFilter.chips.storage') }}
      </Chip>
    </div>

    <OrderFilterTable
      class="order-filter-settings__table"
      :selected-ids="state.selectedIds"
      :is-show-vertical-scroll
      :items
      :is-single
      :type-entity="orderType"
      @unmount-click="unmountClick"
      @unmount-select="unmountSelect"
      @unmount-search="unmountSearch"
      @unmount-scroll="unmountScroll"
      :data-testid="`${props.dataTestid}-Table`"
    />

    <ModalWorker
      :stock-order-id="state.enityId"
      :open="state.isShowStorageModal"
      :data-testid="`${props.dataTestid}-ModalWorker`"
      @unmount-close="unmountCloseStorageModal"
    />

    <ModalShipments
      :open="state.isShowShipemntModal"
      :id-shipments="state.enityId"
      :data-testid="`${props.dataTestid}-ModalShipments`"
      @unmount-close="unmountCloseShipemntModal"
    />
  </div>
</template>

<script setup lang="ts">
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import Chip from '@/UI/Chips/Chip.vue';
import useOrderShipments from '@/UI/OrderFilter/extension/use-order-shipments';
import useOrderStorage from '@/UI/OrderFilter/extension/use-order-storage';
import {
  IOrderFilterProps,
  IOrderFilterSettingsEmit,
  IOrderFilterTableItem
} from '@/UI/OrderFilter/interface';
import OrderFilterTable from '@/UI/OrderFilter/OrderFilterTable.vue';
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
} = useOrderShipments({
  modelsInclude: props.subtypeEntity,
  isLight: false
});

const {
  searchString: seartchStorage,
  getStockOrders,
  fetchAllStockOrdersWithPagination,
  resetFilter: resetStorageFilter,
  callPagination: callStoragePagination
} = useOrderStorage({
  modelsInclude: props.subtypeEntity
});

const items = computed<IOrderFilterTableItem[]>(() => {
  if (orderType.value === OrderTypeEnum.buyer) {
    return getShipments.value.map<IOrderFilterTableItem>(order => ({
      id: order.id,
      name: order.number_order,
      urgentDate: order.date_by_urgency,
      planeDate: order.date_shipments,
      buyerName: order.company?.name,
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
  selectedIds: number[];
  enityId: number | null;
  isShowShipemntModal: boolean;
  isShowStorageModal: boolean;
}>({
  selectedIds: props.selectedIds || [],
  enityId: null,
  isShowShipemntModal: false,
  isShowStorageModal: false
});

const orderType = defineModel<OrderTypeEnum>({
  default: OrderTypeEnum.buyer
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
