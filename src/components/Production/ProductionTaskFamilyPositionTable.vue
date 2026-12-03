<template>
  <YTable
    ref="dragTable"
    class="production-task-family-position-table production-queue-drag-enabled"
  >
    <template #head>
      <YHeadTableRow>
        <YTableTh
          class="production-task-family-position-table__th_handle"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec1-1"
        />
        <YTableTh
          class="production-task-family-position-table__th_actions"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec2-2"
        />
        <YTableTh
          class="production-task-family-position-table__th_number"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Element-3"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.number')
          }"
        >
          №
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_image"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Izobrazhenie-4"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.image')
          }"
        >
          Изображение
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_designation"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Oboznachenie-5"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.designation'
            )
          }"
        >
          Обозначение
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_name"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Naimenovanie-6"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.name')
          }"
        >
          Наименование
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_order"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazaPokupatelya-7"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.order')
          }"
        >
          № заказа покупателя
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_date"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-DataPlanovoiOtgruzki-8"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.shipmentDate'
            )
          }"
        >
          Дата плановой отгрузки
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Zakazano-9"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.ordered')
          }"
        >
          Заказано
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-ZaplanirovanoPoPz-10"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.planned')
          }"
        >
          Запланировано по ПЗ
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-DostupnoKPlanirovaniyuPoPz-11"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.available'
            )
          }"
        >
          Доступно к планированию по ПЗ
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-Deficit-12"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.deficit')
          }"
        >
          Дефицит
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_time"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniya1ShtChMin-13"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.unitTime')
          }"
        >
          Время изготовления 1 шт ч/мин
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-ObscheeZakazannoeKolVo-14"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.totalOrdered'
            )
          }"
        >
          <YTooltip
            class="production-task-family-position-table__tooltip"
            hint="Общее заказанное количество по активной семье ПЗ"
            position="top-center"
          >
            Общее заказанное кол-во
          </YTooltip>
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazannoeKolVo-15"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.ownQuantity'
            )
          }"
        >
          Заказанное кол-во
        </YTableTh>
        <YTableTh
          v-if="props.allowSplit"
          class="production-task-family-position-table__th_count"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-MozhnoDekompozirovatPz-16"
          :class="{
            'selected-th': props.selectedExcelColumns?.has(
              'positions.transferable'
            )
          }"
        >
          <YTooltip
            class="production-task-family-position-table__tooltip"
            hint="Количество текущего ПЗ, доступное для разделения"
            position="top-center"
          >
            Можно разделить ПЗ
          </YTooltip>
        </YTableTh>
        <YTableTh
          class="production-task-family-position-table__th_time"
          data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniyaSvoegoChMin-17"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('positions.ownTime')
          }"
        >
          <YTooltip
            class="production-task-family-position-table__tooltip"
            hint="Время изготовления СВОЕго ч/мин"
            position="top-right"
          >
            Время изготовления СВОЕго ч/мин
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body-group>
      <Draggable
        v-bind="productionQueueDragOptions"
        draggable=".production-task-family-position-table__row"
        handle=".production-task-family-position-table__drag-handle"
        item-key="id"
        tag="tbody"
        :group="productionQueueDragGroup"
        :model-value="state.items"
        :move="canMoveFamilyRow"
        @change="handleFamilyRowOrderChange"
        @end="
          stopQueueDrag();
          resetDrag();
        "
        @start="startQueueDrag"
        @unchoose="stopQueueDrag"
      >
        <template #item="{ element: item }">
          <YTableRow
            class="production-task-family-position-table__row"
            :class="{
              'production-task-parent-row': highlightedParentKeys.has(
                `${item.entityType}:${item.entityId}`
              )
            }"
          >
            <YTableTd
              class="production-task-family-position-table__td production-task-family-position-table__td_handle"
              :draggable="false"
              @click.stop
            >
              <!-- Захват запускает Sortable для всей строки, а не HTML drag ячейки. -->
              <button
                class="production-task-family-position-table__drag-handle drag-handle_active"
                type="button"
                :aria-label="`Изменить порядок: ${item.name}`"
                :draggable="false"
                @dragstart.prevent
              >
                <YIcon color="var(--text-light-color)" name="move" />
              </button>
            </YTableTd>

            <YTableTd
              class="production-task-family-position-table__td"
              @click.stop="togglePopover(item.id, $event)"
            >
              <div
                class="production-task-family-position-table__actions-wrapper"
              >
                <ActionPopover
                  v-if="item.popover.length"
                  tooltip="Список заказов и др."
                  :is-show="statePopover.popoverOpen[item.id]"
                  :options="item.popover"
                  @click.stop="togglePopover(item.id, $event)"
                  @close="closePopover(item.id)"
                />
              </div>
            </YTableTd>

            <YTableTd class="production-task-family-position-table__td center">
              <div class="production-task-family-position-table__number">
                <ProductionTaskNumber
                  :production-task-id="item.productionTaskId"
                />
              </div>
            </YTableTd>

            <YTableTd class="production-task-family-position-table__td">
              <TableImage
                class="production-task-family-position-table__image"
                :ava-alt="item.name"
                :ava-path="item.image"
              />
            </YTableTd>

            <YTableTd class="production-task-family-position-table__td">
              {{ item.designation }}
            </YTableTd>

            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(item.entityType)
              "
              class="production-task-family-position-table__td production-task-family-position-table__td_name link"
              @click="handleClickName(item)"
            >
              <div class="production-task-family-position-table__name-wrapper">
                <TableNameCell
                  :attention="item.attention"
                  :description="item.description"
                  :discontinued="item.discontinued"
                  :is-ordered-by-stock-order="item.isOrderedByStockOrder"
                  :is-show-readness="true"
                  :operations="item.operations"
                  :readness="item.readness"
                  @unmount-click-operation="handleOpenOperation(item)"
                >
                  {{ item.name }}
                </TableNameCell>
              </div>
            </YTableTd>

            <YTableTd class="production-task-family-position-table__td center">
              {{ item.numberOrder }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.dateShipment }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.ordered }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.planedByProductionTask }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.accessPlaned }}
            </YTableTd>
            <YTableTd
              v-number-colored
              class="production-task-family-position-table__td center"
            >
              {{ item.deficit }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.timeToProduction }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ item.myQuantity }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td">
              <div class="production-task-family-position-table__input-wrapper">
                <YInputNumber
                  v-if="item.isQuantityEditable"
                  v-model="item.ownQuantity"
                  class="production-task-family-position-table__input secondary"
                  size="small"
                  is-integer
                  :max="getMaxOrderedQuantity(item)"
                  :min="1"
                  @keyup.enter.stop.prevent="handleRequestSaveByEnter"
                  @update:model-value="
                    value => handleInputQuantity(item, value)
                  "
                />
                <span
                  v-else
                  class="production-task-family-position-table__quantity"
                >
                  {{
                    item.parentProductionTaskId
                      ? item.myQuantity
                      : item.ownQuantity
                  }}
                </span>
              </div>
            </YTableTd>
            <YTableTd
              v-if="props.allowSplit"
              class="production-task-family-position-table__td center"
            >
              {{ item.transferableQuantity }}
            </YTableTd>
            <YTableTd class="production-task-family-position-table__td center">
              {{ getDisplayedProductionTime(item) }}
            </YTableTd>
          </YTableRow>
        </template>
      </Draggable>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedEntityId"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalProduct
          :id="state.selectedEntityId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalCbed
          :id="state.selectedEntityId"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />
        <ModalOperationPathMetaloworking
          :metaloworking-id="state.selectedId"
          :open="state.isShowMetalloworkinOperationModal"
          :production-task-id="state.selectedProductionTaskId"
          @unmount-close="unmountCloseModal"
        />
        <ModalOperationPath
          :assemble-id="state.selectedId"
          :open="state.isShowAssembleOperationModal"
          :production-task-id="state.selectedProductionTaskId"
          @unmount-close="unmountCloseModal"
        />
        <ModalShipmentsToIzed
          :id="state.selectedId"
          :open="state.isShowOrdersModal"
          :type="state.selectedEntityType"
          @unmount-close="unmountCloseModal"
        />
        <ModalAddWaybill
          :assembly-id="state.selectedId"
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
  IProductionTaskFamilyPositionRow,
  IProductionTaskFamilyPositionRowWithAction,
  IProductionTaskFamilyPositionTableEmit,
  IProductionTaskFamilyPositionTableProps,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  EntityTypes,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IResourceQueueOrderChange } from '@/components/ProductionTask/interface/resource-production-queue';
