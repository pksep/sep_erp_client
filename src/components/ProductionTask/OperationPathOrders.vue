<template>
  <tbody data-tour-id="OperationPathOrders-Orders">
    <template v-for="group in groups" :key="group.key">
      <YTableRow class="operation-path-tasks__group-row">
        <template v-if="group.key === 'stock'">
          <YTableTd class="operation-path-tasks__control">
            <YCheckbox
              aria-label="Общий производственный путь по заказам склада"
              data-testid="OperationPathOrders-Stock-Select"
              size="small"
              :model-value="!productionTaskId"
              @click.prevent="emit('unmount-select-stock')"
            />
          </YTableTd>
          <YTableTd colspan="7">
            {{ group.title }} (<span
              data-testid="OperationPathOrders-Stock-Total"
              >{{ stockQuantity }}</span
            >)
          </YTableTd>
        </template>
        <YTableTd v-else colspan="8">{{ group.title }}</YTableTd>
      </YTableRow>
      <YTableRow
        v-for="row in group.rows"
        :key="row.key"
        class="operation-path-orders__row"
        :data-testid="row.key"
      >
        <YTableTd
          aria-disabled="true"
          class="operation-path-tasks__control operation-path-orders__disabled"
          ><YCheckbox size="small" disabled :aria-label="row.label"
        /></YTableTd>
        <YTableTd
          aria-disabled="true"
          class="operation-path-tasks__control operation-path-orders__disabled"
          ><YIcon aria-hidden="true" name="move"
        /></YTableTd>
        <YTableTd
          aria-disabled="true"
          class="operation-path-tasks__control operation-path-orders__disabled"
          ><YIcon aria-hidden="true" height="16" name="moreVertical" width="16"
        /></YTableTd>
        <YTableTd>
          <button
            v-if="row.orderId"
            class="operation-path-orders__number link"
            type="button"
            @click.stop="openOrder(row)"
          >
            {{ row.label }}
          </button>
          <template v-else>{{ row.label }}</template>
        </YTableTd>
        <YTableTd>{{ getLocalDate(row.createdAt) }}</YTableTd>
        <YTableTd>{{ getLocalDateAndTime(row.date, true) }}</YTableTd>
        <YTableTd>{{ row.quantity }}</YTableTd>
        <YTableTd
          ><span
            class="operation-path-tasks__status"
            :class="
              row.ready
                ? 'operation-path-tasks__status--ready'
                : 'operation-path-tasks__status--not-ready'
            "
            >{{ row.ready ? 'Готово' : 'Не готово' }}</span
          ></YTableTd
        >
      </YTableRow>
      <YTableRow v-if="!group.rows.length && !loading && !error"
        ><YTableTd colspan="8">Нет связанных заказов</YTableTd></YTableRow
      >
    </template>
    <YTableRow v-if="error"
      ><YTableTd colspan="8"
        ><YButton size="little" type="outline" @click="refresh"
          >Повторить загрузку заказов</YButton
        ></YTableTd
      ></YTableRow
    >
    <YTableRow v-if="loading"
      ><YTableTd colspan="8"><MiniLoader /></YTableTd
    ></YTableRow>
    <Teleport to="body">
      <ModalWorker
        v-if="selectedOrder?.group === 'stock'"
        open
        :stock-order-id="selectedOrder.orderId"
        @unmount-close="closeOrder"
      />
      <ModalShipments
        v-if="selectedOrder?.group === 'shipment'"
        open
        :id-shipments="selectedOrder.orderId"
        @unmount-close="closeOrder"
      />
    </Teleport>
  </tbody>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  onBeforeUnmount,
  ref,
  watch
} from 'vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import useStockOrder from '@/api/stock-order';
import useShipments from '@/api/shipments';
import MiniLoader from '@/UI/MiniLoader.vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  WAREHOUSE_STOCK_ORDERS_VIEW_POLICY,
  SHIPMENT_ORDERS_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import type {
  IOperationPathOrdersProps,
  IOperationPathOrderRow,
  IOperationPathOrderGroup,
  IOperationPathOrdersEmit
} from './interface/operation-path-orders';

const props = defineProps<IOperationPathOrdersProps>();
const emit = defineEmits<IOperationPathOrdersEmit>();
const selectedOrder = ref<IOperationPathOrderRow | null>(null);
const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const { fetchStockOrdersByObjectId } = useStockOrder();
const { fetchGetShipmentItemsByEntity } = useShipments();
const permissions = usePermissionsStore();
const rows = ref<IOperationPathOrderRow[]>([]);
const error = ref(false);
const loading = ref(false);
let requestVersion = 0;

