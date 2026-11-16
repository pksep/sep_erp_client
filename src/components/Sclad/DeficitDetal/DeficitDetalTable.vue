<template>
  <YTable
    class="deficit-detal-table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="deficit-detal-table__head-row"
        data-testid="DeficitIzdTable-HeadRow"
      >
        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_checkbox"
          data-testid="DeficitIzdTable-HeadRow-TotalCheckbox"
        >
          <div
            class="deficit-detal-table__wrapper"
            data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper"
          >
            <YCheckbox
              v-model="state.isAllSelect"
              class="deficit-detal-table__checkbox"
              data-testid="DeficitIzdTable-HeadRow-TotalCheckbox-Wrapper-Checkbox"
              data-tour-id="DeficitDetal-HeadRow-CheckAllCheckbox"
              size="small"
              @change="handleChangeAllSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_popover"
          data-testid="DeficitIzdTable-HeadRow-Actions"
          data-tour-id="DeficitDetal-HeadRow-Popover"
        />

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_number"
          data-testid="DeficitIzdTable-HeadRow-Number"
          data-tour-id="DeficitDetal-HeadRow-Number"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('number')
          }"
        >
          №
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_designation"
          data-testid="DeficitIzdTable-HeadRow-Designation"
          data-tour-id="DeficitDetalTable-Designation"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('designation')
          }"
        >
          {{ $t('deficit.detal.table.headers.designation') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_name"
          data-testid="DeficitIzdTable-HeadRow-Name"
          data-tour-id="DeficitDetalTable-Name"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('name')
          }"
        >
          {{ $t('deficit.detal.table.headers.name') }}
        </YTableTh>

        <TableThSort
          v-model="
            state.sortedThColumns[
              ProductionPlanSortField.warehouseReadinessDate
            ].sortDesc
          "
          class="deficit-detal-table__th deficit-detal-table__th_plane-ready"
          data-testid="DeficitIzdTable-HeadRow-datePlane"
          data-tour-id="DeficitDetalTable-DatePlaneReady"
          :class="{
            'deficit-detal-table__th_selected': props.selectedColumns.has(
              'warehouseReadinessDate'
            )
          }"
          :disabled="isLoading || isPaginating"
          @unmount-change="handleChangeSortTh"
        >
          Дата требуемой готовности склада
        </TableThSort>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit"
          data-testid="DeficitIzdTable-HeadRow-Deficit"
          data-tour-id="DeficitDetalTable-Deficit"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('deficit')
          }"
        >
          {{ $t('deficit.detal.table.headers.deficit') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_demand"
          data-testid="DeficitDetalTable-Demand"
          data-tour-id="DeficitDetalTable-Demand"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('orderDemand')
          }"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-OrderDemand-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.tooltip.orderDemand')"
          >
            {{ $t('deficit.detal.table.headers.orderDemand') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_balance"
          data-testid="DeficitIzdTable-HeadRow-Balance"
          data-tour-id="DeficitDetalTable-Remaining"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('remaining')
          }"
        >
          {{ $t('deficit.detal.table.headers.balance') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_status"
          data-testid="DeficitIzdTable-HeadRow-Status"
          data-tour-id="DeficitDetalTable-Status"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('status')
          }"
        >
          {{ $t('deficit.detal.table.headers.status') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_min-balance"
          data-testid="DeficitIzdTable-HeadRow-MinBalance"
          data-tour-id="DeficitDetalTable-MinRemaining"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('minRemaining')
          }"
        >
          {{ $t('deficit.detal.table.headers.minBalance') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_reccomendend-balance"
          data-testid="DeficitIzdTable-HeadRow-ReccomendendBalance"
          data-tour-id="DeficitDetalTable-RecommendedRemaining"
          :class="{
            'deficit-detal-table__th_selected': props.selectedColumns.has(
              'recommendedRemaining'
            )
          }"
        >
          {{ $t('deficit.detal.table.headers.recommendedBalance') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_cnc"
          data-testid="DeficitIzdTable-HeadRow-CNC"
          data-tour-id="DeficitDetalTable-CNC"
          :class="{
            'deficit-detal-table__th_selected': props.selectedColumns.has('cnc')
          }"
        >
          {{ $t('deficit.detal.table.headers.CNC') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_standart-time"
          data-testid="DeficitIzdTable-HeadRow-StandartTimePerUnit"
          data-tour-id="DeficitDetalTable-TimeNorm"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('timeNorm')
          }"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-StandartTimePerUnit-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.headers.standartTimePerUnit')"
          >
            {{ $t('deficit.detal.table.headers.standartTimePerUnit') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_count"
          data-testid="DeficitIzdTable-HeadRow-Count"
          data-tour-id="DeficitDetalTable-Quantity"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('ownQuantity')
          }"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-Count-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.tooltip.count')"
          >
            {{ $t('deficit.detal.table.headers.count') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_order-from-production"
          data-testid="DeficitIzdTable-HeadRow-OrderFromProduction"
          data-tour-id="DeficitDetalTable-OrderByProduction"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('ordered')
          }"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-OrderFromProduction-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.headers.orderFromProduction')"
          >
            {{ $t('deficit.detal.table.headers.orderFromProduction') }}
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_deficit-taking-into-account"
          data-testid="DeficitIzdTable-HeadRow-deficitTakingIntoAccount"
          data-tour-id="DeficitDetalTable-deficitTakingIntoAccount"
          :class="{
            'deficit-detal-table__th_selected': props.selectedColumns.has(
              'deficitWithProduction'
            )
          }"
        >
          {{ $t('deficit.detal.table.headers.deficitTakingIntoAccount') }}
        </YTableTh>

        <YTableTh
          class="deficit-detal-table__th deficit-detal-table__th_real-balance"
          data-testid="DeficitIzdTable-HeadRow-RealBalance"
          data-tour-id="DeficitDetalTable-RealRemaining"
          :class="{
            'deficit-detal-table__th_selected':
              props.selectedColumns.has('realRemaining')
          }"
        >
          <YTooltip
            class="deficit-detal-table__tooltip"
            data-testid="DeficitIzdTable-HeadRow-RealBalance-Tooltip"
            position="top-right"
            :hint="$t('deficit.detal.table.tooltip.realBalance')"
          >
            {{ $t('deficit.detal.table.headers.realBalance') }}
          </YTooltip>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.seartchString"
        class="deficit-detal-table__search"
        data-testid="DeficitIzdTable-Search"
        data-tour-id="DeficitDetal-Search"
        show-history
        :placeholder="$t('deficit.detal.table.search.placeholder')"
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="deficit-detal-table__row">
          <YTableTd v-for="i in 18" :key="i" class="deficit-detal-table__td">
            <YSkeleton class="deficit-detal-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(detal, idx) in state.detals"
          :key="detal.id"
          class="deficit-detal-table__row"
          :data-testid="`DeficitIzdTable-Row-${detal.id}`"
          @mousedown="handleChangeSelectProduct(!detal.isSelected, detal)"
        >
          <YTableTd
            class="deficit-detal-table__td"
            :data-testid="`DeficitIzdTable-Row-Checkbox-${detal.id}`"
          >
            <div
              class="deficit-detal-table__wrapper"
              data-testid="DeficitIzdTable-Row-Checkbox-Wrapper"
            >
              <YCheckbox
                v-model="detal.isSelected"
                class="deficit-detal-table__chekbox"
                data-testid="DeficitIzdTable-Row-Checkbox-Wrapper-Checkbox"
                size="small"
                @change="isSelect => handleChangeSelectProduct(isSelect, detal)"
                @mousedown.stop
              />
            </div>
          </YTableTd>

          <YTableTd
            class="deficit-detal-table__td"
            :data-testid="`DeficitIzdTable-Row-Actions-${detal.id}`"
            @click.stop="togglePopover(detal.id, $event)"
            @mousedown.stop
          >
            <div class="deficit-detal-table__wrapper">
              <ActionPopover
                class="deficit-detal-table__popover"
                data-testid="DeficitIzdTable-Row-Actions-Popover"
                :is-show="statePopovers.popoverOpen[detal.id]"
                :options="detal.popover"
                :tooltip="$t('deficit.detal.table.tooltip.orderNote')"
                @click.stop="togglePopover(detal.id, $event)"
                @close="closePopover(detal.id)"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-Number-${detal.id}`"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="deficit-detal-table__td"
            :class="{
              color_red: !detal.actualShipmentId
            }"
            :data-testid="`DeficitIzdTable-Row-Designation-${detal.id}`"
          >
            {{ detal.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="DETALS_VIEW_PERMISSION"
            class="deficit-detal-table__td deficit-detal-table__td_link"
            :data-testid="`DeficitIzdTable-Row-Name-${detal.id}`"
            @click="handleClickOnName(detal.id)"
            @mousedown.stop
          >
            <TableNameCell
              class="deficit-detal-table__name"
              :attention="detal.attention"
              :description="detal.description"
              :discontinued="detal.discontinued"
              :is-ordered-by-stock-order="detal.isOrderedByStockOrder"
            >
              {{ detal.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Дата требуемой готовности склада -->
          <YTableTd
            class="deficit-detal-table__td center"
            :class="{
              'deficit-detal-table__td_warehouse-readiness-date_attention':
                isWarehouseReadinessDateNeedsAttention(
                  detal.warehouseReadinessDate,
                  true
                )
            }"
            :data-testid="`DeficitIzdTable-Row-DateReady-${detal.id}`"
          >
            {{ detal.warehouseReadinessDate }}
          </YTableTd>

          <!-- Дефицит -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :class="{ 'deficit-detal-table__td_deficit': detal.deficit < 0 }"
            :data-testid="`DeficitIzdTable-Row-Deficit-${detal.id}`"
          >
            {{ detal.deficit }}
          </YTableTd>

          <!-- Потребность по заказам покупателя -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center deficit-detal-table__td_link"
            :data-testid="`DeficitIzdTable-Row-Demand-${detal.id}`"
            @click="handleClickOnDemand(detal)"
            @mousedown.stop
          >
            <span
              class="deficit-detal-table__link"
              data-testid="DeficitIzdTable-Row-Demand-Link"
            >
              {{ detal.demand }}
            </span>
          </YTableTd>

          <!-- Остаток -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-Quantity-${detal.id}`"
          >
            {{ detal.quantity }}
          </YTableTd>

          <!-- Статус -->
          <YTableTd
            class="deficit-detal-table__td"
            :data-testid="`DeficitIzdTable-Row-Status-${detal.id}`"
          >
            <div class="deficit-detal-table__wrapper">
              <YBadges
                v-if="detal.status"
                class="deficit-detal-table__badges"
                disabled
                :data-testid="`DeficitIzdTable-Row-Status-Badges-${detal.id}`"
                :text="detal.status"
                :type="detal.statusType"
              />
            </div>
          </YTableTd>

          <!-- Мин. остаток -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-MinBalance-${detal.id}`"
          >
            {{ detal.minRemaining }}
          </YTableTd>

          <!-- Рек. остаток -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-RecBalance-${detal.id}`"
          >
            {{ detal.recommendedRemaining }}
          </YTableTd>

          <!-- ЧПУ -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-CNC-${detal.id}`"
          >
            {{ $t(`deficit.detal.table.cnc.${detal.cnc}`) }}
          </YTableTd>

          <!-- Норма времени на одну единицу -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-Norm-${detal.id}`"
          >
            {{ detal.normalTime }}
          </YTableTd>

          <!-- СВОЕ -->
          <YTableTd
            class="deficit-detal-table__td"
            :data-testid="`DeficitIzdTable-Row-MyQuantity-${detal.id}`"
          >
            <YInputNumber
              v-model="detal.myQuantity"
              class="deficit-detal-table__input secondary"
              data-testid="DeficitIzdTable-Row-MyQuantity-Input"
              size="small"
              @mousedown.stop
              @update:modelValue="value => handleInputCount(detal, value)"
            />
          </YTableTd>

          <!-- Заказано на складе -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :data-testid="`DeficitIzdTable-Row-ProductionOrdered-${detal.id}`"
          >
            {{ detal.productionOrdered }}
          </YTableTd>

          <!-- Дефицит с учетом произв. -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :class="{
              'deficit-detal-table__td_deficit':
                detal.deficitTakeIntoAccount < 0
            }"
            :data-testid="`DeficitIzdTable-Row-DeficitTakeIntoAccount-${detal.id}`"
          >
            {{ detal.deficitTakeIntoAccount }}
          </YTableTd>

          <!-- Реальный остаток с учетом планируемых отгрузок и планируемого производства -->
          <YTableTd
            class="deficit-detal-table__td deficit-detal-table__td_center"
            :class="{
              'deficit-detal-table__td_deficit': detal.realRemaining < 0
            }"
            :data-testid="`DeficitIzdTable-Row-RealBalance-${detal.id}`"
          >
            {{ detal.realRemaining }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="deficit-detal-table__row">
        <YTableTd v-for="i in 18" :key="i" class="deficit-detal-table__td">
          <YSkeleton class="deficit-detal-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDescription
          :data-testid="`DeficitIzd-ModalDescription`"
          :open="state.showDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.parametrsDetal"
          :data-testid="`DeficitDetal-ModalDetal${state.parametrsDetal}`"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentsToIzed
          :id="state.idForSchipment"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalShipmentsToIzed`"
          :open="state.isShowShipmentOrderModal"
          :type="EntityTypes[EntityTypes.detal]"
          @unmount-change-stock-order-item="unmountChangeStockOrderItem"
          @unmount-close="unmountCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />

        <ModalTechProcess
          :data-testid="`DeficitDetal-ModalTechProcess${state.techProcessID}`"
          :documents="state.detalDocuments"
          :entity-id="state.selectIzd?.id"
          :entity-type="IzdType.detal"
          :open="state.isShowTechProcessModal"
          :tech-process-id="state.techProcessID"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectIzd?.id"
          :acess="hasAcess"
          :data-testid="`DeficitDetal-ModalTechProcess${state.selectIzd?.id}`"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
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
  IDeficitDetalTableEmit,
  IDeficitDetalTableItem,
  IDeficitDetalTableItemWithAction,
  IDeficitDetalTableProps
} from '@/components/Sclad/DeficitDetal/interface/interface';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import { usePermissionsStore } from '@/stores/permissions';
import { showMessage } from '@/utils';
import {
  EntityTypes,
  IzdType,
  ModelDetalDeficit,
  ModelDocuments,
  ModelStockOrder,
  ModelStockOrderItem,
  ProductionPlanSortField
} from '@pksep/zod-shared';

import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  watch
} from 'vue';
import {
  ITableItemPopoverOption,
  ITableSortThItem
} from '@/UI/interfaces/interfaces';
import type { TWarehouseReadinessSortField } from '@/utils/interface/sorting';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { useWarehouseReadinessDateAttention } from '@/extensions/use-warehouse-readiness-date-attention';
import {
  DETALS_VIEW_PERMISSION,
  WAREHOUSE_DETAL_DEFICIT_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalTechProcess = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalTechProcess.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

defineOptions({
  name: 'DeficitIzdTable'
});

const { closePopover, togglePopover, state: statePopovers } = usePopover();
const { isWarehouseReadinessDateNeedsAttention } =
  useWarehouseReadinessDateAttention();
const permissionsStore = usePermissionsStore();

const hasAcess = computed(() =>
  permissionsStore.canRequirement(WAREHOUSE_DETAL_DEFICIT_PERMISSIONS.update)
);

const props = withDefaults(defineProps<IDeficitDetalTableProps>(), {
  dataTestid: 'DeficitDetalTable',
  isErrorFetch: false,
  selectedColumns: () => new Set()
});
const emit = defineEmits<IDeficitDetalTableEmit>();

/**
 * Запрашивает повторную загрузку дефицита деталей у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими параметрами таблицы.
  emit('unmount-refresh');
};

const { $tt } = useTransate();

const state = reactive<{
  seartchString: string;
  selectedItems: IDeficitDetalTableItemWithAction[];
  detals: IDeficitDetalTableItemWithAction[];
  isAllSelect: boolean;
  showDescriptionModal: boolean;
  parametrs: null | any;
  parametrsDetal: number | null;
  description: string;
  idForSchipment: number | null;
  isShowShipmentOrderModal: boolean;
  isShowDetalModal: boolean;
  isShowBelongin: boolean;
  isShowTechProcessModal: boolean;
  techProcessID: number | null;
  selectIzd: IDeficitDetalTableItem | null;
  detalDocuments: ModelDocuments[];
  sortedThColumns: Record<
    TWarehouseReadinessSortField,
    ITableSortThItem<TWarehouseReadinessSortField>
  >;
}>({
  seartchString: props.searchValue || '',
  detals: [],
  selectedItems: [],
  isAllSelect: false,
  showDescriptionModal: false,
  parametrs: null,
  parametrsDetal: null,
  description: '',
  idForSchipment: null,
  isShowBelongin: false,
  techProcessID: null,
  selectIzd: null,
  detalDocuments: [],
  isShowShipmentOrderModal: false,
  isShowDetalModal: false,
  isShowTechProcessModal: false,
  sortedThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  }
});

const selectedIds = computed(() =>
  state.detals.filter(detal => detal.isSelected).map(detal => detal.id)
);

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

/**
 * Закрывает вложенные модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowBelongin = false;
  state.isShowShipmentOrderModal = false;
  state.isShowDetalModal = false;
  state.isShowTechProcessModal = false;
  state.showDescriptionModal = false;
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

watch(
  () => props.searchValue,
  () => {
    state.seartchString = props.searchValue || '';
  }
);

watch(
  () => props.detals,
  () => {
    initDetails();
  },
  {
    deep: true
  }
);

const handleSearch = (value: string) => {
  emit('unmount-search', value);
};

/**
 * Передает выбранные правила сортировки родительскому компоненту.
 */
const handleChangeSortTh = (): void => {
  // Отправляем массив правил в том же формате, который принимает API.
  emit('unmount-sort', Object.values(state.sortedThColumns));
};

const handleChangeSelectProduct = (
  isSelected: boolean,
  detal: IDeficitDetalTableItemWithAction
): void => {
  detal.isSelected = isSelected;

  setSelectedItems();

  emit('unmount-select', state.selectedItems);

  setAllSelect();
};

const handleChangeAllSelect = (isSelect: boolean): void => {
  state.detals.forEach(detal => {
    detal.isSelected = isSelect;
  });

  setSelectedItems();

  emit('unmount-select', state.selectedItems);
};

const handleClickOnDemand = (detal: IDeficitDetalTableItemWithAction): void => {
  state.selectIzd = detal;

  state.isShowBelongin = true;
};

const handleClickOnName = (id: number): void => {
  state.parametrsDetal = id;
  state.isShowDetalModal = true;

  emit('unmount-open-detal', id);
};

const handleInputCount = (
  detal: IDeficitDetalTableItemWithAction,
  value: string | number
): void => {
  detal.myQuantity = Number(value);

  if (detal.isSelected) emit('unmount-select', state.selectedItems);
};

/**
 * Открывает модальное окно заказа
 * @param detal
 */
const emitOpenOrder = (
  detal: ModelDetalDeficit | IDeficitDetalTableItem
): void => {
  state.idForSchipment = detal.id;
  state.isShowShipmentOrderModal = true;
  emit('unmount-open-order', detal.id);
};

const setSelectedItems = (): void => {
  state.selectedItems = state.detals.filter(detal => detal.isSelected);
};

const setAllSelect = (): void => {
  if (state.detals.length === 0) {
    state.isAllSelect = false;
    return;
  }
  state.isAllSelect = state.detals.every(detal => detal.isSelected);
};

const getPopoverOptions = (
  detal: IDeficitDetalTableItem
): ITableItemPopoverOption[] => {
  const options = [
    {
      value: $tt('deficit.detal.table.actions.order'),
      permission: ORDERS_LIST_VIEW_POLICY,
      function: () => emitOpenOrder(detal)
    },

    {
      value: $tt('deficit.detal.table.actions.note'),
      function: () => {
        state.showDescriptionModal = true;
        state.description = detal.description;
        emit('unmount-open-description', detal.description);
      }
    },

    {
      value: $tt('deficit.detal.table.actions.techProcess'),
      function: () => {
        if (!detal?.techProcess?.id)
          return showMessage('', 'Нет Технологического процесса', 'w');

        state.selectIzd = detal;
        state.detalDocuments = detal.document;
        state.techProcessID = detal.techProcess.id;
        state.isShowTechProcessModal = true;
        emit('unmount-open-tech-process', detal);
      }
    }
  ];

  return options;
};

const initDetails = (): void => {
  const copyOriginDetails: IDeficitDetalTableItem[] = JSON.parse(
    JSON.stringify(props.detals)
  );

  state.detals = copyOriginDetails.map(detal => ({
    ...detal,
    isSelected: selectedIds.value.includes(detal.id),
    popover: getPopoverOptions(detal)
  }));

  setSelectedItems();
  setAllSelect();
};

onMounted(() => {
  initDetails();
});

onUnmounted(() => {
  state.detals = [];
});
</script>

<style scoped>
.deficit-detal-table {
  width: 100%;
}

th.deficit-detal-table__th_selected {
  background-color: var(--table-surface-accent);
}

.deficit-detal-table__th_checkbox {
  width: 26px;
}

.deficit-detal-table__th_popover {
  width: 26px;
}

.deficit-detal-table__th_number {
  width: 40px;
}

.deficit-detal-table__th_designation {
  width: 140px;
}

.deficit-detal-table__th_name {
  width: 180px;
}

.deficit-detal-table__th_into-account-cbed-and-product {
  width: 80px;
}

.deficit-detal-table__th_plane-ready {
  width: 100px;
}

.deficit-detal-table__th_deficit {
  width: 80px;
}

.deficit-detal-table__th_demand {
  width: 80px;
}

.deficit-detal-table__th_balance,
.deficit-detal-table__th_min-balance,
.deficit-detal-table__th_reccomendend-balance,
.deficit-detal-table__th_count {
  width: 70px;
}

.deficit-detal-table__th_status {
  width: 100px;
}

.deficit-detal-table__th_cnc {
  width: 60px;
}

.deficit-detal-table__th_standart-time {
  width: 80px;
}

.deficit-detal-table__th_order-from-production,
.deficit-detal-table__th_deficit-taking-into-account,
.deficit-detal-table__th_real-balance {
  width: 80px;
}

th.deficit-detal-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

div.deficit-detal-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.deficit-detal-table__wrapper {
  display: flex;
  justify-content: center;
}

div.deficit-detal-table__search {
  position: sticky !important;
  left: var(--th-horizontal-padding);
  max-width: 590px;
  height: 40px !important;
}

.deficit-detal-table__td {
  hyphens: auto;
  position: relative;
}

.deficit-detal-table__td:nth-child(5) {
  overflow-wrap: break-word;
}

.deficit-detal-table__td_center {
  text-align: center;
}

.deficit-detal-table__td_deficit {
  color: var(--status-errorDark);
}

.deficit-detal-table__td_warehouse-readiness-date_attention {
  background-color: var(--table-surface-ban);
  color: var(--status-errorDark);
}

.deficit-detal-table__name {
  display: flex;
  justify-content: space-between;
  gap: 5px;
}

.deficit-detal-table__link,
.deficit-detal-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;

  cursor: pointer;
}

fieldset.deficit-detal-table__input.input-yui-kit {
  width: 100%;
}

:deep(.popover-yui-kit__options__item) {
  min-width: 110px;
}

.deficit-detal-table__skeleton {
  min-height: 1lh;
}

.deficit-detal-table__td:nth-child(15) .deficit-detal-table__skeleton {
  min-height: 30px;
}
</style>