import type {
  IProductionQueueDragGroup,
  IProductionQueueDragMoveEvent
} from '@/components/ProductionTask/interface/production-queue-drag';
import { Table } from '@pksep/yui';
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

defineOptions({ name: 'ProductionTaskFamilyPositionTable' });

const props = withDefaults(
  defineProps<IProductionTaskFamilyPositionTableProps>(),
  {
    dataTestid: 'ProductionTaskFamilyPositionTable',
    allowSplit: false
  }
);
const emit = defineEmits<IProductionTaskFamilyPositionTableEmit>();

/** Сопоставляет родителей по типу и каталожному id, независимо от порядка строк. */
const highlightedParentKeys = computed<ReadonlySet<string>>(() => {
  // Производственные id не смешиваем с id каталожных деталей и сборок.
  return new Set(
    (props.highlightedParents || []).map(
      parent => `${parent.entityType}:${parent.entityId}`
    )
  );
});
const { closePopover, state: statePopover, togglePopover } = usePopover();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const dragTable = useTemplateRef<InstanceType<typeof Table>>('dragTable');

// Группа не пересоздаётся при обновлении количества и других полей карточки.
const productionQueueDragGroup: IProductionQueueDragGroup = {
  name: 'production-task-family',
  pull: false,
  put: false
};

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragTable.value?.scrollWrapperRef?.slotRef,
    () => true
  );

