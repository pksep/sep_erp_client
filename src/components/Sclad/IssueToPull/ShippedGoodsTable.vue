<template>
  <YTable class="shipped-goods-table">
    <template #head>
      <YHeadTableRow class="shipped-goods-table__head-row">
        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_number"
        >
          № Заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_articule"
        >
          Артикул заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-order"
        >
          Наименование заказа / подзаказа
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-product"
        >
          Наименование изделия
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped"
        >
          Отгружено по этой отгрузке
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped-total"
        >
          Отгружено всего
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_remaining"
        >
          Оставшееся кол-во
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_shipped-date"
        >
          Дата фактической отгрузки
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-collector"
        >
          ФИО сборщика
        </YTableTh>

        <YTableTh
          class="shipped-goods-table__th shipped-goods-table__th_name-controller"
        >
          ФИО контроль
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="items.length">
        <YTableRow
          v-for="item in items"
          :key="item.id"
          class="shipped-goods-table__row"
        >
          <!-- № Заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.numberOrder }}
          </YTableTd>

          <!-- Артикул заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование заказа / подзаказа -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.nameOrder }}
          </YTableTd>

          <!-- Наименование изделия -->
          <YTableTd
            class="shipped-goods-table__td link"
            @click="handleClickName(item.productId)"
          >
            <TableNameCell
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.nameProduct }}
            </TableNameCell>
          </YTableTd>

          <!-- Отгружено по этой отгрузке -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.shippedByCurrentShipments }}
          </YTableTd>

          <!-- Отгружено всего -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.totalShipped }}
          </YTableTd>

          <!-- Оставшееся кол-во -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.remaining }}
          </YTableTd>

          <!-- Дата фактической отгрузки -->
          <YTableTd class="shipped-goods-table__td center">
            {{ item.dateFactShipment }}
          </YTableTd>

          <!-- ФИО сборщика -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.nameCollector }}
          </YTableTd>

          <!-- ФИО контроль -->
          <YTableTd class="shipped-goods-table__td">
            {{ item.nameController }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-else class="shipped-goods-table__row">
        <YTableTd class="shipped-goods-table__td center" colspan="10">
          Нет данных
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :open="state.isShowProductModal"
          :id="state.selectedProductId"
          @unmount="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { IShippedGoodsTableProps } from '@/components/Sclad/IssueToPull/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { reactive } from 'vue';

defineOptions({
  name: 'ShippedGoodsTable'
});

defineProps<IShippedGoodsTableProps>();

const state = reactive<{
  isShowProductModal: boolean;
  selectedProductId: number | null;
}>({
  isShowProductModal: false,
  selectedProductId: null
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.selectedProductId = null;
};

const handleClickName = (id: number): void => {
  state.selectedProductId = id;
  state.isShowProductModal = true;
};
</script>

<style scoped>
.shipped-goods-table {
}
.shipped-goods-table__head-row {
}

th.shipped-goods-table__th {
  height: 66px;
  line-height: 100%;
}
.shipped-goods-table__th_number,
.shipped-goods-table__th_articule {
  width: 150px;
}

.shipped-goods-table__th_name-order,
.shipped-goods-table__th_name-product {
  width: 200px;
}

.shipped-goods-table__th_shipped {
  width: 130px;
}

.shipped-goods-table__th_shipped-total {
  width: 100px;
}

.shipped-goods-table__th_remaining,
.shipped-goods-table__th_shipped-date {
  width: 120px;
}

.shipped-goods-table__th_name-collector,
.shipped-goods-table__th_name-controller {
  width: 214px;
}

.shipped-goods-table__row {
}

.shipped-goods-table__td {
}
</style>
