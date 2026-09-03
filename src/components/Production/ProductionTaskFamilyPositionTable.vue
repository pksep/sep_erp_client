<template>
  <YTable class="production-task-family-position-table">
    <template #head>
      <YHeadTableRow>
        <YTableTh class="production-task-family-position-table__th_handle" />
        <YTableTh class="production-task-family-position-table__th_actions" />
        <YTableTh class="production-task-family-position-table__th_number">
          №
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_image">
          Изображение
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_designation">
          Обозначение
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_name">
          Наименование
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_order">
          № заказа покупателя
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_date">
          Дата плановой отгрузки
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          Заказано
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          Запланировано по ПЗ
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          Доступно к планированию по ПЗ
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          Дефицит
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_time">
          Время изготовления 1 шт ч/мин
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          <YTooltip
            class="production-task-family-position-table__tooltip"
            hint="Общее заказанное количество по активной семье ПЗ"
            position="top-center"
          >
            Общее заказанное кол-во
          </YTooltip>
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_count">
          Заказанное кол-во
        </YTableTh>
        <YTableTh
          v-if="props.allowSplit"
          class="production-task-family-position-table__th_count"
        >
          <YTooltip
            class="production-task-family-position-table__tooltip"
            hint="Невыполненное количество родительского ПЗ, доступное для декомпозиции ПЗ"
            position="top-center"
          >
            Можно декомпозировать ПЗ
          </YTooltip>
        </YTableTh>
        <YTableTh class="production-task-family-position-table__th_time">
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

    <template #body>
      <TableParentRow
        v-for="(familyRow, familyIndex) in state.items"
        :key="familyRow.id"
        children-attribute="children"
        children-row-class="production-task-family-position-table__row_child"
        :idx="familyIndex"
        :item="familyRow"
        :prefix="familyIndex + 1"
      >
        <template
          #default="{ handleToggle, hasChildren, isOpen, item, lvl, prefix }"
        >
          <YTableTd
            class="production-task-family-position-table__td production-task-family-position-table__td_handle"
            draggable="true"
            @dragend="resetDrag"
            @dragover.prevent="handleDragOver(item, $event)"
            @dragstart="handleDragStart(item)"
            @drop.prevent="handleDrop(item)"
          >
            <YIcon color="var(--text-light-color)" name="move" />
          </YTableTd>

          <YTableTd
            class="production-task-family-position-table__td"
            @click.stop="togglePopover(item.id, $event)"
          >
            <div class="production-task-family-position-table__actions-wrapper">
              <ActionPopover
                v-if="item.popover.length"
                tooltip="Заказы и др."
                :is-show="statePopover.popoverOpen[item.id]"
                :options="item.popover"
                @click.stop="togglePopover(item.id, $event)"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="production-task-family-position-table__td center"
            :class="{
              'production-task-family-position-table__td_toggle':
                lvl === 1 && hasChildren
            }"
            @click="lvl === 1 && hasChildren ? handleToggle() : undefined"
          >
            <div class="production-task-family-position-table__number">
              <YIcon
                v-if="lvl === 1"
                class="production-task-family-position-table__chevron"
                name="chevron-down"
                :class="{
                  'production-task-family-position-table__chevron_open': isOpen,
                  'production-task-family-position-table__chevron_hidden':
                    !hasChildren
                }"
              />
              <span v-if="lvl === 1">{{ prefix }}</span>
              <ProductionTaskNumber
                v-else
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
                v-if="lvl === 1 && item.isQuantityEditable && isOpen"
                v-model="item.ownQuantity"
                class="production-task-family-position-table__input minor"
                size="small"
                is-integer
                :max="getMaxOrderedQuantity(item, isOpen)"
                :min="getMinOrderedQuantity(item, isOpen)"
                @keyup.enter.stop.prevent="handleRequestSaveByEnter"
                @update:model-value="
                  value => handleInputQuantity(item, isOpen, value)
                "
              />
              <YInputNumber
                v-else-if="lvl === 1 && item.isQuantityEditable"
                v-model="item.myQuantity"
                class="production-task-family-position-table__input minor"
                size="small"
                is-integer
                :max="getMaxOrderedQuantity(item, isOpen)"
                :min="getMinOrderedQuantity(item, isOpen)"
                @keyup.enter.stop.prevent="handleRequestSaveByEnter"
                @update:model-value="
                  value => handleInputQuantity(item, isOpen, value)
                "
              />
              <span
                v-else
                class="production-task-family-position-table__quantity"
              >
                {{ getOrderedQuantity(item, isOpen) }}
              </span>
            </div>
          </YTableTd>
          <YTableTd
            v-if="props.allowSplit"
            class="production-task-family-position-table__td center"
          >
            {{ lvl === 1 ? item.transferableQuantity : 0 }}
          </YTableTd>
          <YTableTd class="production-task-family-position-table__td center">
            {{ getDisplayedProductionTime(item, isOpen) }}
          </YTableTd>
        </template>
      </TableParentRow>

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
          @unmount-close="unmountCloseModal"
        />
        <ModalOperationPath
          :assemble-id="state.selectedId"
          :open="state.isShowAssembleOperationModal"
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
import {
  IProductionTaskFamilyPositionRow,
  IProductionTaskFamilyPositionRowWithAction,
  IProductionTaskFamilyPositionTableEmit,
  IProductionTaskFamilyPositionTableProps,
  IProductionTaskPositionQueueItem
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  EntityTypes,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';
import { defineAsyncComponent, reactive, watch } from 'vue';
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
const { closePopover, state: statePopover, togglePopover } = usePopover();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const state = reactive<{
  items: IProductionTaskFamilyPositionRowWithAction[];
  draggedRowId: string | null;
  selectedEntityId: number | null;
  selectedEntityType: EntityTypes | null;
  selectedId: number | null;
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
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowCbedModal: false,
  isShowAssembleOperationModal: false,
  isShowMetalloworkinOperationModal: false,
  isShowOrdersModal: false,
  isShowWaybillModal: false
});

