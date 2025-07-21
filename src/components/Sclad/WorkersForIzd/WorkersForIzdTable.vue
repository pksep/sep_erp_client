<template>
  <YTable
    :data-testId="`${props.dataTestid}-Table`"
    class="workers-for-izd-table"
  >
    <template #head>
      <YHeadTableRow
        class="workers-for-izd-table__head-row"
        :data-testId="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_checkbox"
          :data-testId="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testId="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              size="small"
              :data-testId="`${props.dataTestid}-Checkbox`"
              :disabled="isDisabledTotalSelect"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_number"
          :data-testId="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_order-number"
          :data-testId="`${props.dataTestid}-HeadRow-OrderNumber`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_date-order"
          :data-testId="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-made"
          :data-testId="`${props.dataTestid}-HeadRow-CountMade`"
        >
          Кол-во сделанных по заказам
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-shipment"
          :data-testId="`${props.dataTestid}-HeadRow-CountShipment`"
        >
          Кол-во в задании
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in state.orders"
        :key="order.id"
        :data-testId="`${props.dataTestid}-Row-${order.id}`"
        @mousedown="handleChangeSelect(!order.isSelected, order)"
      >
        <YTableTd
          class="workers-for-izd-table__td"
          :data-testId="`${props.dataTestid}-Row-TdCheckbox-${order.id}`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testId="`${props.dataTestid}-Row-TdCheckbox-Wrapper-${order.id}`"
          >
            <YCheckbox
              size="small"
              :model-value="order.isSelected"
              :data-testId="`${props.dataTestid}-Row-TdCheckbox-Wrapper-Checkbox-${order.id}`"
              @change="isSelect => handleChangeSelect(isSelect, order)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testId="`${props.dataTestid}-Row-TdNumber-${order.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td"
          :data-testId="`${props.dataTestid}-Row-TdOrder-${order.id}`"
        >
          {{ order.stockOrder.number_order }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testId="`${props.dataTestid}-Row-TdDate-${order.id}`"
        >
          {{
            order.stockOrder.date_order
              ? dateToFormat(order.stockOrder.date_order)
              : '-'
          }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testId="`${props.dataTestid}-Row-TdCount-${order.id}`"
        >
          {{ order.countCreate }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td"
          :data-testId="`${props.dataTestid}-Row-TdShipment-${order.id}`"
        >
          <YInputNumber
            v-model="order.countShipments"
            class="workers-for-izd-table__input minor"
            size="small"
            is-integer
            :min="order.countCreate"
            :data-testId="`${props.dataTestid}-Row-TdShipment-Input-${order.id}`"
            @update:modelValue="value => unmountChange(order.id, value)"
            @mousedown.stop
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IWorkersForIzdTableEmits,
  IWorkersForIzdTableProps,
  IWorkersForIzdTableWithAction
} from '@/components/Sclad/WorkersForIzd/interface';
import { showMessage } from '@/utils';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'WorkersForIzdTable'
});

const props = defineProps<IWorkersForIzdTableProps>();
const emit = defineEmits<IWorkersForIzdTableEmits>();

const selectedIds = computed(() =>
  state.orders.filter(order => order.isSelected).map(order => order.id)
);

const isDisabledTotalSelect = computed(() => state.orders.length === 0);

const state = reactive<{
  isTotalSelect: boolean;
  orders: IWorkersForIzdTableWithAction[];
}>({
  isTotalSelect: false,
  orders: []
});

const unmountSelect = (): void => emit('unmount-select', selectedIds.value);

const unmountChange = (id: number, value: string): void => {
  const newValue = Number(value);
  if (isNaN(newValue)) return showMessage('', 'Должно быть числом', 'w');

  const order = state.orders.find(order => order.id === id);

  if (newValue < order.countCreate) {
    return showMessage(
      '',
      'Число не может быть меньше уже сделанных по заказу',
      'w'
    );
  }

  emit('unmount-change', id, newValue);
};

watch(
  () => props.orders,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Handles change of total select checkbox state
 * @param {boolean} isSelected - total select checkbox state
 */
const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.orders = state.orders.map(order => ({
    ...order,
    isSelected
  }));

  unmountSelect();
};

/**
 * Change selected state of order and check if all orders are selected
 * @param {boolean} isSelected - selected state of order
 * @param {IWorkersForIzdTableWithAction} order - order data
 */
const handleChangeSelect = (
  isSelected: boolean,
  order: IWorkersForIzdTableWithAction
): void => {
  order.isSelected = isSelected;
  checkAndSetTotalSelect();
  unmountSelect();
};

/**
 * Checks if all orders are selected and sets the total select state.
 * If all orders are selected, sets total select state to true, otherwise to false.
 */
const checkAndSetTotalSelect = (): void => {
  let isSelected = state.orders.length === 0 ? false : true;

  if (isSelected) isSelected = state.orders.every(order => order.isSelected);

  state.isTotalSelect = isSelected;
};

/**
 * Initializes orders state with selected state based on selectedIds.
 * It iterates through props.orders and adds isSelected property to each order
 * based on whether order.id is present in selectedIds. After that, it calls
 * checkAndSetTotalSelect method to set total select state.
 */
const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.orders = props.orders.map(order => ({
    ...order,
    isSelected: oldSelectedIds.includes(order.id)
  }));

  checkAndSetTotalSelect();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.workers-for-izd-table {
}
th.workers-for-izd-table__th {
  line-height: 120%;
  height: 66px;
}

.workers-for-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

.workers-for-izd-table__td {
}

.workers-for-izd-table__input {
  width: 100%;
}

.minor {
}
<<<<<<< HEAD
=======

.workers-for-izd-table {
}
.workers-for-izd-table__head-row {
}

th.workers-for-izd-table__th {
  --th-horizontal-padding: 2px;
  line-height: 120%;
}

.workers-for-izd-table__th_checkbox {
  width: 50px;
}

.workers-for-izd-table__th_number {
  width: 70px;
}

.workers-for-izd-table__th_order-number {
  width: 190px;
}

.workers-for-izd-table__th_date-order {
  width: 100px;
}

.workers-for-izd-table__th_count-made {
  width: 150px;
}

.workers-for-izd-table__th_count-shipment {
  width: 125px;
}

.workers-for-izd-table__wrapper {
}

.workers-for-izd-table__td {
}

.workers-for-izd-table__input {
}
>>>>>>> canary
</style>