/** Открывает штатную карточку заказа, сохраняя выбранный контекст ПЗ. */
const openOrder = (row: IOperationPathOrderRow): void => {
  const policy =
    row.group === 'stock'
      ? WAREHOUSE_STOCK_ORDERS_VIEW_POLICY
      : SHIPMENT_ORDERS_VIEW_POLICY;
  if (!row.orderId || !permissions.canRequirement(policy)) return;

  selectedOrder.value = row;
};

/** После закрытия карточки перечитывает связанные данные пути через владельца таблицы. */
const closeOrder = (): void => {
  selectedOrder.value = null;
  emit('unmount-refresh');
};

/** Группы используют общие колонки ПЗ и прежние права просмотра заказов. */
const groups = computed<IOperationPathOrderGroup[]>(() =>
  [
    {
      key: 'stock' as const,
      title: 'Заказы склада',
      allowed: permissions.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY)
    },
    {
      key: 'shipment' as const,
      title: 'Заказы покупателей',
      allowed: permissions.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)
    }
  ]
    .filter(group => group.allowed)
    .map(group => ({
      ...group,
      rows: rows.value.filter(row => row.group === group.key)
    }))
);

/** Суммирует заказанное количество только видимых, не удалённых заказов склада. */
const stockQuantity = computed<number>(() =>
  rows.value.reduce(
    (total, row) => total + (row.group === 'stock' ? row.quantity : 0),
    0
  )
);

/** Читает фактическую готовность теми же запросами, что вкладки списка заказов. */
const refresh = async (): Promise<void> => {
  const version = ++requestVersion;
  const entityId = props.entityId;
  const entityType =
    props.entityType === EntityTypes.product
      ? IzdType.product
      : props.entityType === EntityTypes.cbed
        ? IzdType.cbed
        : IzdType.detal;
  loading.value = true;
  error.value = false;

  // Ошибка одного раздела не скрывает доступные данные второго.
  const results = await Promise.allSettled([
    permissions.canRequirement(WAREHOUSE_STOCK_ORDERS_VIEW_POLICY)
      ? fetchStockOrdersByObjectId(entityId, entityType)
      : Promise.resolve([]),
    permissions.canRequirement(SHIPMENT_ORDERS_VIEW_POLICY)
      ? fetchGetShipmentItemsByEntity({
          entityId,
          entityType,
          childId: entityId,
          childType: entityType
        })
      : Promise.resolve([])
  ]);
  if (version !== requestVersion) return;

  const [stock, shipments] = results;
  const nextRows: IOperationPathOrderRow[] = [];
  if (stock.status === 'fulfilled') {
    for (const item of stock.value) {
      if (item.stock_order?.ban) continue;
      nextRows.push({
        key: `OperationPathOrders-Stock-${item.id}`,
        orderId: item.stock_order?.id || null,
        group: 'stock',
        label: String(
          item.stock_order?.number_order || item.stock_order?.id || '—'
        ),
        createdAt: item.stock_order?.date_order || null,
        date: item.warehouse_readiness_date,
        quantity: item.count_shipments,
        ready: item.count_create >= item.count_shipments
      });
    }
  }
  if (shipments.status === 'fulfilled') {
    for (const [index, item] of shipments.value.entries()) {
      // API возвращает нехватку отрицательным числом, как в карточке заказов.
      nextRows.push({
        key: `OperationPathOrders-Shipment-${item.id ?? index}`,
        orderId: typeof item.id === 'number' ? item.id : null,
        group: 'shipment',
        label: item.shipmentNumber || '—',
        createdAt: item.shipmentOrderDate,
        date: item.requiredReadinessTime,
        quantity: item.needForOrder,
        ready: item.deficitForOrder >= 0
      });
    }
  }

  rows.value = nextRows;
  error.value = results.some(result => result.status === 'rejected');
  loading.value = false;
};

watch(
  () => [props.entityId, props.entityType],
  (): void => {
    rows.value = [];
    selectedOrder.value = null;
    void refresh();
  },
  { immediate: true }
);

onBeforeUnmount((): void => {
  requestVersion += 1;
});
defineExpose({ refresh });
</script>

<style scoped>
.operation-path-orders__row {
  --cursor: default;
}
.operation-path-orders__disabled {
  color: var(--text-disabled);
  cursor: default;
  pointer-events: none;
  user-select: none;
}
.operation-path-orders__disabled :deep(*) {
  pointer-events: none;
}
.operation-path-orders__disabled > :deep(*) {
  opacity: 0.5;
}
.operation-path-orders__number {
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
}
</style>
