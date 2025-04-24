<template>
  <div class="deficiz-izd-filter-table">
    <div class="deficiz-izd-filter-table__filters"></div>
    <OrderFilterTable
      class="deficiz-izd-filter-table__table"
      :items
      is-show-vertical-scroll
      @unmount-search="unmountSearch"
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import { IOrderFilterTableItem } from '@/UI/OrderFilterTable/interface';
import OrderFilterTable from '@/UI/OrderFilterTable/OrderFilterTable.vue';
import { computed, reactive } from 'vue';

const items = computed<IOrderFilterTableItem[]>(() =>
  state.orders.map(order => ({
    id: order.id,
    name: order.name,
    urgentDate: order.urgentDate,
    planeDate: order.planeDate,
    productName: order.productName,
    buyerName: order.buyerName
  }))
);

const state = reactive<{
  orders: IOrderFilterTableItem[];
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
    },
    {
      id: 6,
      name: 'Заказ 6',
      urgentDate: '2023-10-06',
      planeDate: '2023-10-10'
    },
    {
      id: 7,
      name: 'Заказ 7',
      urgentDate: '2023-10-07',
      planeDate: '2023-10-11'
    },
    {
      id: 8,
      name: 'Заказ 8',
      urgentDate: '2023-10-08',
      planeDate: '2023-10-12'
    },
    {
      id: 9,
      name: 'Заказ 9',
      urgentDate: '2023-10-09',
      planeDate: '2023-10-13'
    },
    {
      id: 10,
      name: 'Заказ 10',
      urgentDate: '2023-10-10',
      planeDate: '2023-10-14'
    },
    {
      id: 11,
      name: 'Заказ 11',
      urgentDate: '2023-10-11',
      planeDate: '2023-10-15'
    },
    {
      id: 12,
      name: 'Заказ 12',
      urgentDate: '2023-10-12',
      planeDate: '2023-10-16'
    },
    {
      id: 13,
      name: 'Заказ 13',
      urgentDate: '2023-10-13',
      planeDate: '2023-10-17'
    },
    {
      id: 14,
      name: 'Заказ 14',
      urgentDate: '2023-10-14',
      planeDate: '2023-10-18'
    },
    {
      id: 15,
      name: 'Заказ 15',
      urgentDate: '2023-10-15',
      planeDate: '2023-10-19'
    },
    {
      id: 16,
      name: 'Заказ 16',
      urgentDate: '2023-10-16',
      planeDate: '2023-10-20'
    },
    {
      id: 17,
      name: 'Заказ 17',
      urgentDate: '2023-10-17',
      planeDate: '2023-10-21'
    },
    {
      id: 18,
      name: 'Заказ 18',
      urgentDate: '2023-10-18',
      planeDate: '2023-10-22'
    },
    {
      id: 19,
      name: 'Заказ 19',
      urgentDate: '2023-10-19',
      planeDate: '2023-10-23'
    },
    {
      id: 20,
      name: 'Заказ 20',
      urgentDate: '2023-10-20',
      planeDate: '2023-10-24'
    },
    {
      id: 21,
      name: 'Заказ 21',
      urgentDate: '2023-10-21',
      planeDate: '2023-10-25'
    },
    {
      id: 22,
      name: 'Заказ 22',
      urgentDate: '2023-10-22',
      planeDate: '2023-10-26'
    },
    {
      id: 23,
      name: 'Заказ 23',
      urgentDate: '2023-10-23',
      planeDate: '2023-10-27'
    },
    {
      id: 24,
      name: 'Заказ 24',
      urgentDate: '2023-10-24',
      planeDate: '2023-10-28'
    }
  ]
});

const unmountSearch = (search: string): void => {
  console.log(search);
};

const unmountSelect = (selectIds: number[] | null): void => {
  console.log(selectIds);
};
</script>

<style scoped>
.deficiz-izd-filter-table {
  height: var(--deificiz-izd-filter-table-height, 100vh);
}
.deficiz-izd-filter-table__filters {
}

.deficiz-izd-filter-table__table {
  --table-body-max-height: calc(
    var(--deificiz-izd-filter-table-height) - 120px
  );
}
</style>
