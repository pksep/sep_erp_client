<template>
  <YTable
    class="workers-for-izd-table"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRow
        class="workers-for-izd-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_checkbox"
          data-tour-id="WorkersForIzdTable-Column-Stolbec1-1"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              v-permission-disabled="props.archivePermission"
              size="small"
              :data-testid="`${props.dataTestid}-Checkbox`"
              :disabled="isDisabledTotalSelect"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_number"
          data-tour-id="WorkersForIzdTable-Column-Element-2"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_order-number"
          data-tour-id="WorkersForIzdTable-Column-Zakaza-3"
          :data-testid="`${props.dataTestid}-HeadRow-OrderNumber`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_date-order"
          data-tour-id="WorkersForIzdTable-Column-DataZakaza-4"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_date-warehouse-ready"
          data-tour-id="WorkersForIzdTable-Column-DataPlanovoiGotovnostiSklada-5"
          :data-testid="`${props.dataTestid}-HeadRow-WarehouseReady`"
        >
          Дата требуемой готовности склада
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-made"
          data-tour-id="WorkersForIzdTable-Column-Zakazano-6"
          :data-testid="`${props.dataTestid}-HeadRow-CountMade`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="workers-for-izd-table__th workers-for-izd-table__th_count-shipment"
          data-tour-id="WorkersForIzdTable-Column-KolVoVZadanii-7"
          :data-testid="`${props.dataTestid}-HeadRow-CountShipment`"
        >
          Кол-во в задании
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(order, idx) in state.orders"
        :key="order.id"
        :data-testid="`${props.dataTestid}-Row-${order.id}`"
        @mousedown="handleChangeSelect(!order.isSelected, order)"
      >
        <!-- Чекбокс -->
        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdCheckbox-${order.id}`"
        >
          <div
            class="workers-for-izd-table__wrapper"
            :data-testid="`${props.dataTestid}-Row-TdCheckbox-Wrapper-${order.id}`"
          >
            <YCheckbox
              v-permission-disabled="props.archivePermission"
              size="small"
              :data-testid="`${props.dataTestid}-Row-TdCheckbox-Wrapper-Checkbox-${order.id}`"
              :model-value="order.isSelected"
              @change="isSelect => handleChangeSelect(isSelect, order)"
              @mousedown.stop
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdNumber-${order.id}`"
        >
          {{ idx + 1 }}
        </YTableTd>

        <!-- № заказа -->
        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdOrder-${order.id}`"
        >
          {{ order.stockOrder.number_order }}
        </YTableTd>

        <!-- Дата заказа -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdDate-${order.id}`"
        >
          {{ getLocalDate(order.stockOrder.date_order, '-') }}
        </YTableTd>

        <!-- Дата заказа -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdWarehouseReady-${order.id}`"
          @mousedown.stop
        >
          <div class="workers-for-izd-table__wrapper">
            <ProductionReadinessCalendar
              v-permission-disabled="props.updatePermission"
              is-select-time
              :set-date="order.wearehouseReadinessDate"
              @change="
                value => unmountChangeWarehouseReadinessDate(value, order.id)
              "
            />
          </div>
        </YTableTd>

        <!-- Заказано -->
        <YTableTd
          class="workers-for-izd-table__td center"
          :data-testid="`${props.dataTestid}-Row-TdCount-${order.id}`"
        >
          {{ order.countShipments - order.countCreate }}
        </YTableTd>

        <YTableTd
          class="workers-for-izd-table__td"
          :data-testid="`${props.dataTestid}-Row-TdShipment-${order.id}`"
        >
          <YInputNumber
            v-model="order.ordered"
            v-permission-disabled="props.updatePermission"
            class="workers-for-izd-table__input minor"
            size="small"
            is-integer
            :data-testid="`${props.dataTestid}-Row-TdShipment-Input-${order.id}`"
            :min="1"
            @mousedown.stop
            @update:modelValue="value => unmountChange(order.id, value)"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import {
  IWorkersForIzdTableEmits,
  IWorkersForIzdTableProps,
  IWorkersForIzdTableWithAction
} from '@/components/Sclad/WorkersForIzd/interface';
import { showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { usePermissionsStore } from '@/stores/permissions';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'WorkersForIzdTable'
});

const props = defineProps<IWorkersForIzdTableProps>();
const emit = defineEmits<IWorkersForIzdTableEmits>();
const permissionsStore = usePermissionsStore();

/** Разрешено ли архивирование строк текущего складского раздела. */
const canArchive = computed(() =>
  Boolean(
    props.archivePermission &&
      permissionsStore.canRequirement(props.archivePermission)
  )
);

/** Разрешено ли изменение строк текущего складского раздела. */
const canUpdate = computed(() =>
  Boolean(
    props.updatePermission &&
      permissionsStore.canRequirement(props.updatePermission)
  )
);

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
  // Изменение количества не выполняется при программном обходе UI-запрета.
  if (!canUpdate.value) return;

  const newValue = Number(value);
  if (isNaN(newValue)) return showMessage('', 'Должно быть числом', 'w');

  emit('unmount-change', id, newValue);
};

const unmountChangeWarehouseReadinessDate = (
  value: Date | null,
  id: number
): void => {
  // Изменение даты не выполняется при программном обходе UI-запрета.
  if (!canUpdate.value) return;

  emit('unmount-change-warehouse-readiness-date', id, value);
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
  // Запрещённое архивирование не должно менять локальный выбор строк.
  if (!canArchive.value) return;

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
  // Клик по строке не обходит disabled-состояние архивных чекбоксов.
  if (!canArchive.value) return;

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

  state.orders = props.orders
    .map(order => ({
      ...order,
      isSelected: oldSelectedIds.includes(order.id)
    }))
    .sort((a, b) => {
      const aDate = a.wearehouseReadinessDate
        ? new Date(a.wearehouseReadinessDate).getTime()
        : Infinity;

      const bDate = b.wearehouseReadinessDate
        ? new Date(b.wearehouseReadinessDate).getTime()
        : Infinity;

      return aDate - bDate;
    });

  checkAndSetTotalSelect();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.workers-for-izd-table__th {
  height: 66px;
}

.workers-for-izd-table__wrapper {
  display: flex;
  justify-content: center;
}

.workers-for-izd-table__input {
  width: 100%;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.workers-for-izd-table__th_checkbox {
  width: 26px;
}

.workers-for-izd-table__th_number {
  width: 40px;
}

.workers-for-izd-table__th_order-number {
  width: 100px;
}

.workers-for-izd-table__th_date-order {
  width: 90px;
}

.workers-for-izd-table__th_count-made {
  width: 80px;
}

.workers-for-izd-table__th_count-shipment {
  width: 85px;
}

.workers-for-izd-table__th_date-warehouse-ready {
  width: 270px;
}
</style>
