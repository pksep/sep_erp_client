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
        placeholder="Поиск по номеру зака и наименованию"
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
            @dblclick="handleDoubleClick(item.id)"
          >
            <YTableTd class="order-suppliers-table__td">
              {{ item.numberOrder }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
              {{ item.dateCreation }}
            </YTableTd>

            <YTableTd class="order-suppliers-table__td">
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
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import {
  IOrderSuppliersItem,
  IOrderSuppliersTableEmit
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import OrderSuppliersTooltip from '@/components/Sclad/OrderSuppliers/OrderSuppliersTooltip.vue';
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
}>({
  selectedId: null,
  isShowOrdersModal: false
});

/**
 * Обрабатывает закрытие модального окна
 */
const unmountCloseModal = (): void => {
  state.isShowOrdersModal = false;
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
const unmountDeleteStockOrder = (id: number): void =>
  emit('unmount-delete-stock-order', id);

/**
 * Обрабатывает двойной клик.
 * Открывает модальное окно заказа по id
 * @param id
 */
const handleDoubleClick = (id: number): void => {
  state.selectedId = id;
  if (state.selectedId) state.isShowOrdersModal = true;
};
</script>

<style scoped>
th.order-suppliers-table__th {
  --th-horizontal-padding: 2px;
  line-height: 100%;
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

.order-suppliers-table__th_name {
  width: 574px;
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