/** Сохраняет запрет переноса позиций между разными ПЗ. */
const canMoveFamilyRow = (
  event: IProductionQueueDragMoveEvent<IProductionTaskFamilyPositionRow>
): boolean => {
  // Цель должна принадлежать тому же ПЗ, что и переносимая позиция.
  return (
    event.relatedContext.element?.productionTaskId ===
    event.draggedContext.element.productionTaskId
  );
};

/** Передаёт перенос в прежний обработчик локального порядка карточки. */
const handleFamilyRowOrderChange = (
  change: IResourceQueueOrderChange<IProductionTaskFamilyPositionRow>
): void => {
  const target = state.items[change.moved.newIndex];

  if (!target) return;

  handleDragStart(change.moved.element);
  handleDrop(target);
};

const state = reactive<{
  items: IProductionTaskFamilyPositionRowWithAction[];
  draggedRowId: string | null;
  selectedEntityId: number | null;
  selectedEntityType: EntityTypes | null;
  selectedId: number | null;
  selectedProductionTaskId: number | null;
  isShowDetalModal: boolean;
  isShowProductModal: boolean;
  isShowCbedModal: boolean;
  isShowAssembleOperationModal: boolean;
  isShowMetalloworkinOperationModal: boolean;
  isShowOrdersModal: boolean;
  isShowWaybillModal: boolean;
}>({
  items: [],
  draggedRowId: null,
  selectedEntityId: null,
  selectedEntityType: null,
  selectedId: null,
  selectedProductionTaskId: null,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowOrdersModal: false,
  isShowWaybillModal: false
});

/**
 * Возвращает время для собственного количества самостоятельной строки ПЗ.
 * @param item - Строка сущности обычного либо разделённого ПЗ.
 * @returns Форматированное время изготовления.
 */
const getDisplayedProductionTime = (
  item: IProductionTaskFamilyPositionRow
): string => item.ownTimeToProductionMyQuantity;

/**
 * Возвращает суммарное количество активных разделённых ПЗ выбранной сущности.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @returns Количество в неархивных разделённых ПЗ.
 */
const getChildrenQuantity = (item: IProductionTaskFamilyPositionRow): number =>
  item.children.reduce(
    (total, child) => total + Number(child.myQuantity || 0),
    0
  );

/**
 * Возвращает максимально доступное собственное количество текущего ПЗ.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @returns Максимум собственного количества ПЗ.
 */
const getMaxOrderedQuantity = (
  item: IProductionTaskFamilyPositionRowWithAction
): number => {
  const childrenQuantity = getChildrenQuantity(item);

  // Из сохраненного общего количества выделяем исходное количество родителя.
  const initialOwnQuantity = Math.max(
    0,
    Number(item.initialMyQuantity || 0) - childrenQuantity
  );

  // Сохраняем прежнее ограничение колонки «Своё» для количества текущего ПЗ.
  const maxOwnQuantity = Math.max(
    Number(item.ownQuantity || 0),
    Math.min(
      Number(item.ordered || 0),
      initialOwnQuantity + Number(item.accessPlaned || 0)
    )
  );

  return maxOwnQuantity;
};

/**
 * Обновляет собственное количество текущего ПЗ.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @param value - Новое значение штатного числового поля.
 */
