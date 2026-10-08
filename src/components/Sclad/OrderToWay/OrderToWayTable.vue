<template>
  <YTable
    class="order-to-way-table"
    :data-testid="dataTestid"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-to-way-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_checkbox"
          data-tour-id="OrderToWayTable-Column-Stolbec1-1"
          :data-testid="`${dataTestid}-HeadRow-ThCheckbox`"
        >
          <div
            class="order-to-way-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="order-to-way-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Wrapper-Checkbox`"
              @change="handleSelectAll"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_count"
          data-excel-column="number"
          data-tour-id="OrderToWayTable-Column-Element-2"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          №
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number"
          data-excel-column="order"
          data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersNumber-3"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('order')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          {{ $t('orderToWay.table.headers.number') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_date-create"
          data-excel-column="date"
          data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersDatacreate-4"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('date')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDateCreate`"
        >
          {{ $t('orderToWay.table.headers.dataCreate') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_provider"
          data-excel-column="provider"
          data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersProvider-5"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('provider')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThProvider`"
        >
          {{ $t('orderToWay.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number-waybill"
          data-excel-column="bill"
          data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersNumberwaybillanddate-6"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('bill')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumberWaybill`"
        >
          {{ $t('orderToWay.table.headers.numberWaybillAndDate') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_sum"
          data-excel-column="sum"
          data-tour-id="OrderToWayTable-Column-OrdertowayTableHeadersSum-7"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('sum')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          {{ $t('orderToWay.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="order-to-way-table__search"
        data-tour-id="OrderToWayTable-Filter-Filtr1-1"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$t('orderToWay.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="order-to-way-table__row">
          <YTableTd v-for="i in 7" :key="i" class="order-to-way-table__td">
            <YSkeleton class="order-to-way-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <OrderTooltip
          v-for="(material, idx) in state.orders"
          :key="material.id"
          :data-testid="`${dataTestid}-Tooltip${material.id}`"
          :items="material.tooltips"
          :total-sum="0"
          :type="material.tooltipType"
        >
          <template #default="{ handleMouseLeave, handleMouseEnter }">
            <YTableRow
              class="order-to-way-table__row"
              :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row`"
              @click="handleCheckout(!material.isSelected, material)"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
            >
              <YTableTd
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox`"
                @click.stop
              >
                <div
                  class="order-to-way-table__wrapper"
                  :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox-Wrapper`"
                >
                  <YCheckbox
                    v-model="material.isSelected"
                    class="order-to-way-table__checkbox"
                    size="small"
                    :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdCheckbox-Wrapper-Checkbox`"
                    @change="isSelected => handleCheckout(isSelected, material)"
                  />
                </div>
              </YTableTd>

              <!-- Порядковый номер -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumber`"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- Номер заказа -->
              <YTableTd
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumberOrder`"
              >
                {{ material.numberOrder }}
              </YTableTd>

              <!-- Дата создания -->
              <YTableTd
                class="order-to-way-table__td center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdDateCreate`"
              >
                {{ getLocalDate(material.createdAt, '-') }}
              </YTableTd>

              <!-- Тип поставщика -->
              <YTableTd
                v-if="material.type !== 'delivery'"
                class="order-to-way-table__td"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderType`"
              >
                <YBadges
                  disabled
                  :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderType-Badge`"
                  :text="
                    $t(`orderToWay.table.body.providerType.${material.type}`)
                  "
                  :type="material.typeColor"
                />
              </YTableTd>

              <YTableTd
                v-else
                v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                class="order-to-way-table__td link"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdProviderName`"
                @click.stop="handleClickName(material)"
              >
                {{ material.name }}
              </YTableTd>

              <!-- Номер счета и дата -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdNumberBill`"
              >
                {{
                  material.numberBill
                    ? material.numberBill
                    : material.createdAt
                      ? getLocalDate(material.createdAt)
                      : '-'
                }}
              </YTableTd>

              <!-- Сумма, руб -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
                :data-testid="`${dataTestid}-Table-Tooltip${material.id}-Row-TdSum`"
              >
                {{ material.sum }}
              </YTableTd>
            </YTableRow>
          </template>
        </OrderTooltip>
      </template>

      <YTableRow v-if="isPaginating" class="order-to-way-table__row">
        <YTableTd v-for="i in 7" :key="i" class="order-to-way-table__td">
          <YSkeleton class="order-to-way-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCompany
          :id="state.selectedId"
          view-only
          :data-testid="`${props.dataTestid}-ModalCompany`"
          :open="state.isShowCompanyModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import OrderTooltip from '@/components/Sclad/Order/OrderTooltip.vue';
import {
  IOrderToWayTableEmit,
  IOrderToWayTableOrder,
  IOrderToWayTableProps
} from '@/components/Sclad/OrderToWay/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { COMPANIES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);

defineOptions({
  name: 'OrderToWayTable'
});

const props = withDefaults(defineProps<IOrderToWayTableProps>(), {
  isErrorFetch: false
});
const emit = defineEmits<IOrderToWayTableEmit>();
const permissionsStore = usePermissionsStore();

/**
 * Запрашивает повторную загрузку заказов в пути у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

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
  // Не открываем карточку поставщика без права просмотра компаний.
  if (!permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION)) return;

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

.order-to-way-table__td {
  height: 40px;
}
.order-to-way-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.order-to-way-table__td_center {
  text-align: center;
}

.order-to-way-table__skeleton {
  min-height: 1lh;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