/**
 * В закрытом корне возвращает общий объём семьи, в открытом — остаток родителя.
 * Для дочерней строки всегда возвращает объём конкретного декомпозированного ПЗ.
 */
const getOrderedQuantity = (
  item: IProductionTaskFamilyPositionRow,
  isOpen: boolean
): number => {
  if (item.parentProductionTaskId || !isOpen) return item.myQuantity;

  const childrenQuantity = getChildrenQuantity(item);

  return Math.max(0, Number(item.myQuantity || 0) - childrenQuantity);
};

/**
 * Возвращает время для количества, отображаемого в текущей строке.
 * @param item - Строка сущности родительского либо декомпозированного ПЗ.
 * @param isOpen - Признак раскрытого списка декомпозированных ПЗ.
 * @returns Форматированное время изготовления.
 */
const getDisplayedProductionTime = (
  item: IProductionTaskFamilyPositionRow,
  isOpen: boolean
): string => {
  // У дочерней строки время всегда относится только к её собственному количеству.
  if (item.parentProductionTaskId) return item.timeToProductionMyQuantity;

  // Закрытый родитель показывает сводное время семьи, раскрытый — собственное.
  return isOpen
    ? item.ownTimeToProductionMyQuantity
    : item.timeToProductionMyQuantity;
};

/**
 * Возвращает суммарное количество активных декомпозированных ПЗ выбранной сущности.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @returns Количество в неархивных декомпозированных ПЗ.
 */
const getChildrenQuantity = (item: IProductionTaskFamilyPositionRow): number =>
  item.children.reduce(
    (total, child) => total + Number(child.myQuantity || 0),
    0
  );

/**
 * Возвращает минимальное отображаемое количество с учетом состояния accordion.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @param isOpen - Признак раскрытого списка декомпозированных ПЗ.
 * @returns Минимум для штатного числового поля.
 */
const getMinOrderedQuantity = (
  item: IProductionTaskFamilyPositionRow,
  isOpen: boolean
): number => {
  // В закрытом виде значение включает неизменяемое количество детей.
  return isOpen ? 1 : getChildrenQuantity(item) + 1;
};

/**
 * Возвращает максимально доступное количество в формате текущего accordion.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @param isOpen - Признак раскрытого списка декомпозированных ПЗ.
 * @returns Максимум собственного либо общего количества семьи.
 */
const getMaxOrderedQuantity = (
  item: IProductionTaskFamilyPositionRow,
  isOpen: boolean
): number => {
  // Количество детей не участвует в лимите позиции открытого родительского ПЗ.
  const childrenQuantity = getChildrenQuantity(item);

  // Из сохраненного общего количества выделяем исходное количество родителя.
  const initialOwnQuantity = Math.max(
    0,
    Number(item.initialMyQuantity || 0) - childrenQuantity
  );

  // Сохраняем прежнее ограничение колонки «Своё» для количества текущего ПЗ.
  const maxOwnQuantity = Math.max(
    getOrderedQuantity(item, true),
    Math.min(
      Number(item.ordered || 0),
      initialOwnQuantity + Number(item.accessPlaned || 0)
    )
  );

  // В закрытом виде input отображает сумму родителя и его активных детей.
  return isOpen ? maxOwnQuantity : maxOwnQuantity + childrenQuantity;
};

/**
 * Преобразует отображаемое количество в собственное количество открытого ПЗ.
 * @param item - Корневая строка сущности в активной семье ПЗ.
 * @param isOpen - Признак раскрытого списка декомпозированных ПЗ.
 * @param value - Новое значение штатного числового поля.
 */
