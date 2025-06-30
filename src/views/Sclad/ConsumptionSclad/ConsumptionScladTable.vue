<template>
  <YTable class="consumption-sclad-table">
    <template #colspan>
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_date"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_base"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_popover"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number-order"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_type"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_name"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_count"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_customer"
      />
    </template>

    <template #head>
      <YHeadTableRow class="consumption-sclad-table__head-row">
        <YTableTh class="consumption-sclad-table__th" colspan="3">
          Накладные
        </YTableTh>

        <YTableTh class="consumption-sclad-table__th" colspan="6">
          Информация о заказе
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="consumption-sclad-table__head-row consumption-sclad-table__head-row_second"
      >
        <YTableTh class="consumption-sclad-table__th"> № </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Дата </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Основание </YTableTh>

        <YTableTh class="consumption-sclad-table__th" />

        <YTableTh class="consumption-sclad-table__th"> № заказа </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Тип сущности </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Наименование </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Кол-во </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Заказчик </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch class="consumption-sclad-table__search" />
    </template>

    <template #body>
      <template v-for="(order, idx) in state.orders" :key="order.id">
        <YTableRow
          class="consumption-sclad-table__row consumption-sclad-table__row_waybill"
        >
          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td center"
          >
            {{ idx + 1 }}
          </YTableTd>

          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td center"
          >
            05.03.25
          </YTableTd>

          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td link"
          >
            {{ order.base }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="item in order.items"
          :key="item.entityId"
          class="consumption-sclad-table__row consumption-sclad-table__row_order"
        >
          <YTableTd class="consumption-sclad-table__td">
            <div class="consumption-sclad-table__wrapper">
              <YPopover
                :options="item.popover"
                tooltip="Комплектация"
                class="consumption-sclad-table__popover"
              />
            </div>
          </YTableTd>

          <YTableTd class="consumption-sclad-table__td"> № 24-2707/1 </YTableTd>

          <YTableTd class="consumption-sclad-table__td center"> Д </YTableTd>

          <YTableTd class="consumption-sclad-table__td link"> Текст </YTableTd>

          <YTableTd class="consumption-sclad-table__td center"> 1 </YTableTd>

          <YTableTd class="consumption-sclad-table__td center">
            Lorem ipsum
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableEmit } from '@/UI/interfaces/interfaces';
import {
  IConsumptionItem,
  IConsumptionOrder,
  IConsumptionScladTableProps,
  IConsumptionTableOrder
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ConsumptionScladTable'
});
const props = defineProps<IConsumptionScladTableProps>();
defineEmits<ITableEmit>();

const state = reactive<{
  orders: IConsumptionTableOrder[];
}>({
  orders: []
});

watch(
  () => props.orders,
  () => {
    init();
  }
);

const init = (): void => {
  state.orders = getTableOrders(props.orders);
};

const getTableOrders = (
  orders: IConsumptionOrder[]
): IConsumptionTableOrder[] =>
  orders.map(order => {
    const items = order.items.map<
      IConsumptionItem & { popover: IPopoverOption[] }
    >(item => ({
      ...item,
      popover: [
        {
          value: 'Комплектация',
          function: () => {
            console.log('Открываю комплектацию', item.entityId);
          }
        }
      ]
    }));

    return {
      ...order,
      items
    };
  });
onMounted(() => {
  init();
});
</script>

<style scoped>
.consumption-sclad-table {
}
.consumption-sclad-table__head-row {
  --th-vertical-padding: 1px;
}

.consumption-sclad-table__head-row_second {
  color: var(--blue1);
  --th-vertical-padding: 10.5px;
}

.consumption-sclad-table__th {
}
.consumption-sclad-table__col_number {
  width: 65px;
}

.consumption-sclad-table__col_date,
.consumption-sclad-table__col_type,
.consumption-sclad-table__col_count {
  width: 115px;
}

.consumption-sclad-table__col_base {
  width: 350px;
}

.consumption-sclad-table__col_popover {
  width: 28px;
}

.consumption-sclad-table__col_number-order {
  width: 125px;
}

.consumption-sclad-table__col_name {
  width: 500px;
}

.consumption-sclad-table__col_customer {
  width: 200px;
}

.consumption-sclad-table__search {
  max-width: 655px;
}

.consumption-sclad-table__row {
}

.consumption-sclad-table__row:nth-child(2) .consumption-sclad-table__td {
  border-top: 0.5px solid transparent;
}

.consumption-sclad-table__row:nth-last-child(2) .consumption-sclad-table__td {
  border-bottom: 0.5px solid var(--border-grey);
}

.consumption-sclad-table__row .consumption-sclad-table__td:first-child {
  border-left: 0.5px solid var(--border-grey);
}
.consumption-sclad-table__row_complit .consumption-sclad-table__td:first-child {
  border-left: none;
}

.consumption-sclad-table__row_waybill {
}

.consumption-sclad-table__row_order {
}

.consumption-sclad-table__td {
}

.consumption-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.consumption-sclad-table__popover {
}
</style>
