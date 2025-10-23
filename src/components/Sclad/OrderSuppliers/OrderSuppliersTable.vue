<template>
  <YTable
    class="order-suppliers-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-suppliers-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          № Заказа
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-create"
          :data-testid="`${props.dataTestid}-HeadRow-ThDateCreate`"
        >
          Дата создания
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование поставщика
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number-bill"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumberBill`"
        >
          № счета и дата
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_sum"
          :data-testid="`${props.dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-coming"
          :data-testid="`${props.dataTestid}-HeadRow-ThDateComing`"
        >
          Дата прихода
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_status"
          :data-testid="`${props.dataTestid}-HeadRow-ThStatus`"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="order-suppliers-table__search"
        placeholder="Поиск по обозначению, наименованию и номеру заказа"
        show-history
        v-model="state.searchValue"
        :data-testid="`${props.dataTestid}-Search`"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <OrderSuppliersTooltip
        v-for="item in items"
        :key="item.id"
        :items="item.tooltips"
        :type="item.tooltipType"
        :total-sum="item.totalSumInTooltip"
        :data-testid="`${props.dataTestid}-Tooltip${item.id}`"
      >
        <template #default="{ handleMouseLeave, handleMouseEnter }">
          <YTableRow
            class="order-suppliers-table__row"
            :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row`"
            @mouseenter="handleMouseEnter"
            @mouseleave="handleMouseLeave"
            @dblclick="handleDoubleClick(item)"
          >
            <!-- № Заказа -->
            <YTableTd
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdNumber`"
            >
              {{ item.numberOrder }}
            </YTableTd>

            <!-- Дата создания -->
            <YTableTd
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdDateCreate`"
            >
              {{ item.dateCreation }}
            </YTableTd>

            <!-- Наименование поставщика -->
            <YTableTd
              v-if="item.type === EnumOrderSuppliers.provider"
              class="order-suppliers-table__td link"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdName`"
              @click="handleClickName(item)"
            >
              {{ item.name }}
            </YTableTd>

            <YTableTd
              v-else
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdName`"
            >
              <YBadges
                disabled
                :text="item.name"
                :type="item.nameBadgesStatus"
              />
            </YTableTd>

            <!-- № счета и дата -->
            <YTableTd
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdNumberBill`"
            >
              {{ item.numberBill }}
            </YTableTd>

            <!-- Сумма, руб -->
            <YTableTd
              class="order-suppliers-table__td order-suppliers-table__td_center"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdSum`"
            >
              {{ item.sum }}
            </YTableTd>

            <!-- Дата прихода -->
            <YTableTd
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdDateComing`"
            >
              {{ item.dateArrival }}
            </YTableTd>

            <!-- Статус -->
            <YTableTd
              class="order-suppliers-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdStatus`"
            >
              <YBadges
                class="order-suppliers-table__badges"
                disabled
                :type="item.badgesStatus"
                :text="item.status"
                :data-testid="`${props.dataTestid}-Tooltip${item.id}-Row-TdStatus-Badges`"
              />
            </YTableTd>
          </YTableRow>
        </template>
      </OrderSuppliersTooltip>

      <Teleport to="body">
        <ModalWorker
          :open="state.isShowOrdersModal"
          :stock-order-id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Worker`"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
        />

        <ModalCompany
          :open="state.isShowCompanyModal"
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Company`"
          view-only
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalCompany from '@/components/Company/ModalCompany.vue';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import { EnumOrderSuppliers } from '@/components/Sclad/OrderSuppliers/enum';
import {
  IOrderSuppliersItem,
  IOrderSuppliersTableEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import OrderSuppliersTooltip from '@/components/Sclad/OrderSuppliers/OrderSuppliersTooltip.vue';
import { IDataTestidProp } from '@/utils/types/types';
import { reactive } from 'vue';

defineOptions({
  name: 'OrderSuppliersTable'
});

const props = withDefaults(
  defineProps<
    {
      items: IOrderSuppliersItem[];
      searchValue?: string;
    } & IDataTestidProp
  >(),
  {
    dataTestid: 'OrderSuppliersTable',
    searchValue: ''
  }
);

const emit = defineEmits<IOrderSuppliersTableEmit>();

const state = reactive<{
  selectedId: number | null;
  isShowOrdersModal: boolean;
  isShowCompanyModal: boolean;
  searchValue: string;
}>({
  selectedId: null,
  isShowOrdersModal: false,
  isShowCompanyModal: false,
  searchValue: props.searchValue
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountCloseModal = (): void => {
  state.isShowOrdersModal = false;
  state.isShowCompanyModal = false;
};

/**
 * Обрабатывает событие скролла таблицы
 * @param event
 */
const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

/**
 * Обрабатывает событие архивирования заказа
 * @param id
 */
const unmountDeleteStockOrder = (id: number): void => {
  emit('unmount-delete-stock-order', id);
  unmountCloseModal();
};

/**
 * Обрабатывает событие поиска
 * @param value
 */
const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

/**
 * Обрабатывает двойной клик.
 * Открывает модальное окно заказа склада по id
 * @param id
 */
const handleDoubleClick = (item: IOrderSuppliersItem): void => {
  state.selectedId = item.id;
  if (item.type === EnumOrderSuppliers.stock) {
    state.isShowOrdersModal = true;
  }
};

const handleClickName = (item: IOrderSuppliersItem): void => {
  if (item.type === EnumOrderSuppliers.provider) {
    state.selectedId = item.companyId;
    state.isShowCompanyModal = true;
  }
};
</script>

<style scoped>
th.order-suppliers-table__th {
  --th-horizontal-padding: 2px;
  line-height: 120%;
  height: 66px;
}
.order-suppliers-table__th_number {
  width: 140px;
}

.order-suppliers-table__th_number-bill,
.order-suppliers-table__th_date-create,
.order-suppliers-table__th_sum,
.order-suppliers-table__th_date-coming,
.order-suppliers-table__th_status {
  width: 100px;
}

.order-suppliers-table__th_status {
  width: 104px;
}

.order-suppliers-table__th_name {
  width: 300px;
}

.order-suppliers-table__th,
.order-suppliers-table__td {
  hyphens: auto;
}

.order-suppliers-table__row:nth-child(2n) {
  background-color: var(--blue15);
}

.order-suppliers-table__search {
  max-width: 580px;
}

.order-suppliers-table__td_center {
  text-align: center;
}

.order-suppliers-table__td_link {
  color: var(--blue20);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}
</style>
