<template>
  <YTable
    ref="table"
    class="consumption-sclad-table"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_date"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_base"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_popover"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number-order"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_type"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_name"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_count"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_customer"
      />
    </template>

    <template #head>
      <YHeadTableRow class="consumption-sclad-table__head-row">
        <YTableTh class="consumption-sclad-table__th" colspan="3">
          Накладные
        </YTableTh>

        <YTableTh class="consumption-sclad-table__th" colspan="6">
          Информация о заказе
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="consumption-sclad-table__head-row consumption-sclad-table__head-row_second"
      >
        <YTableTh class="consumption-sclad-table__th"> № </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Дата </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Основание </YTableTh>

        <YTableTh class="consumption-sclad-table__th" />

        <YTableTh class="consumption-sclad-table__th"> № заказа </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Тип сущности </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Наименование </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Кол-во </YTableTh>

        <YTableTh class="consumption-sclad-table__th"> Заказчик </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        placeholder="Поиск по обозначению и наименованию"
        class="consumption-sclad-table__search"
      />
    </template>

    <template #body>
      <template v-for="(order, idx) in state.orders" :key="order.id">
        <!-- Накладные -->
        <YTableRow
          class="consumption-sclad-table__row consumption-sclad-table__row_waybill"
          @dblclick="handleDblClickWaybill(order)"
        >
          <!-- № -->
          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td center"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Дата -->
          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td center"
          >
            {{ order.date }}
          </YTableTd>

          <!-- Основание -->
          <YTableTd
            :rowspan="order.items.length + 1 || 1"
            class="consumption-sclad-table__td link"
            @click="handleClickBase(order?.baseId)"
          >
            {{ order.base }}
          </YTableTd>
        </YTableRow>

        <!-- Информация о заказе -->
        <YTableRow
          v-for="item in order.items"
          :key="item.entityId"
          class="consumption-sclad-table__row consumption-sclad-table__row_item"
          @dblclick="handleDblClickItem(order.type, item)"
        >
          <!-- Действие: комплектация -->
          <YTableTd
            class="consumption-sclad-table__td"
            @click.stop="openPopover(`${item.entityId}-${order.id}`)"
          >
            <div class="consumption-sclad-table__wrapper">
              <YPopover
                tooltip="Комплектация"
                :options="item.popover"
                :is-show="
                  statePopover.popoverOpen[`${item.entityId}-${order.id}`]
                "
                class="consumption-sclad-table__popover"
                @close="closePopover(`${item.entityId}-${order.id}`)"
              />
            </div>
          </YTableTd>

          <!-- № заказа -->
          <YTableTd class="consumption-sclad-table__td">
            {{ item.numberOrder }}
          </YTableTd>

          <!-- Тип сущности -->
          <YTableTd class="consumption-sclad-table__td center">
            {{ item.typeLabel }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="consumption-sclad-table__td link"
            @click="handleClickName(item.entityId, item.entityType)"
          >
            {{ item.name }}
          </YTableTd>

          <!-- Кол-во -->
          <YTableTd class="consumption-sclad-table__td center">
            {{ item.count }}
          </YTableTd>

          <!-- Заказчик -->
          <YTableTd class="consumption-sclad-table__td center">
            {{ item.consumator }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalDetal
          v-if="state.isShowDetal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          v-if="state.isShowCbed"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalEquipment
          :open="state.isShowEquipment"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalInventary
          :open="state.isShowInventary"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :open-modal="state.isShowMaterial"
          :id="state.selectedId"
          @close="unmountCloseModal"
        />

        <ModalProduct
          v-if="state.isShowProduct"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalInstrumentInformation
          :open="state.isShowInstrument"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalOpenFile
          v-if="state.isShowDocument"
          :parametrs="state.documentParametrs"
          @unmount="unmountCloseModal"
        />

        <ModalUpComing
          :open="state.isShowWaybill"
          :waybill_id="state.selectedWaybill"
          :data-testid="`ConsumptionSclad-Modal-Upcoming${state.selectedWaybill}`"
          @unmount-save="unmountSaveWaybill"
          @unmount-close="unmountCloseModal"
        />

        <ModalShipments
          :open="state.isShowShipmentModal"
          :id-shipments="state?.selectedShipmentId"
          :data-testid="`ConsumptionSclad-Modal-Shipments${state?.selectedShipmentId}`"
          @unmount-close="unmountCloseModal"
        />

        <ModalShComlitUpdateNew
          :open="state.isShowShComplit"
          :complit="{ id: state.selectedShComplitId }"
          @close="unmountCloseModal"
          :data-testid="`ConsumptionSclad-Modal-ShComlitUpdate${state.selectedShComplitId}`"
        />
        <ModalExpendituresComplect
          :open="state.isShowComplectation"
          :entity-id="state.selectedId"
          :entity-type="state.selectedType"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInventary from '@/components/Inventary/ModalInformation.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import ModalExpendituresComplect from '@/components/Sclad/ConsumptionSclad/ModalExpendituresComplect.vue';
import ModalShComlitUpdateNew from '@/components/Sclad/IssueToPull/ModalShComlitUpdateNew.vue';
import usePopover from '@/extensions/popover/use-popover';
import {
  IConsumptionItem,
  IConsumptionOrder,
  IConsumptionScladTableEmit,
  IConsumptionScladTableProps,
  IConsumptionTableOrder
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import {
  ExpenditureTypeEnum,
  ModelWaybill,
  PositionItemType
} from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { Table } from 'sep-yui';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';
import { onMounted, reactive, useTemplateRef, watch } from 'vue';

defineOptions({
  name: 'ConsumptionScladTable'
});

const { closePopover, openPopover, state: statePopover } = usePopover();

const props = defineProps<IConsumptionScladTableProps>();
const emit = defineEmits<IConsumptionScladTableEmit>();

const state = reactive<{
  orders: IConsumptionTableOrder[];
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowEquipment: boolean;
  isShowInventary: boolean;
  isShowInstrument: boolean;
  isShowMaterial: boolean;
  isShowDocument: boolean;
  isShowWaybill: boolean;
  isShowShComplit: boolean;
  isShowShipmentModal: boolean;
  isShowComplectation: boolean;
  keyModal: number | null;
  selectedId: number | null;
  selectedWaybill: number | null;
  selectedExpenditureId: number | null;
  selectedShComplitId: number | null;
  selectedShipmentId: number | null;
  selectedType: PositionItemType | null;
  documentParametrs: { id: number } | null;
}>({
  orders: [],
  isShowMaterial: false,
  isShowCbed: false,
  isShowDetal: false,
  isShowEquipment: false,
  isShowInstrument: false,
  isShowInventary: false,
  isShowDocument: false,
  isShowProduct: false,
  isShowWaybill: false,
  isShowShComplit: false,
  isShowShipmentModal: false,
  isShowComplectation: false,
  selectedId: null,
  selectedWaybill: null,
  selectedExpenditureId: null,
  selectedShComplitId: null,
  selectedShipmentId: null,
  selectedType: null,
  documentParametrs: null,
  keyModal: null
});

const table = useTemplateRef<InstanceType<typeof Table>>('table');

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowMaterial = false;
  state.isShowCbed = false;
  state.isShowDocument = false;
  state.isShowDetal = false;
  state.isShowEquipment = false;
  state.isShowInventary = false;
  state.isShowInstrument = false;
  state.isShowProduct = false;
  state.isShowWaybill = false;
  state.isShowShComplit = false;
  state.isShowShipmentModal = false;
  state.isShowComplectation = false;
  state.documentParametrs = null;
  state.selectedId = null;
  state.selectedWaybill = null;
  state.selectedShComplitId = null;
  state.selectedExpenditureId = null;
  state.selectedShipmentId = null;
  state.selectedType = null;
  state.keyModal = null;
};

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmountSaveWaybill = (waybill: ModelWaybill): void => {
  if (state.selectedExpenditureId && state.selectedWaybill)
    emit('unmount-save-waybill', {
      expenditure: state.selectedExpenditureId,
      waybill
    });
};

watch(
  () => props.orders,
  () => {
    table.value.scrollToTop();
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает открытие модального окна с основанием
 * @param id
 */
const handleClickBase = (id?: number): void => {
  if (id) {
    state.documentParametrs = {
      id
    };
    state.isShowDocument = true;
  }
};

const handleClickName = (id: number, type: PositionItemType): void => {
  state.selectedId = id;
  switch (type) {
    case PositionItemType.cbed:
      state.isShowCbed = true;
      break;

    case PositionItemType.detal:
      state.isShowDetal = true;
      break;

    case PositionItemType.equipment:
      state.isShowEquipment = true;
      break;

    case PositionItemType.inventary:
      state.isShowInventary = true;
      break;

    case PositionItemType.material:
      state.isShowMaterial = true;
      break;

    case PositionItemType.product:
      state.isShowProduct = true;
      break;

    case PositionItemType.instrument:
      state.isShowInstrument = true;
      break;

    default:
      break;
  }
};

const handleDblClickWaybill = (order: IConsumptionOrder): void => {
  state.selectedExpenditureId = order.id;
  switch (order.type) {
    case ExpenditureTypeEnum.waybill:
      state.selectedWaybill = order.orderId;
      state.isShowWaybill = true;
      break;

    case ExpenditureTypeEnum.shipment:
      state.selectedShComplitId = order.orderId;
      state.keyModal = random(1, 999);
      state.isShowShComplit = true;
      break;
  }
};

const handleDblClickItem = (
  type: ExpenditureTypeEnum,
  item: IConsumptionItem
): void => {
  if (type === ExpenditureTypeEnum.shipment) {
    state.selectedShipmentId = item.entityId;
    if (state.selectedShipmentId) state.isShowShipmentModal = true;
  }
};

const init = (): void => {
  state.orders = getTableOrders(props.orders);
};

const getTableOrders = (
  orders: IConsumptionOrder[]
): IConsumptionTableOrder[] =>
  orders.map(order => {
    const items = order.items.map<
      IConsumptionItem & { popover: IPopoverOption[] }
    >(item => ({
      ...item,
      popover: [
        {
          value: 'Комплектация',
          function: () => {
            state.selectedId = item.entityId;
            state.selectedType = item.entityType;
            state.isShowComplectation = true;
          }
        }
      ]
    }));

    return {
      ...order,
      items
    };
  });
onMounted(() => {
  init();
});
</script>

<style scoped>
.consumption-sclad-table {
}
.consumption-sclad-table__head-row {
  --th-vertical-padding: 1px;
}

.consumption-sclad-table__head-row_second {
  color: var(--blue1);
  --th-vertical-padding: 10.5px;
}

.consumption-sclad-table__th {
}
.consumption-sclad-table__col_number {
  width: 65px;
}

.consumption-sclad-table__col_date,
.consumption-sclad-table__col_type,
.consumption-sclad-table__col_count {
  width: 115px;
}

.consumption-sclad-table__col_base {
  width: 350px;
}

.consumption-sclad-table__col_popover {
  width: 28px;
}

.consumption-sclad-table__col_number-order {
  width: 125px;
}

.consumption-sclad-table__col_name {
  width: 500px;
}

.consumption-sclad-table__col_customer {
  width: 200px;
}

.consumption-sclad-table__search {
  max-width: 655px;
}

.consumption-sclad-table__row {
}

.consumption-sclad-table__row:nth-child(2) .consumption-sclad-table__td {
  border-top: 0.5px solid transparent;
}

.consumption-sclad-table__row:nth-last-child(2) .consumption-sclad-table__td {
  border-bottom: 0.5px solid var(--border-grey);
}

.consumption-sclad-table__row_waybill .consumption-sclad-table__td:last-child {
  border-right: 0.5px solid var(--border-grey);
}

.consumption-sclad-table__row_waybill {
}

.consumption-sclad-table__row_order {
}

.consumption-sclad-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.consumption-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.consumption-sclad-table__popover {
}
</style>