const handleInputQuantity = (
  item: IProductionTaskFamilyPositionRow,
  isOpen: boolean,
  value: string | number
): void => {
  // Пустое промежуточное значение не отправляем в модель производственного задания.
  if (value === '') return;

  // Компонент может вернуть строку, поэтому нормализуем и проверяем число один раз.
  const normalizedValue = Number(value);

  // Некорректное промежуточное значение остается только во внутреннем состоянии input.
  if (!Number.isFinite(normalizedValue)) return;

  // В закрытом виде вычитаем неизменяемый объём декомпозированных ПЗ из общего значения.
  const ownQuantity = isOpen
    ? normalizedValue
    : normalizedValue - getChildrenQuantity(item);

  // Сохраняем прежний минимальный объём позиции текущего ПЗ.
  if (ownQuantity < 1) return;

  // Родитель обновит позицию текущего ПЗ и агрегированную строку семьи.
  emit('unmount-change-quantity', item.entityPositionId, ownQuantity);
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
  // Рекурсивно добавляем действия детям, сохраняя одноуровневую структуру семьи.
  const children = item.children.map(getItemWithAction);

  // Собственное количество отделено от агрегата для стабильного v-model в accordion.
  const ownQuantity = Math.max(
    0,
    Number(item.myQuantity || 0) - getChildrenQuantity(item)
  );

  return {
    ...item,
    children,
    ownQuantity,
    popover: [
      ...(props.allowSplit && !item.parentProductionTaskId
        ? [
            {
              value: 'Декомпозировать ПЗ',
              disabled: item.transferableQuantity <= 0,
              disabledReason: 'Нельзя декомпозировать сущность с отметками',
              function: () => emit('unmount-split', item.entityPositionId)
            }
          ]
        : []),
      {
        value: 'Заказы',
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

/** Синхронизирует локальное дерево с данными семейства из родителя. */
const init = (): void => {
  state.items = props.items.map(getItemWithAction);
};

/** Запоминает переносимую корневую сущность или декомпозированное ПЗ. */
const handleDragStart = (item: IProductionTaskFamilyPositionRow): void => {
  state.draggedRowId = item.id;
};

/** Показывает допустимость переноса только внутри текущего уровня и сущности. */
const handleDragOver = (
  target: IProductionTaskFamilyPositionRow,
  event: DragEvent
): void => {
  const source = findRow(state.draggedRowId);
  const isAllowed =
    Boolean(source) &&
    source?.parentProductionTaskId === target.parentProductionTaskId &&
    (source?.parentProductionTaskId === null ||
      source?.entityPositionId === target.entityPositionId);

  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = isAllowed ? 'move' : 'none';
  }
};

/** Находит строку дерева за один линейный проход по корням и их детям. */
const findRow = (
  rowId: string | null
): IProductionTaskFamilyPositionRowWithAction | null => {
  if (!rowId) return null;

  for (const root of state.items) {
    if (root.id === rowId) return root;

    const child = root.children.find(item => item.id === rowId);
    if (child) return child;
  }

  return null;
};

/** Переставляет строку и сообщает родителю новый порядок нужного уровня. */
const handleDrop = (target: IProductionTaskFamilyPositionRow): void => {
  const source = findRow(state.draggedRowId);

  if (!source || source.id === target.id) {
    resetDrag();
    return;
  }

  if (
    source.parentProductionTaskId !== target.parentProductionTaskId ||
    (source.parentProductionTaskId !== null &&
      source.entityPositionId !== target.entityPositionId)
  ) {
    resetDrag();
    return;
  }

  if (source.parentProductionTaskId === null) {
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
  } else {
    const root = state.items.find(item =>
      item.children.some(child => child.id === source.id)
    );

    if (root) {
      const oldIndex = root.children.findIndex(item => item.id === source.id);
      const newIndex = root.children.findIndex(item => item.id === target.id);

      if (oldIndex >= 0 && newIndex >= 0) {
        const [moved] = root.children.splice(oldIndex, 1);
        root.children.splice(newIndex, 0, moved);
        emit(
          'unmount-reorder-subtasks',
          root.children.map(item => item.productionTaskId)
        );
      }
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

<style scoped>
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

.production-task-family-position-table__td_handle,
.production-task-family-position-table__td_toggle {
  cursor: pointer;
}

.production-task-family-position-table__td_handle {
  cursor: move;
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

.production-task-family-position-table__chevron {
  transition: transform 0.3s ease;
  transform: rotate(-90deg);
}

.production-task-family-position-table__chevron_open {
  transform: rotate(0deg);
}

.production-task-family-position-table__chevron_hidden {
  opacity: 0;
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

.production-task-family-position-table
  :deep(.production-task-family-position-table__row_child td) {
  background-color: var(--table-surface-accent);
}
</style>
