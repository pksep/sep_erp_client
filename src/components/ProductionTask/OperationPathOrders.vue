<template>
  <tbody data-tour-id="OperationPathOrders-Orders" :aria-busy="isBusy">
    <template v-for="group in groups" :key="group.key">
      <YTableRow
        class="operation-path-tasks__group-row"
        :data-tour-id="
          group.key === 'stock'
            ? 'OperationPathOrders-Stock'
            : 'OperationPathOrders-Shipments'
        "
      >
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
            {{ group.title }} (<YSkeleton
              v-if="isBusy"
              class="operation-path-orders__total-skeleton"
            /><span v-else data-testid="OperationPathOrders-Stock-Total">{{
              stockQuantity
            }}</span
            >)
          </YTableTd>
        </template>
        <YTableTd v-else colspan="8">{{ group.title }}</YTableTd>
      </YTableRow>
      <OperationPathOrdersSkeleton
        v-if="isBusy"
        :count="skeletonCounts[group.key]"
      />
      <template v-else>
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
            ><YIcon
              aria-hidden="true"
              height="16"
              name="moreVertical"
              width="16"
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
        <YTableRow v-if="!group.rows.length && hasLoaded && !error"
          ><YTableTd colspan="8">Нет связанных заказов</YTableTd></YTableRow
        >
      </template>
    </template>
    <YTableRow v-if="error && !isBusy"
      ><YTableTd colspan="8"
        ><YButton
          data-tour-id="OperationPathOrders-Retry"
          size="little"
          type="outline"
          @click="refresh"
          >Повторить загрузку заказов</YButton
        ></YTableTd
      ></YTableRow
    >
    <Teleport to="body">
      <component
        :is="orderComponent"
        v-if="selectedOrder && orderComponent"
        v-bind="
          selectedOrder.group === 'stock'
            ? { stockOrderId: selectedOrder.orderId }
            : { idShipments: selectedOrder.orderId }
        "
        :open="orderOpen"
        @unmount-close="closeOrder"
        @unmount-end-animation="finishOrderClose"
      />
    </Teleport>
  </tbody>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch
} from 'vue';
import type { Component } from 'vue';
import { EntityTypes, IzdType } from '@pksep/zod-shared';
import useStockOrder from '@/api/stock-order';
import useShipments from '@/api/shipments';
import OperationPathOrdersSkeleton from './OperationPathOrdersSkeleton.vue';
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
const orderOpen = ref(false);
const orderComponent = shallowRef<Component | null>(null);
const { fetchStockOrdersByObjectId } = useStockOrder();
const { fetchGetShipmentItemsByEntity } = useShipments();
const permissions = usePermissionsStore();
const rows = ref<IOperationPathOrderRow[]>([]);
const error = ref(false);
const loading = ref(false);
const hasLoaded = ref(false);
const skeletonCounts = ref<Record<IOperationPathOrderGroup['key'], number>>({
  stock: 2,
  shipment: 2
});

/** Обновление ПЗ и связанных заказов использует единое состояние скелетона. */
const isBusy = computed<boolean>(() => loading.value || Boolean(props.loading));
let requestVersion = 0;

/** Открывает штатную карточку заказа, сохраняя выбранный контекст ПЗ. */
const openOrder = async (row: IOperationPathOrderRow): Promise<void> => {
  const policy =
    row.group === 'stock'
      ? WAREHOUSE_STOCK_ORDERS_VIEW_POLICY
      : SHIPMENT_ORDERS_VIEW_POLICY;
  if (
    selectedOrder.value ||
    !row.orderId ||
    !permissions.canRequirement(policy)
  )
    return;

  selectedOrder.value = row;
  const selection = selectedOrder.value;
  const component =
    row.group === 'stock'
      ? (await import('@/components/Sclad/ModalWorker.vue')).default
      : (await import('@/components/IssueShipment/ModalShipments.vue')).default;
  // Поздняя загрузка модуля не открывает карточку предыдущей сущности.
  if (selectedOrder.value !== selection) return;
  orderComponent.value = component;
  // YModal должен сначала смонтироваться закрытым для штатной анимации выезда.
  await nextTick();
  if (selectedOrder.value === selection) orderOpen.value = true;
};

/** Сохраняет карточку в DOM до окончания штатной анимации закрытия. */
const closeOrder = (): void => {
  orderOpen.value = false;
};

/** Обновляет путь один раз после выезда карточки, сохраняя контекст ПЗ. */
const finishOrderClose = (): void => {
  if (orderOpen.value || !selectedOrder.value) return;
  selectedOrder.value = null;
  orderComponent.value = null;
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

watch(
  isBusy,
  (busy): void => {
    if (!busy) return;
    // Сохраняем размеры обоих разделов до ответа любого из трёх запросов таблицы.
    for (const group of groups.value) {
      skeletonCounts.value[group.key] = hasLoaded.value
        ? Math.max(group.rows.length, 1)
        : 2;
    }
  },
  { immediate: true, flush: 'sync' }
);

/** Суммирует остаток производства по видимым, не удалённым заказам склада. */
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
        // В пути нужен остаток производства; исходный объём сохраняется в карточке ЗС.
        quantity: Math.max(item.count_shipments - item.count_create, 0),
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
  hasLoaded.value = true;
  error.value = results.some(result => result.status === 'rejected');
  loading.value = false;
};

watch(
  () => [props.entityId, props.entityType],
  (): void => {
    rows.value = [];
    hasLoaded.value = false;
    orderOpen.value = false;
    selectedOrder.value = null;
    orderComponent.value = null;
    void refresh();
  },
  { immediate: true }
);

onBeforeUnmount((): void => {
  requestVersion += 1;
  selectedOrder.value = null;
});
defineExpose({ refresh, isLoading: loading });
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

.operation-path-orders__total-skeleton {
  display: inline-block;
  width: 24px;
  height: 14px;
  vertical-align: middle;
}
</style>
