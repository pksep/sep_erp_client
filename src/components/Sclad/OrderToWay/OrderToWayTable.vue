<template>
  <YTableNew class="order-to-way-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="order-to-way-table__head-row">
        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_checkbox"
        >
          <div class="order-to-way-table__wrapper">
            <YCheckbox
              class="order-to-way-table__checkbox"
              size="small"
              v-model="state.isAllSelected"
              @change="handleSelectAll"
            />
          </div>
        </YTableTh>

        <YTableTh class="order-to-way-table__th order-to-way-table__th_count">
          №
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_number">
          {{ $t('orderToWay.table.headers.number') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_date-create">
          {{ $t('orderToWay.table.headers.dataCreate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_provider">
          {{ $t('orderToWay.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number-waybill"
        >
          {{ $t('orderToWay.table.headers.numberWaybillAndDate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_sum">
          {{ $t('orderToWay.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        show-history
        v-model="state.searchString"
        :placeholder="$t('orderToWay.table.search.placeholder')"
        class="order-to-way-table__search"
        @enter="handleSearch"
        @choosed="handleSearch"
      />
    </template>

    <template #body>
      <template v-for="(material, idx) in state.orders" :key="material.id">
        <OrderTooltip
          :items="material.tooltips"
          :type="material.tooltipType"
          :total-sum="0"
        >
          <template #default="{ handleMouseLeave, handleMouseEnter }">
            <YTableRowNew
              class="order-to-way-table__row"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
              @click="handleCheckout(!material.isSelected, material)"
            >
              <YTableTd class="order-to-way-table__td" @click.stop>
                <div class="order-to-way-table__wrapper">
                  <YCheckbox
                    v-model="material.isSelected"
                    size="small"
                    class="order-to-way-table__checkbox"
                    @change="isSelected => handleCheckout(isSelected, material)"
                  />
                </div>
              </YTableTd>

              <!-- Порядковый номер -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- Номер заказа -->
              <YTableTd class="order-to-way-table__td">
                {{ material.numberOrder }}
              </YTableTd>

              <!-- Дата создания -->
              <YTableTd class="order-to-way-table__td">
                {{
                  material.createdAt ? dateToFormat(material.createdAt) : '-'
                }}
              </YTableTd>

              <!-- Тип поставщика -->
              <YTableTd
                v-if="material.type !== 'delivery'"
                class="order-to-way-table__td"
              >
                <YBadges
                  disabled
                  :text="
                    $t(`orderToWay.table.body.providerType.${material.type}`)
                  "
                  :type="material.typeColor"
                />
              </YTableTd>

              <YTableTd
                v-else
                class="order-to-way-table__td link"
                @click.stop="handleClickName(material)"
              >
                {{ material.name }}
              </YTableTd>

              <!-- Номер счета и дата -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                {{
                  material.numberBill
                    ? material.numberBill
                    : material.createdAt
                      ? dateToFormat(material.createdAt)
                      : '-'
                }}
              </YTableTd>

              <!-- Сумма, руб -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                {{ material.sum }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </OrderTooltip>
      </template>

      <Teleport to="body">
        <ModalCompany
          :open="state.isShowCompanyModal"
          :id="state.selectedId"
          view-only
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalCompany from '@/components/Company/ModalCompany.vue';
import OrderTooltip from '@/components/Sclad/Order/OrderTooltip.vue';
import {
  IOrderToWayTableEmit,
  IOrderToWayTableOrder,
  IOrderToWayTableProps
} from '@/components/Sclad/OrderToWay/interface';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderToWayTable'
});

const props = defineProps<IOrderToWayTableProps>();
const emit = defineEmits<IOrderToWayTableEmit>();

const selectedIds = computed(() =>
  state.orders.filter(order => order.isSelected).map(order => order.id)
);

const state = reactive<{
  orders: IOrderToWayTableOrder[];
  isAllSelected: boolean;
  searchString: string;
  isShowCompanyModal: boolean;
  selectedId: number | null;
}>({
  orders: [],
  isAllSelected: false,
  searchString: props.searchValue || '',
  isShowCompanyModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCompanyModal = false;
  state.selectedId = null;
};

const handleClickName = (item: IOrderToWayTableOrder): void => {
  if (item.type === 'delivery' && item.companyId) {
    state.isShowCompanyModal = true;
    state.selectedId = item.companyId;
  }
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.items,
  () => {
    setMaterial();
  }
);

const handleSelectAll = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;
  state.orders.forEach(item => {
    item.isSelected = isSelected;
  });

  emit('unmount-select', selectedIds.value);
};

const handleCheckout = (
  isSelected: boolean,
  order: IOrderToWayTableOrder
): void => {
  order.isSelected = isSelected;

  setAllSelected();

  emit('unmount-select', selectedIds.value);
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const setAllSelected = (): void => {
  const isAllSelected = state.orders.every(order => order.isSelected);

  state.isAllSelected = isAllSelected;
};

const setMaterial = (): void => {
  // клонируем id чтобы не потерять из-за computed
  let selected = [];
  if (selectedIds.value.length) selected = structuredClone(selectedIds.value);

  state.orders = JSON.parse(JSON.stringify(props.items));

  state.orders = state.orders.map(order => ({
    ...order,
    isSelected: selected.includes(order.id)
  }));
};

const resetSelect = (): void => {
  state.isAllSelected = false;
};

defineExpose({
  resetSelect
});

onMounted(() => {
  setMaterial();
});
</script>

<style scoped>
th.order-to-way-table__th {
  height: 66px;
}

.order-to-way-table__th_checkbox {
  width: 50px;
}

.order-to-way-table__th_count {
  width: 65px;
}

.order-to-way-table__th_number {
  width: 200px;
}

.order-to-way-table__th_date-create,
.order-to-way-table__th_sum {
  width: 120px;
}

.order-to-way-table__th_provider {
  width: 350px;
}

.order-to-way-table__th_number-waybill {
  width: 145px;
}

.order-to-way-table__wrapper {
  display: flex;
  justify-content: center;
}

.order-to-way-table__search {
  max-width: 655px;
}

.order-to-way-table__row {
  transition: all 0.2s ease;
}

.order-to-way-table__row:hover {
  background-color: var(--blue11);
}

.order-to-way-table__td {
  --td-vertical-padding: 10px;
}
.order-to-way-table__td_link {
  color: #2563ed;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.order-to-way-table__td_center {
  text-align: center;
}
</style>
