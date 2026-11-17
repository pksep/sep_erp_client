<template>
  <YTable
    class="deficit-material-table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-paginate="
      (isCanPaginate: boolean) => $emit('unmount-paginate', isCanPaginate)
    "
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-material-table__head-row"
        :data-testid="`${dataTestid}-headRow`"
      >
        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_checkbox"
          :data-testid="`${dataTestid}-HeadRow-CheckboxTh`"
        >
          <div class="deficit-material-table__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              class="deficit-material-table__checkbox"
              data-tour-id="DeficitMaterial-HeadRow-CheckAllCheckbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-CheckboxTh-Checkbox`"
              :disabled="isAllSelectDiabled"
              @change="(isSelect: boolean) => handleChangeAllSelect(isSelect)"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_popover"
          data-tour-id="DeficitMaterial-HeadRow-Popover"
          :data-testid="`${dataTestid}-HeadRow-PopoverTh`"
        />

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_number"
          data-tour-id="DeficitMaterial-HeadRow-Number"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-NumberTh`"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_name"
          data-tour-id="DeficitMaterialTable-Name"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('name')
          }"
          :data-testid="`${dataTestid}-HeadRow-NameTh`"
        >
          Наименование
        </YTableTh>

        <TableThSort
          v-model="
            state.sortedThColumns[MaterialDeficitSortField.plannedDeliveryDate]
              .sortDesc
          "
          class="deficit-material-table__th deficit-material-table__th_date-warehouse"
          data-tour-id="DeficitMaterialTable-DateReady"
          :class="{
            'deficit-material-table__th_selected': props.selectedColumns.has(
              'plannedDeliveryDate'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-DateWarehouseTh`"
          :disabled="isLoading || isPaginating"
          @unmount-change="handleChangeSortTh"
        >
          Планируемая дата прихода
        </TableThSort>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_date-shipment"
          data-tour-id="DeficitMaterialTable-DateShipment"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('shipmentDate')
          }"
          :data-testid="`${dataTestid}-HeadRow-DateShipmentTh`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_in-kit"
          data-tour-id="DeficitMaterialTable-InKit"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('inKit')
          }"
          :data-testid="`${dataTestid}-HeadRow-InKitTh`"
        >
          В наборах
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_measurement"
          data-tour-id="DeficitMaterialTable-Measurement"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('measurement')
          }"
          :data-testid="`${dataTestid}-HeadRow-MeasurementTh`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit"
          data-tour-id="DeficitMaterialTable-Deficit"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('deficit')
          }"
          :data-testid="`${dataTestid}-HeadRow-DeficitTh`"
        >
          Общий дефицит
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_demand"
          data-tour-id="DeficitMaterialTable-Demand"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('orderDemand')
          }"
          :data-testid="`${dataTestid}-HeadRow-DemandTh`"
        >
          Потребность по ЗС
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_remaining"
          data-tour-id="DeficitMaterialTable-Remaining"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('remaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-RemainingTh`"
        >
          Остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_status"
          data-tour-id="DeficitMaterialTable-Status"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('status')
          }"
          :data-testid="`${dataTestid}-HeadRow-StatusTh`"
        >
          Статус
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_min-remaining"
          data-tour-id="DeficitMaterialTable-MinRemaining"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('minRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-MinRemainingTh`"
        >
          Мин. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_recommended-remaining"
          data-tour-id="DeficitMaterialTable-RecommendedRemaining"
          :class="{
            'deficit-material-table__th_selected': props.selectedColumns.has(
              'recommendedRemaining'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-RecommendedRemainingTh`"
        >
          Рек. остаток
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_quantity"
          data-tour-id="DeficitMaterialTable-Quantity"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('ownQuantity')
          }"
          :data-testid="`${dataTestid}-HeadRow-QuantityTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Кол-во (по ум.=рекомендуемому кол-ву)"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-QuantityTh-Tooltip`"
          >
            СВОЕ
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_ordered"
          data-tour-id="DeficitMaterialTable-Ordered"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('ordered')
          }"
          :data-testid="`${dataTestid}-HeadRow-OrderedTh`"
        >
          Заказано
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_deficit-with-production"
          data-tour-id="DeficitMaterialTable-DeficitWithProduction"
          :class="{
            'deficit-material-table__th_selected': props.selectedColumns.has(
              'deficitWithIncoming'
            )
          }"
          :data-testid="`${dataTestid}-HeadRow-DeficitWithProductionTh`"
        >
          Дефицит с учетом прихода
        </YTableTh>

        <YTableTh
          class="deficit-material-table__th deficit-material-table__th_real-remaining"
          data-tour-id="DeficitMaterialTable-RealRemaining"
          :class="{
            'deficit-material-table__th_selected':
              props.selectedColumns.has('realRemaining')
          }"
          :data-testid="`${dataTestid}-HeadRow-RealRemainingTh`"
        >
          <YTooltip
            class="deficit-material-table__tooltip"
            hint="Реальный остаток с учетом планируемых отгрузок и планируемого производства"
            hint-class="deficit-material-table__hint deficit-material-table__hint_real-remaining"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-RealRemainingTh-Tooltip`"
          >
            Реальный остаток...
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="deficit-material-table__search"
        data-tour-id="DeficitMaterial-Search"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow
          v-for="l in 25"
          :key="l"
          class="deficit-material-table__row"
          :data-testid="`${dataTestid}-SkeletonRow${l}`"
        >
          <YTableTd
            v-for="i in 18"
            :key="i"
            class="deficit-material-table__td"
            :data-testid="`${dataTestid}-SkeletonRow${l}-Td${i}`"
          >
            <YSkeleton
              class="deficit-material-table__skeleton"
              :data-testid="`${dataTestid}-SkeletonRow${l}-Td${i}-Skeleton`"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <template v-for="(item, idx) in state.items" :key="item.id">
          <YTableRow
            class="deficit-material-table__row deficit-material-table__row_item"
            :data-testid="`${dataTestid}-Table-Row${item.id}`"
            @click="handleChangeSelectItem(!item.isSelected, item)"
          >
            <!-- checkbox -->
            <YTableTd
              class="deficit-material-table__td"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdCheckbox`"
              :rowspan="item.unitItems?.length + 1"
            >
              <div
                class="deficit-material-table__wrapper"
                :data-testid="`${dataTestid}-Table-Row${item.id}-TdCheckbox-Wrapper`"
              >
                <YCheckbox
                  v-model="item.isSelected"
                  class="deficit-material-table__checkbox"
                  size="small"
                  :data-testid="`${dataTestid}-Table-Row${item.id}-TdCheckbox-Checkbox`"
                  @change="
                    (isSelect: boolean) =>
                      handleChangeSelectItem(isSelect, item)
                  "
                  @click.stop
                />
              </div>
            </YTableTd>

            <!-- popover -->
            <YTableTd
              class="deficit-material-table__td"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdPopover`"
              :rowspan="item.unitItems?.length + 1"
              @click.stop="togglePopover(item.id, $event)"
            >
              <div
                class="deficit-material-table__wrapper"
                :data-testid="`${dataTestid}-Table-Row${item.id}-TdPopover-Wrapper`"
              >
                <ActionPopover
                  class="deficit-material-table__popover"
                  tooltip="Список заказов и др."
                  :data-testid="`${dataTestid}-Table-Row${item.id}-TdPopover-Popover`"
                  :is-show="statePopover.popoverOpen[item.id]"
                  :options="item.popover"
                  @close="closePopover(item.id)"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdNumber`"
              :rowspan="item.unitItems?.length + 1"
            >
              {{ idx + 1 }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="CATALOG_MATERIALS_PERMISSIONS.view"
              class="deficit-material-table__td deficit-material-table__td_name"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdName`"
              :rowspan="item.unitItems?.length + 1"
              @click.stop="handleClickOnName(item)"
            >
              <TableNameCell
                class="deficit-material-table__name-cell"
                :attention="item.attention"
                :data-testid="`${dataTestid}-Table-Row${item.id}-TdName-NameCell`"
                :description="item.description"
                :discontinued="item.discontinued"
                :is-link="false"
                :is-ordered-by-stock-order="item.isOrderedByStockOrder"
              >
                <div class="deficit-material-table__name-content">
                  <span class="link deficit-material-table__name">{{
                    item.name
                  }}</span>

                  <div
                    v-if="getMaterialAliasesForDisplay(item).length"
                    class="deficit-material-table__aliases"
                  >
                    <span
                      v-for="materialAlias in getMaterialAliasesForDisplay(
                        item
                      )"
                      :key="`${item.id}-${materialAlias.alias}-${materialAlias.default}`"
                      class="deficit-material-table__alias-badge"
                    >
                      {{ materialAlias.alias }}
                    </span>
                  </div>
                </div>
              </TableNameCell>
            </YTableTd>

            <!-- Планируемая дата прихода -->
            <YTableTd
              class="deficit-material-table__td center"
              :class="{
                'deficit-material-table__td_warehouse-readiness-date_attention':
                  isWarehouseReadinessDateNeedsAttention(
                    item.plannedDeliveryDate,
                    true
                  )
              }"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdWarehouseReadinessDate`"
              :rowspan="item.unitItems?.length + 1"
            >
              {{ item.plannedDeliveryDate }}
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdDateShipment`"
              :rowspan="item.unitItems?.length + 1"
            >
              {{ item.dateShipment }}
            </YTableTd>

            <!-- in_kit -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-TdInKit`"
              :rowspan="item.unitItems?.length + 1"
            >
              {{ item.inKit }}
            </YTableTd>
          </YTableRow>

          <YTableRow
            v-for="(unit, unitIdx) of item.unitItems"
            :key="`${item.id}-${unit.measurement}`"
            class="deficit-material-table__row deficit-material-table__row_unit"
            :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}`"
            @click="handleChangeSelectItem(!item.isSelected, item)"
          >
            <!-- ЕИ -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdMeasurement`"
            >
              {{ unit.measurement }}
            </YTableTd>

            <!-- Дефицит -->
            <YTableTd
              class="deficit-material-table__td center"
              :class="{
                'deficit-material-table__td_deficit': unit.deficit < 0
              }"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdDeficit`"
            >
              {{ unit.deficit }}
            </YTableTd>

            <!-- Потребность по заказам склада -->
            <YTableTd
              class="deficit-material-table__td center link"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdDemand`"
              @click.stop="handleClickOnDemand(item)"
            >
              {{ unit.demand }}
            </YTableTd>

            <!-- Остаток -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdRemaining`"
            >
              {{ unit.remaining }}
            </YTableTd>

            <!-- Статус -->
            <YTableTd
              class="deficit-material-table__td"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdStatus`"
            >
              <YBadges
                class="deficit-material-table__badges"
                disabled
                :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdStatus-Badges`"
                :text="unit.status"
                :type="unit.statusType"
              />
            </YTableTd>

            <!-- Минимальный остаток -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdMinRemaining`"
            >
              {{ unit.minRemaining }}
            </YTableTd>

            <!-- Рекомендуемый остаток -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdRecommendedRemaining`"
            >
              {{ unit.recommendedRemaining }}
            </YTableTd>

            <!-- СВОЕ -->
            <YTableTd
              class="deficit-material-table__td"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdMyQuantity`"
              @click.stop
            >
              <YInputNumber
                v-model="unit.myQuantity"
                class="deficit-material-table__input secondary"
                size="small"
                :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdMyQuantity-Input`"
                @update:modelValue="value => handleInputCount(unit, value)"
              />
            </YTableTd>

            <!-- Заказано -->
            <YTableTd
              class="deficit-material-table__td center"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdOrdered`"
            >
              {{ unit.ordered }}
            </YTableTd>

            <!-- Дефицит с учетом прихода -->
            <YTableTd
              class="deficit-material-table__td center"
              :class="{
                'deficit-material-table__td_deficit':
                  unit.deficitWithProduction < 0
              }"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdDeficitWithProduction`"
            >
              {{ unit.deficitWithProduction }}
            </YTableTd>

            <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
            <YTableTd
              class="deficit-material-table__td center"
              :class="{
                'deficit-material-table__td_deficit': unit.realReamining < 0
              }"
              :data-testid="`${dataTestid}-Table-Row${item.id}-UnitRow${unitIdx}-TdRealRemaining`"
            >
              {{ unit.realReamining }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow
        v-if="isPaginating"
        class="deficit-material-table__row"
        :data-testid="`${dataTestid}-PaginatingRow`"
      >
        <YTableTd
          v-for="i in 18"
          :key="i"
          class="deficit-material-table__td"
          :data-testid="`${dataTestid}-PaginatingRow-Td${i}`"
        >
          <YSkeleton
            class="deficit-material-table__skeleton"
            :data-testid="`${dataTestid}-PaginatingRow-Td${i}-Skeleton`"
          />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMaterialModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalNeedShipmentsToSclad`"
          :open="state.isShowBelonginModal"
          :type="IzdType.material"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalShipmentsToIzed`"
          :open="state.isShowOrderModal"
          :type="EntityTypes.material"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${dataTestid}-ModalDescription`"
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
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
  IDeficitMaterialTableEmit,
  IDeficitMaterialItem,
  IDeficitMaterialItemWithActions,
  IDeficitMaterialTableProps,
  IDeficitMaterialUnitItem
} from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';
import usePopover from '@/extensions/popover/use-popover';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  EntityTypes,
  IzdType,
  MaterialDeficitSortField
} from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import { CATALOG_MATERIALS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);

defineOptions({
  name: 'DeficitMaterialTable'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();
const props = withDefaults(defineProps<IDeficitMaterialTableProps>(), {
  dataTestid: 'DeficitMaterialTable',
  selectedColumns: () => new Set()
});

const emits = defineEmits<IDeficitMaterialTableEmit>();

const state = reactive<{
  items: IDeficitMaterialItemWithActions[];
  isAllSelected: boolean;
  selectedItems: IDeficitMaterialItem[];
  selectedId: number | number;
  isShowMaterialModal: boolean;
  isShowBelonginModal: boolean;
  isShowOrderModal: boolean;
  isShowDescriptionModal: boolean;
  searchValue: string;
  description: string;
  sortedThColumns: Record<
    MaterialDeficitSortField,
    ITableSortThItem<MaterialDeficitSortField>
  >;
}>({
  items: [],
  isAllSelected: false,
  selectedItems: [],
  selectedId: null,
  isShowMaterialModal: false,
  isShowBelonginModal: false,
  isShowOrderModal: false,
  isShowDescriptionModal: false,
  searchValue: props.searchValue || '',
  description: '',
  sortedThColumns: {
    [MaterialDeficitSortField.plannedDeliveryDate]: {
      sortDesc: undefined,
      sortField: MaterialDeficitSortField.plannedDeliveryDate
    }
  }
});

const isAllSelectDiabled = computed(() => {
  return state.items.length === 0 ? true : false;
});

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

const unmountCloseModal = (): void => {
  state.selectedId = null;
  state.description = '';
  state.isShowMaterialModal = false;
  state.isShowBelonginModal = false;
  state.isShowOrderModal = false;
  state.isShowDescriptionModal = false;
};

const unmountSearch = (value: string): void => {
  emits('unmount-search', value);
};

const getMaterialAliasesForDisplay = (
  item: IDeficitMaterialItemWithActions
) => {
  const normalizedSearch = state.searchValue.trim().toLowerCase();

  if (!normalizedSearch) return [];
  if (!Array.isArray(item.aliases_snapshot)) return [];

  const materialName = item.name.trim().toLowerCase();

  return item.aliases_snapshot.filter(
    materialAlias =>
      typeof materialAlias?.alias === 'string' &&
      materialAlias.alias.trim() !== '' &&
      materialAlias.alias.trim().toLowerCase() !== materialName &&
      materialAlias.alias.toLowerCase().includes(normalizedSearch)
  );
};

/**
 * Передает выбранные правила сортировки родительскому компоненту.
 */
const handleChangeSortTh = (): void => {
  // Отправляем массив правил в том же формате, который принимает API.
  emits('unmount-sort', Object.values(state.sortedThColumns));
};

const handleClickOnName = (material: IDeficitMaterialItemWithActions): void => {
  state.selectedId = material.id;
  state.isShowMaterialModal = true;
};

const handleClickOnDemand = (
  meterial: IDeficitMaterialItemWithActions
): void => {
  state.selectedId = meterial.id;
  state.isShowBelonginModal = true;
};

/**
 * Обрабатывает изменение селекта у элемента
 * @param isSelected
 * @param item
 */
const handleChangeSelectItem = (
  isSelected: boolean,
  item: IDeficitMaterialItemWithActions
): void => {
  item.isSelected = isSelected;

  setSelectedItems();

  emits('unmount-select', state.selectedItems);

  setAllSelect();
};

/**
 * Обрабатывает изменение глобального селекта
 * @param isSelect
 */
const handleChangeAllSelect = (isSelect: boolean): void => {
  state.items.forEach(product => {
    product.isSelected = isSelect;
  });

  setSelectedItems();

  emits('unmount-select', state.selectedItems);
};

/**
 * Устанавливает глобальному селекту значение в зависимости выбранны все или нет
 */
const setAllSelect = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.items.every(item => item.isSelected);
};

/**
 * Запрашивает повторную загрузку дефицита материалов у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими параметрами таблицы.
  emits('unmount-refresh');
};

/**
 * Обрабатывает изменения input
 * @param item
 * @param value
 */
const handleInputCount = (
  item: IDeficitMaterialUnitItem,
  value: number
): void => {
  item.myQuantity = value;

  emits('unmount-select', state.selectedItems);
};

/**
 * Устанавливает выбранные  id в переменную
 */
const setSelectedItems = (): void => {
  state.selectedItems = state.items.filter(item => item.isSelected);
};

const init = (): void => {
  const oldItems: IDeficitMaterialItemWithActions[] = JSON.parse(
    JSON.stringify(state.items)
  );

  const originItems: IDeficitMaterialItem[] = JSON.parse(
    JSON.stringify(props.items)
  );

  state.items = originItems.map(item => ({
    ...item,
    isSelected: oldItems.find(i => i.id === item.id)?.isSelected || false,
    popover: [
      {
        value: 'Список заказов',
        permission: ORDERS_LIST_VIEW_POLICY,
        function: () => {
          state.selectedId = item.id;
          state.isShowOrderModal = true;
        }
      },
      {
        value: 'Примечание',
        function: () => {
          state.description = item.description;
          state.isShowDescriptionModal = true;
        }
      }
    ]
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.deficit-material-table__th_selected {
  background-color: var(--table-surface-accent);
}

th.deficit-material-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.deficit-material-table__th_checkbox {
  width: 26px;
}

.deficit-material-table__th_popover {
  width: 26px;
}

.deficit-material-table__th_number {
  width: 40px;
}

.deficit-material-table__th_name {
  width: 180px;
}
.deficit-material-table__th_real-remaining,
.deficit-material-table__th_date-shipment {
  width: 90px;
}

.deficit-material-table__th_in-kit {
  width: 70px;
}

.deficit-material-table__th_date-urgency {
  width: 100px;
}

.deficit-material-table__th_ordered {
  width: 80px;
}

.deficit-material-table__th_date-warehouse {
  width: 100px;
}

.deficit-material-table__th_measurement {
  width: 50px;
}

.deficit-material-table__th_quantity {
  width: 80px;
}

.deficit-material-table__th_quantity {
  width: 80px;
}

.deficit-material-table__th_deficit {
  width: 80px;
}

.deficit-material-table__th_demand {
  width: 80px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.deficit-material-table__th_remaining,
.deficit-material-table__th_min-remaining,
.deficit-material-table__th_recommended-remaining {
  width: 70px;
}

.deficit-material-table__th_status {
  width: 100px;
}

.deficit-material-table__th_deficit-with-production {
  width: 80px;
}

.deficit-material-table__row_item:first-child:has(
    + .deficit-material-table__row_unit
  )
  + .deficit-material-table__row_unit
  .deficit-material-table__td {
  border-top: 0.5px transparent solid;
}

.deficit-material-table__row_unit .deficit-material-table__td {
  border-left: 0.5px var(--border-table) solid;
}

.deficit-material-table__row_item:has(
    + .deficit-material-table__row_unit:last-child
  )
  .deficit-material-table__td {
  border-bottom: 0.5px var(--border-table) solid;
}

.deficit-material-table__td_name {
  cursor: pointer;
}

.deficit-material-table__name-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.deficit-material-table__name {
  width: fit-content;
}

.deficit-material-table__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  text-decoration: none;
}

.deficit-material-table__alias-badge {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #f0e2ff;
  color: #8b3dff !important;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
}

.deficit-material-table__td_deficit {
  color: var(--status-errorDark);
}

.deficit-material-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.deficit-material-table__wrapper {
  display: flex;
  justify-content: center;
}

.deficit-material-table__input {
  width: 100%;
}

.deficit-material-table .deficit-material-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

:global(.deficit-material-table__hint_real-remaining) {
  width: 324px !important;
}

.deficit-material-table .deficit-material-table__search {
  position: sticky !important;
  left: 2px;
  max-width: 580px;
}

.deficit-material-table__skeleton {
  min-height: 1lh;
}

.deficit-material-table__td:nth-child(15) .deficit-material-table__skeleton {
  min-height: 30px;
}
</style>
