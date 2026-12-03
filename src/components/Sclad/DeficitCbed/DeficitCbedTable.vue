<template>
  <YTable
    ref="table"
    class="deficit-cbed-table__table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-cbed-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="deficit-cbed-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-ThCheckbox`"
        >
          <div class="deficit-cbed-table__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              data-tour-id="DeficitCbed-HeadRow-CheckAllCheckbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-ThCheckbox-Checkbox`"
              :disabled="isDisabledAllSelected"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th_popover"
          data-tour-id="DeficitCbed-HeadRow-Popover"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="deficit-cbed-table__th_number"
          data-tour-id="DeficitCbed-HeadRow-Number"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_designation"
          data-tour-id="DeficitCbedTable-Designation"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('designation')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_name"
          data-tour-id="DeficitCbedTable-Name"
          :class="{
            'deficit-cbed-table__th_selected': props.selectedColumns.has('name')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <TableThSort
          v-model="
            state.sortedThColumns[
              ProductionPlanSortField.warehouseReadinessDate
            ].sortDesc
          "
          class="deficit-cbed-table__th deficit-cbed-table__th_date-ready"
          data-tour-id="DeficitCbedTable-DateReady"
          :class="{
            'deficit-cbed-table__th_selected': props.selectedColumns.has(
              'warehouseReadinessDate'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDateShipment`"
          :disabled="isLoading || isPaginating"
          @unmount-change="handleChangeSortTh"
        >
          Дата требуемой готовности склада
        </TableThSort>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_deficit"
          data-tour-id="DeficitCbedTable-Deficit"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('deficit')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDeficit`"
        >
          Общий дефицит
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_demand"
          data-tour-id="DeficitCbedTable-Demand"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('orderDemand')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDemand`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Потребность по заказам"
            position="top-center"
            :data-testid="`${dataTestid}-HeadRow-ThDemand-Tooltip`"
          >
            Потребность...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_remaining"
          data-tour-id="DeficitCbedTable-Remaining"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('remaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThRemaining`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_status"
          data-tour-id="DeficitCbedTable-Status"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('status')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThStatus`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_min-remaining"
          data-tour-id="DeficitCbedTable-MinRemaining"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('minRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThMinRemaining`"
        >
          Мин. остаток
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_recommend-remaining"
          data-tour-id="DeficitCbedTable-RecommendedRemaining"
          :class="{
            'deficit-cbed-table__th_selected': props.selectedColumns.has(
              'recommendedRemaining'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-ThRecommendRemaining`"
        >
          Рек. остаток
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_time-norm"
          data-tour-id="DeficitCbedTable-TimeNorm"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('timeNorm')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThTimeNorm`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Норма времени на одну единицу чч:мм"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThTimeNorm-Tooltip`"
          >
            Норма времени на одну единицу чч:мм
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_quantity"
          data-tour-id="DeficitCbedTable-Quantity"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('ownQuantity')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThQuantity`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Кол-во (по ум.=рекомендуемому кол-ву)"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThQuantity-Tooltip`"
          >
            СВОЕ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_order-by-production"
          data-tour-id="DeficitCbedTable-OrderByProduction"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('ordered')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThOrderByProduction`"
        >
          Заказано на складе
        </YTableTh>

        <YTableTh
          class="deficit-cbed-table__th deficit-cbed-table__th_real-remaning"
          data-tour-id="DeficitCbedTable-RealRemaining"
          :class="{
            'deficit-cbed-table__th_selected':
              props.selectedColumns.has('realRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThRealRemaining`"
        >
          <YTooltip
            class="deficit-cbed-table__tooltip"
            hint="Реальный остаток с учетом планируемых отгрузок и планируемого производтсва"
            hint-class="deficit-cbed-table__hint deficit-cbed-table__hint_real-remaining"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThRealRemaining-Tooltip`"
          >
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="deficit-cbed-table__search"
        data-tour-id="DeficitCbed-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="deficit-cbed-table__row">
          <YTableTd v-for="i in 16" :key="i" class="deficit-cbed-table__td">
            <YSkeleton class="deficit-cbed-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(cbed, inx) of state.items"
          :key="cbed.id"
          class="deficit-cbed-table__row"
          :data-testid="`${dataTestid}-Row${cbed.id}`"
          @mousedown="handleChangeSelectCbed(!cbed.isSelected, cbed)"
        >
          <!-- Checkbox -->
          <YTableTd
            class="deficit-cbed-table__td"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox`"
            @click.stop="handleChangeSelectCbed(!cbed.isSelected, cbed)"
            @mousedown.stop
          >
            <div
              class="deficit-cbed-table__wrapper"
              :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox-Wrapper`"
            >
              <YCheckbox
                v-model="cbed.isSelected"
                size="small"
                :data-testid="`${dataTestid}-Row${cbed.id}-TdCheckbox-Wrapper-Checkbox`"
                @change="value => handleChangeSelectCbed(value, cbed)"
                @click.stop
                @mousedown.stop
              />
            </div>
          </YTableTd>

          <!-- Действия -->
          <YTableTd
            class="deficit-cbed-table__td"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdPopover`"
            @click.stop="togglePopover(cbed.id, $event)"
            @mousedown.stop
          >
            <div class="deficit-cbed-table__wrapper">
              <ActionPopover
                tooltip="Список заказов, Примечание"
                :data-testid="`${dataTestid}-Row${cbed.id}-TdPopover-Popover`"
                :is-show="statePopover.popoverOpen[cbed.id]"
                :options="cbed.popover"
                @close="closePopover(cbed.id)"
              />
            </div>
          </YTableTd>

          <!-- № -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdIndex`"
          >
            {{ inx + 1 }}
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="deficit-cbed-table__td"
            :class="{
              color_red: !cbed.actualShipment
            }"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdDesignation`"
          >
            {{ cbed.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="CBEDS_VIEW_PERMISSION"
            class="deficit-cbed-table__td"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdName`"
            @click.stop="handleClickOnName(cbed)"
            @mousedown.stop
          >
            <TableNameCell
              :attention="cbed.attention"
              :data-testid="`${dataTestid}-Row${cbed.id}-TdName-TableNameCell`"
              :description="cbed.description"
              :discontinued="cbed.discontinued"
              :is-ordered-by-stock-order="cbed.isOrderedByStockOrder"
            >
              {{ cbed.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Дата требуемой готовности склада -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :class="{
              'deficit-cbed-table__td_warehouse-readiness-date_attention':
                isWarehouseReadinessDateNeedsAttention(
                  cbed.warehouseReadinessDate,
                  true
                )
            }"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdPlanDate`"
          >
            {{ cbed.warehouseReadinessDate }}
          </YTableTd>

          <!-- Общий дефицит -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :class="{
              'deficit-cbed-table__td_normal': cbed.deficit >= 0,
              'deficit-cbed-table__td_red': cbed.deficit < 0
            }"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdDeficit`"
          >
            {{ cbed.deficit }}
          </YTableTd>

          <!-- Потребность по заказам склада -->
          <YTableTd
            class="deficit-cbed-table__td center link"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdDemand`"
            @click.stop="handleClickOnDemand(cbed)"
            @mousedown.stop
          >
            {{ cbed.demand }}
          </YTableTd>

          <!-- Остаток -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdRemaining`"
          >
            {{ cbed.remaining }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="deficit-cbed-table__td"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdOrderedStatus`"
          >
            <div class="deficit-cbed-table__wrapper">
              <YBadges disabled :text="cbed.status" :type="cbed.statusType" />
            </div>
          </YTableTd>

          <!-- Минимальный остаток -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdMinStock`"
          >
            {{ cbed.minRemaining }}
          </YTableTd>

          <!-- Рекомендуемый остаток -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdRecStock`"
          >
            {{ cbed?.recommendedRemaining }}
          </YTableTd>

          <!-- Норма времени на одну единицу -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdNormTime`"
          >
            {{ cbed.timeNorm }}
          </YTableTd>

          <!-- СВОЕ -->
          <YTableTd
            class="deficit-cbed-table__td"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdOwnQty`"
          >
            <YInputNumber
              v-model="cbed.myQuantity"
              class="deficit-cbed-table__input secondary"
              size="small"
              is-integer
              :data-testid="`${dataTestid}-Row${cbed.id}-TdOwnQty-Input`"
              :min="0"
              @click.stop
              @mousedown.stop
              @update:model-value="value => handleInputCount(cbed, value)"
            />
          </YTableTd>

          <!-- Заказано на складе -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdOrderedByProduction`"
          >
            {{ cbed.orderedByProduction }}
          </YTableTd>

          <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
          <YTableTd
            class="deficit-cbed-table__td center"
            :class="{
              'deficit-cbed-table__td_normal': cbed.realRemaining >= 0,
              'deficit-cbed-table__td_red': cbed.realRemaining < 0
            }"
            :data-testid="`${dataTestid}-Row${cbed.id}-TdRealStock`"
          >
            {{ cbed.realRemaining }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="deficit-cbed-table__row">
        <YTableTd v-for="i in 16" :key="i" class="deficit-cbed-table__td">
          <YSkeleton class="deficit-cbed-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${dataTestid}-Modal-Description`"
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrderModal"
          :type="EntityTypes.cbed"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelongModal"
          :type="IzdType.cbed"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  IDeficitCbedItem,
  IDeficitCbedTableEmit,
  IDeficitCbedTableItem,
  IDeficitCbedTableProps
} from '@/components/Sclad/DeficitCbed/interface/interface';
import usePopover from '@/extensions/popover/use-popover';
import {
  ITableItemPopover,
  ITableSortThItem
} from '@/UI/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  EntityTypes,
  IzdType,
  ModelStockOrder,
  ModelStockOrderItem,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import type { TWarehouseReadinessSortField } from '@/utils/interface/sorting';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import { CBEDS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

defineOptions({
  name: 'DeficitCbedTable'
});

const props = withDefaults(defineProps<IDeficitCbedTableProps>(), {
  dataTestid: 'DeficitCbedTable',
  isErrorFetch: false,
  selectedColumns: () => new Set()
});
const emit = defineEmits<IDeficitCbedTableEmit>();

/**
 * Запрашивает повторную загрузку дефицита сборочных единиц у родителя.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими параметрами таблицы.
  emit('unmount-refresh');
};

const { closePopover, state: statePopover, togglePopover } = usePopover();
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();

const state = reactive<{
  items: IDeficitCbedTableItem[];
  selectedItems: IDeficitCbedTableItem[];
  isAllSelected: boolean;
  searchValue: string;
  selectedId: number | null;
  isShowCbedModal: boolean;
  isShowDescriptionModal: boolean;
  isShowOrderModal: boolean;
  isShowBelongModal: boolean;
  description: string;
  sortedThColumns: Record<
    TWarehouseReadinessSortField,
    ITableSortThItem<TWarehouseReadinessSortField>
  >;
}>({
  items: [],
  selectedItems: [],
  isAllSelected: false,
  searchValue: props.searchValue || '',
  selectedId: null,
  isShowCbedModal: false,
  isShowDescriptionModal: false,
  isShowOrderModal: false,
  isShowBelongModal: false,
  description: '',
  sortedThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  }
});

const isDisabledAllSelected = computed(() => {
  return state.items.length === 0;
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountPaginate = (value: boolean): void => {
  emit('unmount-paginate', value);
};

/**
 * Передает выбранные правила сортировки родительскому компоненту.
 */
const handleChangeSortTh = (): void => {
  // Отправляем массив правил в том же формате, который принимает API.
  emit('unmount-sort', Object.values(state.sortedThColumns));
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const unmountChangeStockOrderItem = (
  newItem: ModelStockOrderItem,
  oldItem: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newItem, oldItem);
};

const unmountCloseModal = (): void => {
  state.selectedId = null;
  state.isShowCbedModal = false;
  state.isShowOrderModal = false;
  state.isShowBelongModal = false;
  state.isShowBelongModal = false;
  state.description = '';
  state.isShowDescriptionModal = false;
};

watch(
  () => props.searchValue,
  () => {
    state.searchValue = props.searchValue;
  }
);

watch(
  () => props.items,
  () => {
    initItems();
    setAllSelect();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает клик по ячейки "Наименование"
 *
 * Открывает модальное окно сборки
 * @param cbed
 */
const handleClickOnName = (cbed: IDeficitCbedTableItem): void => {
  state.selectedId = cbed.id;
  state.isShowCbedModal = true;
};

/**
 * Обрабатывает клик по ячейки "Потребность по заказам"
 *
 * Открывает модальное окно принадлежности
 * @param cbed
 */
const handleClickOnDemand = (cbed: IDeficitCbedTableItem): void => {
  state.selectedId = cbed.id;
  state.isShowBelongModal = true;
};

/**
 * Обрабатывает клик по строке "Заказы"
 *
 * Открывает модальное окно с заказами
 * @param cbed
 */
const handleClickOnOrder = (cbed: IDeficitCbedItem): void => {
  state.selectedId = cbed.id;
  state.isShowOrderModal = true;
};

/**
 * Обрабатывает клик по строчке "Примечание"
 *
 * Открывает модальное окно с примечанием
 * @param cbed
 */
const handleClickOnDescription = (cbed: IDeficitCbedItem): void => {
  state.description = cbed.description;
  state.isShowDescriptionModal = true;
};

/**
 * Обрабатывает изменения в колонке "СВОЕ"
 * @param cbed
 * @param value
 */
const handleInputCount = (cbed: IDeficitCbedTableItem, value: string): void => {
  cbed.myQuantity = Number(value);

  if (cbed.isSelected)
    emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
};

/**
 * Иницилизирует items для использования их в таблице
 */
const initItems = (): void => {
  const oldItems: IDeficitCbedTableItem[] = JSON.parse(
    JSON.stringify(state.items)
  );

  // формируем необходимые дополнительные поля
  state.items = props.items.map(item => ({
    ...item,
    ...getPopoverOptions(item),
    // устанавливаем выбор, если он уже был сделан у старых элементов
    isSelected: oldItems.find(i => i.id === item.id)?.isSelected || false
  }));
};

/**
 * Возвращает опции для поповера по сборке
 * @param cbed
 */
const getPopoverOptions = (cbed: IDeficitCbedItem): ITableItemPopover => {
  return {
    popover: [
      {
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => {
          handleClickOnOrder(cbed);
        }
      },

      {
        value: 'Примечание',
        function: () => {
          handleClickOnDescription(cbed);
        }
      }
    ]
  };
};

/**
 * Обрабатывает событие нажатия на глобальные checkbox
 * @param isSelected
 */
const handleChangeAllSelected = (isSelected: boolean): void => {
  state.items.forEach(item => {
    item.isSelected = isSelected;
  });

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
};

/**
 * Обрабатывает изменение чекбокса у конкретного элемента
 * @param isSelected
 * @param cbed
 */
const handleChangeSelectCbed = (
  isSelected: boolean,
  cbed: IDeficitCbedTableItem
): void => {
  cbed.isSelected = isSelected;

  setSelectedItems();

  emit('unmount-select', JSON.parse(JSON.stringify(state.selectedItems)));
  setAllSelect();
};

/**
 * Устанавливает выбор глобального чекбокса в зависимости от выбора всех остальных элементов в таблицы
 */
const setAllSelect = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.items.every(product => product.isSelected);
};

/**
 * Устанавливаем выбранные элементы в поле selectedItems
 */
const setSelectedItems = (): void => {
  state.selectedItems = state.items.filter(product => product.isSelected);
};

/**
 * Сбрасывает выбранные элементы
 */
const resetSelectedItems = (): void => {
  state.items.forEach(item => {
    item.isSelected = false;
  });

  state.selectedItems = [];

  setAllSelect();

  emit('unmount-select', state.selectedItems);
};

onMounted(() => {
  initItems();
});

defineExpose({
  resetSelectedItems
});
</script>

<style scoped>
th.deficit-cbed-table__th_selected {
  background-color: var(--table-surface-accent);
}

th.deficit-cbed-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-cbed-table__th_checkbox {
  width: 26px;
}

.deficit-cbed-table__th_popover {
  width: 26px;
}

.deficit-cbed-table__th_number {
  width: 40px;
}

.deficit-cbed-table__th_designation {
  width: 140px;
}

.deficit-cbed-table__th_name {
  width: 180px;
}

.deficit-cbed-table__th_date-ready {
  width: 100px;
}

.deficit-cbed-table__th_deficit {
  width: 80px;
}

.deficit-cbed-table__th_demand {
  width: 80px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-cbed-table__th_remaining,
.deficit-cbed-table__th_min-remaining,
.deficit-cbed-table__th_recommend-remaining {
  width: 70px;
}

.deficit-cbed-table__th_status {
  width: 100px;
}

.deficit-cbed-table__th_time-norm {
  width: 80px;
}

.deficit-cbed-table__th_quantity {
  width: 80px;
}

.deficit-cbed-table__th_order-by-production,
.deficit-cbed-table__th_real-remaning {
  width: 80px;
}

.deficit-cbed-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.deficit-cbed-table__td {
  position: relative;
}

.deficit-cbed-table__td_normal {
  color: var(--text-primary);
}

.deficit-cbed-table__td_red {
  color: var(--status-errorDark);
}

.deficit-cbed-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.deficit-cbed-table__wrapper {
  display: flex;
  flex-shrink: 0;
  justify-content: center;
}

.deficit-cbed-table__input {
  width: 100%;
}

:global(.tooltip-yui-kit__hint.deficit-cbed-table__hint_real-remaining) {
  width: 324px;
}

.deficit-cbed-table__search {
  max-width: 590px;
}

.deficit-cbed-table__skeleton {
  min-height: 1lh;
}

.deficit-cbed-table__td:nth-child(14) .deficit-cbed-table__skeleton {
  min-height: 30px;
}
</style>
