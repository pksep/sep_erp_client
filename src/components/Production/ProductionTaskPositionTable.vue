<template>
  <YTable class="production-task-position-table">
    <template #head>
      <YHeadTableRow class="production-task-position-table__head-row">
        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_draggable"
        />

        <YTableTh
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
          class="production-task-position-table__th production-task-position-table__th_operations"
        >
          Операции
        </YTableTh>

        <YTableTh
          class="production-task-position-table__th production-task-position-table__th_readness"
        >
          Готовность в %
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
        handle=".production-task-position-table__td_draggable"
        item-key="id"
        tag="tbody"
        :list="state.items"
        @change="handleMovedPosition"
      >
        <template #item="{ element: entity, index: idx }">
          <YTableRow class="production-task-position-table__row">
            <!-- Перетаскивание -->
            <YTableTd
              class="production-task-position-table__td production-task-position-table__td_draggable"
            >
              <div class="production-task-position-table__wrapper">
                <YIcon color="var(--text-light-color)" name="move" />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              class="production-task-position-table__td"
              @click.stop="togglePopover(entity.id, $event)"
            >
              <div class="production-task-position-table__wrapper">
                <YPopover
                  class="production-task-position-table__popover"
                  tooltip="Заказы и др."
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
              class="production-task-position-table__td link"
              @click="handleClickName(entity)"
            >
              <div class="production-task-position-table__name-wrapper">
                <TableNameCell
                  :attention="entity.attention"
                  :description="entity.description"
                  :discontinued="entity.discontinued"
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

            <!-- Операции -->
            <YTableTd
              class="production-task-position-table__td center link"
              @click="handleOpenOperation(entity)"
            >
              {{ entity.operations }}
            </YTableTd>

            <!-- Готовность в % -->
            <YTableTd class="production-task-position-table__td">
              <div class="production-task-position-table__wrapper">
                <div class="production-task-position-table__progress-wrapper">
                  <YCircularProgress
                    class="production-task-position-table__progress"
                    :percent="entity.readness"
                  />

                  <div class="production-task-position-table__progress-value">
                    {{ entity.readness }} %
                  </div>
                </div>
              </div>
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
              </div>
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
import { defineAsyncComponent, onMounted, reactive, watch } from 'vue';
import Draggable from 'vuedraggable';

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

const props = withDefaults(defineProps<IProductionTaskPositionTableProps>(), {
  dataTestid: 'ProductionTaskPositionTable'
});
const emit = defineEmits<IProductionTaskPositionTableEmit>();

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
  const quantities: IProductionTaskPositionQueueItem[] = state.items.map(
    (item, idx) => ({
      id: item.id,
      queue: idx
    })
  );

  emit('unmount-change-order', quantities, moved.newIndex);
};

const handleInputQuantity = (id: number, value: number | null): void => {
  if (!value) return;

  emit('unmount-change-quantity', id, +value);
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
    popover: [
      {
        value: 'Заказы',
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
          color: 'var(--error-dark-color)'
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
  color: var(--text-color);
}
.production-task-position-table__head-row {
}

th.production-task-position-table__th {
  line-height: 120%;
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

.production-task-position-table__th_operations {
  width: 65px;
}

.production-task-position-table__th_ordered,
.production-task-position-table__th_deficit {
  width: 80px;
}

.production-task-position-table__th_my-quantity {
  width: 85px;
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

.production-task-position-table__th_readness {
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

.production-task-position-table__row {
}

.production-task-position-table__td_draggable {
  cursor: move;
}

.production-task-position-table__wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}

.production-task-position-table__progress-wrapper {
  display: flex;
  justify-content: space-between;

  width: 7.5ch;
}

.production-task-position-table__progress-value {
}

.production-task-position-table__popover {
}

.production-task-position-table__image {
  --width: 85px;
  --height: 76px;
}

.production-task-position-table__input {
  width: 100%;
}

.production-task-position-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.production-task-position-table__name {
}

.production-task-position-table__state {
  display: flex;
}

.center {
}
.link {
}
</style>