const handleInputQuantity = (
  item: IProductionTaskFamilyPositionRowWithAction,
  value: string | number
): void => {
  // Пустое промежуточное значение не отправляем в модель производственного задания.
  if (value === '') return;

  // Компонент может вернуть строку, поэтому нормализуем и проверяем число один раз.
  const normalizedValue = Number(value);

  // Некорректное промежуточное значение остается только во внутреннем состоянии input.
  if (!Number.isFinite(normalizedValue)) return;

  // Сохраняем прежний минимальный объём позиции текущего ПЗ.
  if (normalizedValue < 1) return;

  emit('unmount-change-quantity', item.entityPositionId, normalizedValue);
};

/** Запрашивает подтверждение сохранения при нажатии Enter в числовом поле. */
const handleRequestSaveByEnter = (): void => {
  // Родитель откроет штатное окно подтверждения без немедленного запроса.
  emit('unmount-request-save');
};

/** Закрывает связанные модальные окна и сбрасывает выбранную сущность. */
const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowCbedModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMetalloworkinOperationModal = false;
  state.isShowOrdersModal = false;
  state.isShowWaybillModal = false;
  state.selectedEntityId = null;
  state.selectedEntityType = null;
  state.selectedId = null;
};

/** Открывает карточку производственной сущности. */
const handleClickName = (item: IProductionTaskFamilyPositionRow): void => {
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

/** Открывает маршрут операций выбранной сущности. */
const handleOpenOperation = (item: IProductionTaskFamilyPositionRow): void => {
  state.selectedId = item.entityPositionId;
  // Строка семейства может относиться к дочернему ПЗ со своим количеством.
  state.selectedProductionTaskId = item.productionTaskId;

  if (item.stockOrderType === StockOrderType.ass) {
    state.isShowAssembleOperationModal = true;
  } else {
    state.isShowMetalloworkinOperationModal = true;
  }
};

/** Открывает заказы выбранной сущности. */
const handleClickOnOrders = (item: IProductionTaskFamilyPositionRow): void => {
  state.selectedId = item.entityId;
  state.selectedEntityType = EntityTypes[item.entityType];
  state.isShowOrdersModal = true;
};

/** Открывает комплектацию выбранной сборки. */
const handleOpenWaybill = (item: IProductionTaskFamilyPositionRow): void => {
  state.selectedId = item.stockOrderId;
  state.isShowWaybillModal = true;
};

/** Добавляет к строке штатное меню действий без создания вложенности второго уровня. */
const getItemWithAction = (
  item: IProductionTaskFamilyPositionRow
): IProductionTaskFamilyPositionRowWithAction => {
  // Добавляем действия строкам всех ПЗ; children используются только для порядка семьи.
  const children = item.children.map(getItemWithAction);

  // Собственное количество отделено от агрегированного количества семьи.
  const ownQuantity = Math.max(
    0,
    Number(item.myQuantity || 0) - getChildrenQuantity(item)
  );

  return {
    ...item,
    children,
    ownQuantity,
    popover: [
      ...(props.allowOperationSplit
        ? [
            {
              value: 'Разделить операцию',
              function: (): void =>
                emit(
                  'unmount-split-operation',
                  item.entityPositionId,
                  item.productionTaskId
                )
            }
          ]
        : []),
      ...(props.allowSplit
        ? [
            {
              value: 'Разделить ПЗ',
              disabled:
                Boolean(item.hasParallelAssignments) ||
                item.transferableQuantity <= 0,
              disabledReason: item.hasParallelAssignments
                ? 'Позицию с разделёнными операциями нельзя разделить между ПЗ'
                : 'Нет доступного количества для разделения',
              function: () => emit('unmount-split', item.entityPositionId)
            }
          ]
        : []),
      {
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => handleClickOnOrders(item)
      },
      ...(item.stockOrderType === StockOrderType.ass
        ? [
            {
              value: 'Комплектация',
              function: () => handleOpenWaybill(item)
            }
          ]
        : []),
      {
        value: 'Удалить позицию',
        function: () =>
          emit('unmount-delete', item.entityPositionId, item.productionTaskId),
        style: { color: 'var(--status-errorDark)' }
      }
    ]
  };
};

/** Синхронизирует плоско отображаемые строки с данными семейства из родителя. */
const init = (): void => {
  state.items = props.items.map(getItemWithAction);
};

/** Запоминает переносимую сущность открытого ПЗ. */
const handleDragStart = (item: IProductionTaskFamilyPositionRow): void => {
  state.draggedRowId = item.id;
};

/** Находит строку открытого ПЗ по локальному идентификатору. */
const findRow = (
  rowId: string | null
): IProductionTaskFamilyPositionRowWithAction | null => {
  if (!rowId) return null;

  return state.items.find(item => item.id === rowId) || null;
};

/** Переставляет строку и сообщает родителю новый порядок нужного уровня. */
const handleDrop = (target: IProductionTaskFamilyPositionRow): void => {
  const source = findRow(state.draggedRowId);

  if (!source || source.id === target.id) {
    resetDrag();
    return;
  }

  if (source.productionTaskId === target.productionTaskId) {
    const oldIndex = state.items.findIndex(item => item.id === source.id);
    const newIndex = state.items.findIndex(item => item.id === target.id);

    if (oldIndex >= 0 && newIndex >= 0) {
      const [moved] = state.items.splice(oldIndex, 1);
      state.items.splice(newIndex, 0, moved);
      const quantities: IProductionTaskPositionQueueItem[] = state.items.map(
        (item, queue) => ({ id: item.entityPositionId, queue })
      );
      emit('unmount-change-order', quantities, newIndex);
    }
  }

  resetDrag();
};

/** Очищает временное состояние drag-and-drop. */
const resetDrag = (): void => {
  state.draggedRowId = null;
};

watch(() => props.items, init, { deep: true, immediate: true });
</script>

<style
  src="@/components/ProductionTask/production-task-parent-highlight.css"
></style>

<style scoped>
.production-task-family-position-table {
  max-height: calc(100dvh - 260px);
}

:deep(th.selected-th) {
  background-color: var(--table-surface-accent);
}

.production-task-family-position-table {
  color: var(--text-primary);
}

.production-task-family-position-table :deep(th.table-th) {
  height: 66px;
}

.production-task-family-position-table__th_handle {
  width: 35px;
}

.production-task-family-position-table__th_actions {
  width: 28px;
}

.production-task-family-position-table__th_number {
  width: 85px;
}

.production-task-family-position-table__th_image {
  width: 95px;
}

.production-task-family-position-table__th_designation {
  width: 140px;
}

.production-task-family-position-table__th_name {
  width: 180px;
}

.production-task-family-position-table__th_order,
.production-task-family-position-table__th_count,
.production-task-family-position-table__th_time {
  width: 80px;
}

.production-task-family-position-table__th_date {
  width: 100px;
}

.production-task-family-position-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.production-task-family-position-table__td {
  min-height: 125px;
  overflow-wrap: anywhere;
}

.production-task-family-position-table__td_handle {
  padding: 0;
}

.production-task-family-position-table__drag-handle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 76px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-light-color);
  cursor: grab;
}

