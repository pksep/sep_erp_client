<template>
  <YTable class="order-suppliers-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="order-suppliers-table__head-row">
        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number"
        >
          № Заказа
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-create"
        >
          Дата создания
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_name"
        >
          Наименование поставщика
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_number-bill"
        >
          № счета и дата
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_sum"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_date-coming"
        >
          Дата прихода
        </YTableTh>

        <YTableTh
          class="order-suppliers-table__th order-suppliers-table__th_status"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="order-suppliers-table__search"
        placeholder="Поиск по номеру заказа и наименованию"
        show-history
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <OrderSuppliersTooltip
        v-for="item in items"
        :key="item.id"
        :items="item.tooltips"
      >
        <template #default="{ handleMouseLeave, handleMouseEnter }">
          <YTableRow
            class="order-suppliers-table__row"
            @mouseenter="handleMouseEnter"
            @mouseleave="handleMouseLeave"
            @dblclick="handleDoubleClick(item)"
          >
            <YTableTd class="order-suppliers-table__td">
              {{ item.numberOrder }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
              {{ item.dateCreation }}
            </YTableTd>

            <YTableTd
              class="order-suppliers-table__td"
              :class="{ link: item.type === EnumOrderSuppliers.provider }"
              @click="handleClickName(item)"
            >
              {{ item.name }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
              {{ item.numberBill }}
            </YTableTd>

            <YTableTd
              class="order-suppliers-table__td order-suppliers-table__td_center"
            >
              {{ item.sum }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
              {{ item.dateArrival }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
              <YBadges
                class="order-suppliers-table__badges"
                disabled
                :type="item.badgesStatus"
                :text="item.status"
              />
            </YTableTd>
          </YTableRow>
        </template>
      </OrderSuppliersTooltip>

      <Teleport to="body">
        <ModalWorker
          :open="state.isShowOrdersModal"
          :stock-order-id="state.selectedId"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
        />

        <ModalCompany
          v-if="state.isShowCompanyModal"
          :id="state.selectedId"
          :key="state.ketCompany"
          view-only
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
import { random } from 'lodash';
import { reactive } from 'vue';

defineOptions({
  name: 'OrderSuppliersTable'
});

defineProps<{
  items: IOrderSuppliersItem[];
}>();

const emit = defineEmits<IOrderSuppliersTableEmit>();

const state = reactive<{
  selectedId: number | null;
  isShowOrdersModal: boolean;
  isShowCompanyModal: boolean;
  ketCompany: number | null;
}>({
  selectedId: null,
  isShowOrdersModal: false,
  isShowCompanyModal: false,
  ketCompany: null
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountCloseModal = (): void => {
  state.isShowOrdersModal = false;
  state.isShowCompanyModal = false;
  state.ketCompany = null;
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
    state.ketCompany = random(1, 999);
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
  width: 570px;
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
