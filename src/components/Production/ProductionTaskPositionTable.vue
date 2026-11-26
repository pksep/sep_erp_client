<template>
  <YTable
    ref="dragTable"
    class="production-task-position-table"
    :class="{
      'production-queue-drag-enabled': !props.readonly || props.readonlyReorder
    }"
  >
    <template #head>
      <YHeadTableRow class="production-task-position-table__head-row">
        <YTableTh
          v-if="!props.readonly || props.readonlyReorder"
          class="production-task-position-table__th production-task-position-table__th_draggable"
        />

        <YTableTh
          v-if="!props.readonly || props.showReadonlyActions"
          class="production-task-position-table__th production-task-position-table__th_popover"
        />

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_designation"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_number-order"
        >
          № заказа покупателя
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_date-shipment"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_ordered"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_planned-by-production-task"
        >
          Запланировано по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_access-count"
        >
          Доступно к планированию по ПЗ
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_deficit"
        >
          Дефицит
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          Время изготовления 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_my-quantity"
        >
          СВОЕ <br />
          кол-во
        </YTableTh>

        <YTableTh
          v-if="props.allowSplit"
          class="production-task-position-table__th production-task-position-table__th_transferable"
        >
          <YTooltip
            class="production-task-position-table__tooltip"
            hint="Количество, доступное для разделения ПЗ"
            position="top-center"
          >
            Можно разделить ПЗ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_time-to-production"
        >
          <YTooltip
            class="production-task-position-table__tooltip"
            hint="Время изготовления СВОЕго ч/мин"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-TimeToProductionMyQuantity-Tooltip`"
          >
            Время изготовления СВОЕго ч/мин
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body-group>
      <Draggable
        v-bind="productionQueueDragOptions"
        handle=".production-task-position-table__td_draggable"
        item-key="id"
        tag="tbody"
        :disabled="props.readonly && !props.readonlyReorder"
        :list="state.items"
        @change="handleMovedPosition"
        @end="stopQueueDrag"
        @start="startQueueDrag"
        @unchoose="stopQueueDrag"
      >
        <template #item="{ element: entity, index: idx }">
          <YTableRow class="production-task-position-table__row">
            <!-- Перетаскивание -->
            <YTableTd
              v-if="!props.readonly || props.readonlyReorder"
              :class="{
                'production-task-position-table__td': true,
                'drag-handle_active': !props.readonly || props.readonlyReorder,
                'production-task-position-table__td_draggable':
                  !props.readonly || props.readonlyReorder
              }"
            >
              <div class="production-task-position-table__wrapper">
                <YIcon
                  v-if="!props.readonly || props.readonlyReorder"
                  color="var(--text-light-color)"
                  name="move"
                />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              v-if="!props.readonly || props.showReadonlyActions"
              class="production-task-position-table__td"
              @click.stop="togglePopover(entity.id, $event)"
            >
              <div class="production-task-position-table__wrapper">
                <ActionPopover
                  v-if="entity.popover.length"
                  class="production-task-position-table__popover"
                  tooltip="Список заказов и др."
                  :is-show="statePopover.popoverOpen[entity.id]"
                  :options="entity.popover"
                  @click.stop="togglePopover(entity.id, $event)"
                  @close="closePopover(entity.id)"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd class="production-task-position-table__td center">
              {{ idx + 1 }}
            </YTableTd>

            <!-- Изображение -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <TableImage
                  class="production-task-position-table__image"
                  :ava-alt="entity.name"
                  :ava-path="entity.image"
                />
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd class="production-task-position-table__td">
              {{ entity.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(entity.entityType)
              "
              class="production-task-position-table__td production-task-position-table__td_name link"
              @click="handleClickName(entity)"
            >
              <div class="production-task-position-table__name-wrapper">
                <TableNameCell
                  :attention="entity.attention"
                  :description="entity.description"
                  :discontinued="entity.discontinued"
                  :footer-data-testid="`${dataTestid}-Row${entity.id}-NameFooter`"
                  :is-ordered-by-stock-order="entity.isOrderedByStockOrder"
                  :is-show-readness="true"
                  :operations="entity.operations"
                  :readness="entity.readness"
                  @unmount-click-operation="handleOpenOperation(entity)"
                >
                  {{ entity.name }}
                </TableNameCell>
              </div>
            </YTableTd>

            <!-- № заказа покупателя -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.numberOrder }}
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.dateShipment }}
            </YTableTd>

            <!-- Заказано -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.ordered }}
            </YTableTd>

            <!-- Запланировано по ПЗ -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.planedByProductionTask }}
            </YTableTd>

            <!-- Доступ к планированию по ПЗ -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.accessPlaned }}
            </YTableTd>

            <!-- Дефицит -->
            <YTableTd
              v-number-colored
              class="production-task-position-table__td center"
            >
              {{ entity.deficit }}
            </YTableTd>

            <!-- Время изготовления 1 шт ч/мин -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.timeToProduction }}
            </YTableTd>

            <!-- СВОЕ кол-во -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <YInputNumber
                  v-if="!props.readonly"
                  v-model="entity.myQuantity"
                  class="production-task-position-table__input minor"
                  size="small"
                  is-integer
                  :max="
                    Math.min(
                      entity.ordered,
                      entity.initialMyQuantity + entity.accessPlaned
                    )
                  "
                  :min="1"
                  @update:modelValue="
                    value => handleInputQuantity(entity.id, value)
                  "
                />
                <span v-else>{{ entity.myQuantity }}</span>
              </div>
            </YTableTd>

            <!-- Доступное для разделения невыполненное количество -->
            <YTableTd
              v-if="props.allowSplit"
              class="production-task-position-table__td center"
            >
              {{ getTransferableQuantity(entity) }}
            </YTableTd>

            <!-- Время изготовления СВОЕго ч/мин -->
            <YTableTd class="production-task-position-table__td center">
              {{ entity.timeToProductionMyQuantity }}
            </YTableTd>
          </YTableRow>
        </template>
      </Draggable>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalDetal`"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedEntityId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :data-testid="`${dataTestid}-ModalOperationPathMetaloworking`"
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPath
          :assemble-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalOperationPath`"
          :open="state.isShowAssembleOperationModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrdersModal"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />

        <ModalAddWaybill
          :assembly-id="state.selectedId"
          :data-testid="`${dataTestid}-ModalAddWaybill`"
          :open="state.isShowWaybillModal"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import {
  IProductionTaskPosition,
  IProductionTaskPositionQueueItem,
  IProductionTaskPositionTableEmit,
  IProductionTaskPositionTableProps,
  IProductionTaskPositionWithAction
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  EntityTypes,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  defineAsyncComponent,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { Table } from '@pksep/yui';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import Draggable from 'vuedraggable';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);
const ModalAddWaybill = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ModalAddWaybill.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

defineOptions({
  name: 'ProductionTaskPositionTable'
});
const { closePopover, state: statePopover, togglePopover } = usePopover();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IProductionTaskPositionTableProps>(), {
  dataTestid: 'ProductionTaskPositionTable',
  readonly: false,
  allowSplit: false,
  showReadonlyActions: false,
  readonlyReorder: false
});
const emit = defineEmits<IProductionTaskPositionTableEmit>();
const dragTable = useTemplateRef<InstanceType<typeof Table>>('dragTable');

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragTable.value?.scrollWrapperRef?.slotRef,
    () => !props.readonly || props.readonlyReorder
  );

const state = reactive<{
  items: IProductionTaskPositionWithAction[];
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowOrdersModal: boolean;
  isShowWaybillModal: boolean;
  selectedEntityId: number | null;
  selectedEntityType: EntityTypes | null;
  selectedId: number | null;
}>({
  items: [],
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowOrdersModal: false,
  isShowWaybillModal: false,
  selectedEntityId: null,
  selectedEntityType: null,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowWaybillModal = false;
  state.selectedEntityId = null;
  state.selectedEntityType = null;
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает событие клика на операции
 * Открывает модальное окно операций
 * @param item
 */
const handleOpenOperation = (item: IProductionTaskPositionWithAction): void => {
  state.selectedId = item.id;

  if (item.stockOrderType === StockOrderType.ass) {
    state.isShowAssembleOperationModal = true;
  }

  if (item.stockOrderType === StockOrderType.metall) {
    state.isShowMetalloworkinOperationModal = true;
  }
};

/**
 * Обрабатывает событие клика по названию
 * Открывает модальное окно с краткой информацией сущности (Сборка, деталь, изделие)
 * @param item
 */
const handleClickName = (item: IProductionTaskPositionWithAction): void => {
  if (!canViewCatalogEntity(item.entityType)) return;

  state.selectedEntityId = item.entityId;
  switch (item.entityType) {
    case WorkingItemType.detal:
      state.isShowDetalModal = true;
      break;
    case WorkingItemType.cbed:
      state.isShowCbedModal = true;
      break;
    case WorkingItemType.product:
      state.isShowProductModal = true;
      break;
  }
};

/**
 * Обрабатывает событие клика по заказам
 * @param item
 */
const handleClickOnOrders = (item: IProductionTaskPosition): void => {
  state.selectedId = item.entityId;
  state.selectedEntityType = EntityTypes[item.entityType];
  state.isShowOrdersModal = true;
};

/**
 * Обрабатывает событие перемещения позиции
 * Отправляет новый порядок в родительский компонент
 */
const handleMovedPosition = ({ moved }): void => {
  // В сводном режиме семейные позиции не меняют собственную очередь.
  if ((props.readonly && !props.readonlyReorder) || !moved) return;

  const quantities: IProductionTaskPositionQueueItem[] = state.items.map(
    (item, idx) => ({
      id: item.id,
      queue: idx
    })
  );

  emit('unmount-change-order', quantities, moved.newIndex);
};

const handleInputQuantity = (id: number, value: number | null): void => {
  // Сводные значения принадлежат нескольким ПЗ и доступны только для чтения.
  if (props.readonly) return;
  if (!value) return;

  emit('unmount-change-quantity', id, +value);
};

/**
 * Возвращает объём позиции, доступный для разделения ПЗ.
 * @param item Строка позиции текущего производственного задания.
 */
const getTransferableQuantity = (item: IProductionTaskPosition): number => {
  // Backend применяет то же правило: отметки перераспределяются после разделения.
  if (item.hasParallelAssignments) return 0;

  return Math.max(0, Number(item.myQuantity || 0) - 1);
};

const init = (): void => {
  state.items = props.items.map(getItemWithAction);
};

/**
 * Обрабатывает клик по кнопке "Комплектация".
 * Открывает модальное окно "Накладная на комлпектацию"
 * @param id
 */
const handleOpenWaybill = (id: number): void => {
  state.selectedId = id;
  state.isShowWaybillModal = true;
};

/**
 * Получаем объект с действием
 * @param item
 */
const getItemWithAction = (
  item: IProductionTaskPosition
): IProductionTaskPositionWithAction => {
  return {
    ...item,
    popover:
      props.readonly && !props.showReadonlyActions
        ? []
        : [
            ...(props.allowSplit
              ? [
                  {
                    value: 'Разделить ПЗ',
                    disabled:
                      Boolean(item.hasParallelAssignments) ||
                      getTransferableQuantity(item) <= 0,
                    disabledReason: item.hasParallelAssignments
                      ? 'Позицию с разделёнными операциями нельзя разделить между ПЗ'
                      : 'Нет доступного количества для разделения',
                    function: () => {
                      // Родитель определяет допустимое количество по операциям позиции.
                      emit('unmount-split', item.id);
                    }
                  }
                ]
              : []),

            {
              value: 'Список заказов',
              permission: ORDERS_LIST_VIEW_POLICY,
              function: () => {
                handleClickOnOrders(item);
              }
            },

            ...(item.stockOrderType === StockOrderType.ass
              ? [
                  {
                    value: 'Комплектация',
                    function: () => {
                      if (item.stockOrderType === StockOrderType.ass)
                        handleOpenWaybill(item.stockOrderId);
                    }
                  }
                ]
              : []),

            {
              value: 'Удалить позицию',
              function: () => {
                emit('unmount-delete', item.id);
              },
              style: {
                color: 'var(--status-errorDark)'
              }
            }
          ]
  };
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.production-task-position-table {
  max-height: calc(100dvh - 260px);
}

.production-task-position-table {
  color: var(--text-primary);
}

th.production-task-position-table__th {
  height: 66px;
}
.production-task-position-table__th_draggable {
  width: 35px;
}

.production-task-position-table__th_popover {
  width: 28px;
}

.production-task-position-table__th_number {
  width: 50px;
}

.production-task-position-table__th_image {
  width: 95px;
}

.production-task-position-table__th_designation {
  width: 140px;
}

.production-task-position-table__th_name {
  width: 180px;
}

.production-task-position-table__th_number-order {
  width: 80px;
}
.production-task-position-table__th_data-urgency {
  width: 90px;
}

.production-task-position-table__th_ordered,
.production-task-position-table__th_deficit {
  width: 80px;
}

.production-task-position-table__th_my-quantity {
  width: 85px;
}

.production-task-position-table__th_transferable {
  width: 95px;
}

.production-task-position-table__th_access-count {
  width: 80px;
}

.production-task-position-table__th_date-shipment {
  width: 100px;
}

.production-task-position-table__th_planned-by-production-task {
  width: 80px;
}

.production-task-position-table__th_time-to-production {
  width: 80px;
}

.production-task-position-table .production-task-position-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.production-task-position-table__row > td.table-td {
  position: relative;
  height: auto;
  min-height: 125px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.production-task-position-table__td_draggable {
  cursor: move;
}

.production-task-position-table__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.production-task-position-table__image {
  --width: 85px;
  --height: 76px;
}

td.production-task-position-table__td_name {
  overflow: hidden;
  position: relative;
}

td.production-task-position-table__td_name :deep(.table-name-cell) {
  min-height: 100%;
}
.production-task-position-table__input {
  width: 100%;
}

.production-task-position-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
  height: 100%;
}

.production-task-position-table__state {
  display: flex;
}
</style>