/* SVG не должен становиться самостоятельной целью браузерного перетаскивания. */
.production-task-family-position-table__drag-handle :deep(svg) {
  pointer-events: none;
}

.production-task-family-position-table__actions-wrapper {
  display: flex;
  justify-content: center;
  width: 100%;
}

.production-task-family-position-table__number {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.production-task-family-position-table__image {
  --width: 85px;
  --height: 76px;
  margin: 0 auto;
}

.production-task-family-position-table__td_name {
  overflow: hidden;
  position: relative;
}

.production-task-family-position-table__td_name :deep(.table-name-cell) {
  min-height: 100%;
}

.production-task-family-position-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  gap: 5px;
  height: 100%;
}

.production-task-family-position-table__input-wrapper {
  display: flex;
  justify-content: center;
  min-width: 0;
  overflow: hidden;
  width: 100%;
}

.production-task-family-position-table__input {
  box-sizing: border-box;
  min-width: 0;
  width: 100%;
}

.production-task-family-position-table__quantity {
  display: block;
  text-align: center;
  width: 100%;
}

:deep(fieldset.input-yui-kit.production-task-family-position-table__input) {
  box-sizing: border-box;
  grid-template-columns: minmax(0, 1fr) min-content;
  min-width: 0;
  width: 100%;
}

:deep(
    fieldset.input-yui-kit.production-task-family-position-table__input
      .input-yui-kit__input
  ) {
  min-width: 0;
  width: 100%;
}

:deep(
    fieldset.input-yui-kit.production-task-family-position-table__input
      .input-yui-kit__button-up:disabled
  ),
:deep(
    fieldset.input-yui-kit.production-task-family-position-table__input
      .input-yui-kit__button-down:disabled
  ) {
  background-color: var(--surface-disabled);
  color: var(--text-disabled);
  cursor: not-allowed;
  opacity: 0.35;
}
</style>
