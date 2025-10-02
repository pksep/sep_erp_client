<template>
  <YTableNew class="order-complit-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="order-complit-table__head-row">
        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_shipment-date"
        >
          {{ $t('orderComplit.table.headers.dateShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-shipment"
        >
          {{ $t('orderComplit.table.headers.numberShipment') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_popover"
        />

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_buyer"
        >
          {{ $t('orderComplit.table.headers.buyer') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_number-order"
        >
          {{ $t('orderComplit.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_article"
        >
          {{ $t('orderComplit.table.headers.article') }}
        </YTableTh>

        <YTableTh
          class="order-complit-table__th order-complit-table__cell_name"
        >
          {{ $t('orderComplit.table.headers.name') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        class="order-complit-table__search"
        show-history
        :placeholder="$t('orderComplit.table.search.placeholder')"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <template
        v-for="(shComplit, idx) in state.shComplits"
        :key="shComplit.id"
      >
        <YTableRowNew
          class="order-complit-table__row order-complit-table__row_complit"
          @click="handleOpenComplit(shComplit)"
        >
          <YTableTd
            :rowspan="shComplit.shipped_shipments?.length + 1"
            class="order-complit-table__td"
            @click.stop="togglePopoverComplit(shComplit.id, $event)"
          >
            <div class="order-complit-table__wrapper">
              <YPopover
                :is-show="stateComplitPopover.popoverOpen[shComplit.id]"
                class="order-complit-table__popover"
                :options="shComplit.popovers"
                :tooltip="$t('orderComplit.table.tooltip.note')"
                @close="closePopoverComplit(shComplit.id)"
              />
            </div>
          </YTableTd>

          <YTableTd
            :rowspan="shComplit.shipped_shipments?.length + 1"
            class="order-complit-table__td order-complit-table__td_center"
          >
            {{ idx + 1 }}
          </YTableTd>

          <YTableTd
            :rowspan="shComplit.shipped_shipments?.length + 1"
            class="order-complit-table__td"
          >
            {{ dateToFormat(convertUTCToLocal(shComplit.date_shipments_fakt)) }}
          </YTableTd>

          <YTableTd
            :rowspan="shComplit.shipped_shipments?.length + 1"
            class="order-complit-table__td"
          >
            {{ shComplit.number_complit }}
          </YTableTd>
        </YTableRowNew>

        <YTableRowNew
          v-for="shipment in shComplit.shipments"
          :key="shipment.id"
          class="order-complit-table__row"
        >
          <YTableTd
            class="order-complit-table__td"
            @click.stop="
              togglePopoverComplectation(
                `${shComplit.id}-${shipment.id}`,
                $event
              )
            "
          >
            <div class="order-complit-table__wrapper">
              <YPopover
                :is-show="
                  stateComplectationPopover.popoverOpen[
                    `${shComplit.id}-${shipment.id}`
                  ]
                "
                class="order-complit-table__popover"
                :options="shipment.popovers"
                :tooltip="$t('orderComplit.table.tooltip.complectation')"
                @close="
                  closePopoverComplectation(`${shComplit.id}-${shipment.id}`)
                "
              />
            </div>
          </YTableTd>

          <YTableTd class="order-complit-table__td">
            {{ shipment?.buyer?.name || shipment?.company.name || 'На склад' }}
          </YTableTd>

          <YTableTd
            class="order-complit-table__td order-complit-table__td_center"
          >
            {{ shipment?.number_order || 'Нет номера' }}
          </YTableTd>

          <YTableTd
            class="order-complit-table__td order-complit-table__td_center"
          >
            {{ shipment?.product?.articl }}
          </YTableTd>

          <YTableTd
            class="order-complit-table__td order-complit-table__td_link"
            @click="handleOpenProduct(shipment.productId)"
          >
            <TableNameCell
              :attention="shipment?.product?.attention"
              :description="shipment?.product?.description"
              :discontinued="shipment?.product?.discontinued"
            >
              {{ shipment?.product?.name }}
            </TableNameCell>
          </YTableTd>
        </YTableRowNew>
      </template>

      <teleport to="body">
        <ModalDescription
          :open="state.isShowDescriptionModal"
          :parametrs="state.description"
          :data-testid="`OrderComplit-ModalDescription-DescriptionModal`"
          @unmount-close="unmountCloseModal"
        />
        <ModalShComlitUpdate
          :open="false"
          :complit-id="state.selectedComplit?.id"
          :data-testid="`ModalShComplitList-Modal-ShComplitUpdate${state.selectedComplit?.id}`"
          @close="state.selectedComplit = null"
        />
        <ModalShipmentComplect
          v-if="state.isShowComplecationModal"
          :shipment="state.selectedShipment"
          :key="state.keyComplectation"
          :data-testid="`OrderComplit-ModalKomplect-ComplectationModal${state.selectedShipment?.id}`"
        />

        <ModalShComlitUpdateNew
          :open="state.isShowComplitModal"
          :complit-id="state.selectedComplit?.id"
          @unmount-close="unmountCloseModal"
          @unmount-comeback="unmountComebackShcomplit"
          @unmount-update="unmountUpdateShcomplit"
        />
        <ModalProduct
          :open="state.isShowProductModal"
          :id="state.selectedProductId"
          @unmount="unmountCloseModal"
        />
      </teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';
import {
  IOrderComplitTableEmit,
  IOrderComplitTableProps,
  ITableOrderComplit,
  ITableOrderShipment
} from '@/components/Sclad/OrderCompit/interface';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import ModalDescription from '@/UI/ModalDescription.vue';
import {
  dateToFormat,
  ModelShComplit,
  ModelShipments
} from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { onMounted, reactive, watch } from 'vue';
import ModalShipmentComplect from '@/components/IssueShipment/ModalShipmentComplect.vue';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';
import ModalShComlitUpdateNew from '@/components/Sclad/IssueToPull/ModalShComlitUpdateNew.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';

defineOptions({
  name: 'OrderComplitTable'
});

const { $tt } = useTransate();
const { getActulaShipmentDate } = useOrderComplitTable();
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

const props = defineProps<IOrderComplitTableProps>();

const emit = defineEmits<IOrderComplitTableEmit>();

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
  keyComplit: number;
  keyProduct: number;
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
  keyComplit: random(1, 999),
  keyProduct: random(1, 999)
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

const handleOpenComplectetion = (shipment: ModelShipments): void => {
  state.keyComplectation = random(1, 999);
  state.selectedShipment = shipment;
  state.isShowComplecationModal = true;
};

const handleOpenComplit = (complit: ModelShComplit): void => {
  state.keyComplit = random(1, 999);
  state.selectedComplit = complit;
  state.isShowComplitModal = true;
};

const handleOpenProduct = (id: number): void => {
  state.keyProduct = random(1, 999);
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
  background-color: var(--white);
}

.order-complit-table__wrapper {
  display: flex;
  justify-content: center;
}

th.order-complit-table__th {
  height: 66px;
  line-height: 100%;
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

.order-complit-table__row:hover {
  background-color: #d1e3ff;
}

.order-complit-table__row .order-complit-table__td {
  border-top: 0.5px solid transparent;
  border-bottom: 0.5px solid var(--border-grey);
}

.order-complit-table__row .order-complit-table__td:first-child {
  border-left: 0.5px solid var(--border-grey);
}
.order-complit-table__row_complit .order-complit-table__td:first-child {
  border-left: none;
}

.order-complit-table__row_complit:has(+ .order-complit-table__row)
  > .order-complit-table__td {
  border-top: 0.5px solid transparent;
  border-bottom: 0.5px solid var(--border-grey);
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
  color: #2563ed;
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

.order-complit-table__search {
  max-width: 655px;
}
</style>
