<template>
  <YTable
    class="order-complit-table"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="order-complit-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
          data-tour-id="OrderComplitTable-Column-Stolbec1-1"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number"
          data-excel-column="number"
          data-tour-id="OrderComplitTable-Column-Element-2"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('number')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_shipment-date"
          data-excel-column="date"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersDateshipment-3"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('date')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThDateShipment`"
        >
          {{ $t('orderComplit.table.headers.dateShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-shipment"
          data-excel-column="shipment"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumbershipment-4"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('shipment')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumberShipment`"
        >
          {{ $t('orderComplit.table.headers.numberShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
          data-tour-id="OrderComplitTable-Column-Stolbec5-5"
          :data-testid="`${dataTestid}-HeadRow-ThPopoverProduct`"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_buyer"
          data-excel-column="buyer"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersBuyer-6"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('buyer')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThBuyer`"
        >
          {{ $t('orderComplit.table.headers.buyer') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-order"
          data-excel-column="order"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersNumberorder-7"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('order')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThNumberOrder`"
        >
          {{ $t('orderComplit.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_article"
          data-excel-column="article"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersArticle-8"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('article')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThArticle`"
        >
          {{ $t('orderComplit.table.headers.article') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_name"
          data-excel-column="name"
          data-tour-id="OrderComplitTable-Column-OrdercomplitTableHeadersName-9"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('name')
          }"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          {{ $t('orderComplit.table.headers.name') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="order-complit-table__search"
        data-tour-id="OrderComplitTable-Filter-Filtr1-1"
        show-history
        :data-testid="`${dataTestid}-Search`"
        :placeholder="$t('orderComplit.table.search.placeholder')"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 25" :key="l" class="order-complit-table__row">
          <YTableTd v-for="i in 9" :key="i" class="order-complit-table__td">
            <YSkeleton class="order-complit-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <template
          v-for="(shComplit, idx) in state.shComplits"
          :key="shComplit.id"
        >
          <YTableRow
            class="order-complit-table__row order-complit-table__row_complit"
            :data-testid="`${dataTestid}-RowComplit-${shComplit.id}`"
            @click="handleOpenComplit(shComplit)"
          >
            <YTableTd
              class="order-complit-table__td"
              :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdPopover`"
              :rowspan="shComplit.shipped_shipments?.length + 1"
              @click.stop="togglePopoverComplit(shComplit.id, $event)"
            >
              <div
                class="order-complit-table__wrapper"
                :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdPopover-Wrapper`"
              >
                <YPopover
                  class="order-complit-table__popover"
                  :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdPopover-Wrapper-Popover`"
                  :is-show="stateComplitPopover.popoverOpen[shComplit.id]"
                  :options="shComplit.popovers"
                  :tooltip="$t('orderComplit.table.tooltip.note')"
                  @close="closePopoverComplit(shComplit.id)"
                />
              </div>
            </YTableTd>

            <YTableTd
              class="order-complit-table__td order-complit-table__td_center"
              :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdNumber`"
              :rowspan="shComplit.shipped_shipments?.length + 1"
            >
              {{ idx + 1 }}
            </YTableTd>

            <YTableTd
              class="order-complit-table__td"
              :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdDateShipment`"
              :rowspan="shComplit.shipped_shipments?.length + 1"
            >
              {{
                dateToFormat(convertUTCToLocal(shComplit.date_shipments_fakt))
              }}
            </YTableTd>

            <YTableTd
              class="order-complit-table__td"
              :data-testid="`${dataTestid}-RowComplit-${shComplit.id}-TdNumberShipment`"
              :rowspan="shComplit.shipped_shipments?.length + 1"
            >
              {{ shComplit.number_complit }}
            </YTableTd>
          </YTableRow>

          <YTableRow
            v-for="shipment in shComplit.shipments"
            :key="shipment.id"
            class="order-complit-table__row"
            :data-testid="`${dataTestid}-RowShipment-${shipment.id}`"
          >
            <YTableTd
              v-permission-disabled="SHIPMENT_COMPLECTATION_VIEW_POLICY"
              class="order-complit-table__td"
              :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdPopover`"
              @click.stop="
                togglePopoverComplectation(
                  `${shComplit.id}-${shipment.id}`,
                  $event
                )
              "
            >
              <div
                class="order-complit-table__wrapper"
                :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdPopover-Wrapper`"
              >
                <YPopover
                  class="order-complit-table__popover"
                  :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdPopover-Wrapper-Popover`"
                  :is-show="
                    stateComplectationPopover.popoverOpen[
                      `${shComplit.id}-${shipment.id}`
                    ]
                  "
                  :options="shipment.popovers"
                  :tooltip="$t('orderComplit.table.tooltip.complectation')"
                  @close="
                    closePopoverComplectation(`${shComplit.id}-${shipment.id}`)
                  "
                />
              </div>
            </YTableTd>

            <YTableTd
              class="order-complit-table__td"
              :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdDateShipment`"
            >
              {{
                shipment?.buyer?.name || shipment?.company.name || 'На склад'
              }}
            </YTableTd>

            <YTableTd
              class="order-complit-table__td order-complit-table__td_center"
              :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdNumberShipment`"
            >
              {{ shipment?.number_order || 'Нет номера' }}
            </YTableTd>

            <YTableTd
              class="order-complit-table__td order-complit-table__td_center"
              :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdNumberShipment`"
            >
              {{ shipment?.product?.articl }}
            </YTableTd>

            <YTableTd
              v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
              class="order-complit-table__td order-complit-table__td_link"
              :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdNameProduct`"
              @click="handleOpenProduct(shipment.productId)"
            >
              <TableNameCell
                :attention="shipment?.product?.attention"
                :data-testid="`${dataTestid}-RowShipment-${shipment.id}-TdNameProduct-NameCell`"
                :description="shipment?.product?.description"
                :discontinued="shipment?.product?.discontinued"
                :is-ordered-by-stock-order="
                  shipment?.product?.isOrderedByStockOrder
                "
              >
                {{ shipment?.product?.name }}
              </TableNameCell>
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow v-if="isPaginating" class="order-complit-table__row">
        <YTableTd v-for="i in 9" :key="i" class="order-complit-table__td">
          <YSkeleton class="order-complit-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <teleport to="body">
        <ModalDescription
          :data-testid="`OrderComplit-ModalDescription-DescriptionModal`"
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipmentComplect
          v-if="state.isShowComplecationModal"
          :key="state.keyComplectation"
          :data-testid="`OrderComplit-ModalKomplect-ComplectationModal${state.selectedShipment?.id}`"
          :shipment="state.selectedShipment"
          @close="state.isShowComplecationModal = false"
        />

        <ModalShComlitUpdate
          :complit-id="state.selectedComplit?.id"
          :data-testid="`ModalShComplitList-Modal-ShComplitUpdate${state.selectedComplit?.id}`"
          :open="state.isShowComplitModal"
          @unmount-close="unmountCloseModal"
          @unmount-comeback="unmountComebackShcomplit"
          @unmount-update="unmountUpdateShcomplit"
        />
        <ModalProduct
          :id="state.selectedProductId"
          :data-testid="`${dataTestid}-ModalProduct-ProductModal`"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />
      </teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';
import {
  IOrderComplitTableEmit,
  IOrderComplitTableProps,
  ITableOrderComplit,
  ITableOrderShipment
} from '@/components/Sclad/OrderCompit/interface';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import {
  ActionEntityTypes,
  dateToFormat,
  ModelShComplit,
  ModelShipments
} from '@pksep/zod-shared';
import { random } from 'lodash';
import { defineAsyncComponent, onMounted, reactive, watch } from 'vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import {
  PRODUCTS_VIEW_PERMISSION,
  SHIPMENT_COMPLECTATION_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import { usePermissionsStore } from '@/stores/permissions';

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
const ModalShipmentComplect = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipmentComplect.vue')
);
const ModalShComlitUpdate = defineAsyncComponent(
  () => import('@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue')
);

defineOptions({
  name: 'OrderComplitTable'
});

const { $tt } = useTransate();
const permissionsStore = usePermissionsStore();
const { getActulaShipmentDate } = useOrderComplitTable();
const { canViewCatalogEntity } = useCatalogEntityPermissions();
const {
  state: stateComplitPopover,
  closePopover: closePopoverComplit,
  togglePopover: togglePopoverComplit
} = usePopover();
const {
  state: stateComplectationPopover,
  closePopover: closePopoverComplectation,
  togglePopover: togglePopoverComplectation
} = usePopover();

const props = withDefaults(defineProps<IOrderComplitTableProps>(), {
  dataTestid: 'OrderComplitTable',
  isErrorFetch: false
});

const emit = defineEmits<IOrderComplitTableEmit>();

/**
 * Запрашивает повторную загрузку отгрузок у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const state = reactive<{
  shComplits: ITableOrderComplit[];
  description: string;
  selectedComplit: ModelShComplit | null;
  selectedShipment: ModelShipments | null;
  selectedProductId: number | null;
  isShowDescriptionModal: boolean;
  isShowComplecationModal: boolean;
  isShowComplitModal: boolean;
  isShowProductModal: boolean;
  keyComplectation: number;
  searchValue: string;
}>({
  shComplits: [],
  description: '',
  selectedComplit: null,
  selectedShipment: null,
  selectedProductId: null,
  isShowDescriptionModal: false,
  isShowComplecationModal: false,
  isShowComplitModal: false,
  isShowProductModal: false,
  keyComplectation: random(1, 999),
  searchValue: props.searchValue || ''
});

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountSearch = (value: string): void => {
  emit('unmount-search', value.trim());
};

const unmountCloseModal = (): void => {
  state.isShowComplitModal = false;
  state.isShowDescriptionModal = false;
  state.isShowProductModal = false;
};

const unmountComebackShcomplit = (id: number): void =>
  emit('unmount-comeback', id);

const unmountUpdateShcomplit = (shComplit: ModelShComplit): void =>
  emit('unmount-update', shComplit);

watch(
  () => props.shComplits,
  () => {
    init();
  }
);

const handleOpenDesciption = (description: string): void => {
  state.description = description;
  state.isShowDescriptionModal = true;
};

/** Открывает состав заказа по правам отгрузки, независимо от базы изделий. */
const handleOpenComplectetion = (shipment: ModelShipments): void => {
  if (!permissionsStore.canRequirement(SHIPMENT_COMPLECTATION_VIEW_POLICY))
    return;

  state.keyComplectation = random(1, 999);
  state.selectedShipment = shipment;
  state.isShowComplecationModal = true;
};

const handleOpenComplit = (complit: ModelShComplit): void => {
  state.selectedComplit = complit;
  state.isShowComplitModal = true;
};

const handleOpenProduct = (id: number): void => {
  if (!canViewCatalogEntity(ActionEntityTypes.product)) return;

  state.selectedProductId = id;
  state.isShowProductModal = true;
};

const getTableOrderComplit = (): ITableOrderComplit[] => {
  const result: ITableOrderComplit[] = props.shComplits.map(complit => {
    const complitPopover = [
      {
        value: $tt('orderComplit.table.popover.note'),
        function: () => {
          handleOpenDesciption(complit.description);
        }
      }
    ];

    const shipments: ITableOrderShipment[] = complit.shipments.map(shipment => {
      return {
        ...shipment,
        popovers: [
          {
            value: $tt('orderComplit.table.popover.complectation'),
            function: () => {
              stateComplectationPopover.popoverOpen[shipment.id] = true;
              handleOpenComplectetion(shipment);
            }
          }
        ]
      };
    });

    const actualShipmentDate = getActulaShipmentDate(
      complit.date_shipments_fakt
    );

    return {
      ...complit,
      shipments,
      actualShipmentDate,
      popovers: complitPopover
    };
  });

  return result;
};

const init = (): void => {
  state.shComplits = getTableOrderComplit();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.order-complit-table {
  background-color: var(--surface-overlay);
}

.order-complit-table__wrapper {
  display: flex;
  justify-content: center;
}

th.order-complit-table__th {
  height: 66px;
}

.order-complit-table__th,
.order-complit-table__td {
  hyphens: auto;
}

.order-complit-table__cell_popover {
  padding-left: 0;
  padding-right: 0;
  width: 28px;
}

.order-complit-table__cell_number {
  width: 45px;
}
.order-complit-table__cell_shipment-date,
.order-complit-table__cell_number-shipment {
  width: 160px;
}
.order-complit-table__cell_buyer,
.order-complit-table__cell_name {
  width: 348px;
}
.order-complit-table__cell_number-order {
  width: 145px;
}
.order-complit-table__cell_article {
  width: 120px;
}

.order-complit-table__row {
  height: 100%;
  transition: all 0.2s ease;
}

.order-complit-table__row_complit {
  cursor: pointer;
}

.order-complit-table__row .order-complit-table__td {
  border-top: 0.5px solid transparent;
  border-bottom: 0.5px solid var(--border-table);
}

.order-complit-table__row .order-complit-table__td:first-child {
  border-left: 0.5px solid var(--border-table);
}
.order-complit-table__row_complit .order-complit-table__td:first-child {
  border-left: none;
}

.order-complit-table__row_complit:has(+ .order-complit-table__row)
  > .order-complit-table__td {
  border-top: 0.5px solid transparent;
  border-bottom: 0.5px solid var(--border-table);
}

.order-complit-table__td {
  height: 100%;
  --td-vertical-padding: 11px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.order-complit-table__td_center {
  text-align: center;
}

.order-complit-table__td_link {
  color: var(--text-link);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

.order-complit-table__search {
  max-width: 655px;
}

.order-complit-table__skeleton {
  min-height: 1lh;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
