<template>
  <div
    class="header-waybill"
    data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
  >
    <div>
      <h3>Информация по {{ title }}</h3>
      <YTable
        data-testid="ModalAddWaybill-ShipmentDetailsTable-Table"
        style="width: 520px"
      >
        <template #colspan>
          <col style="width: 100px" />
          <col style="width: 90px" />
          <col style="width: 90px" />
          <col style="width: 170px" />
          <col />
        </template>
        <template #head>
          <YHeadTableRow
            style="height: 66px"
            data-testid="ModalAddWaybill-ShipmentDetailsTable-TableHeaderRow"
          >
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-OrderNumberColumn"
            >
              № заказа
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-UrgencyDateColumn"
            >
              Дата по срочности
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-PlannedShipmentDateColumn"
            >
              Дата плановой отгрузки
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-CustomerColumn"
            >
              Заказчик
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-QuantityColumn"
            >
              Кол-во
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-for="item of state.ass?.assembleShipments || []"
            :key="item.id"
            data-testid="ModalAddWaybill-ShipmentDetailsTable-TableRow"
          >
            <YTableTd
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-OrderNumberCell`"
            >
              {{ item.number_order }}
            </YTableTd>
            <YTableTd
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-UrgencyDateCell`"
            >
              {{ dateToFormat(item?.date_by_urgency) }}
            </YTableTd>
            <YTableTd
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-PlannedShipmentDateCell`"
            >
              {{ dateToFormat(item.date_shipments) }}
            </YTableTd>
            <YTableTd
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-CustomerCell`"
            >
              {{ item?.company?.name }}
            </YTableTd>
            <YTableTd
              class="center"
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-Row${item.id}-QuantityCell`"
            >
              {{ item.countPerShipment }}
            </YTableTd>
          </YTableRow>
          <YTableRow
            data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetRow"
          >
            <YTableTd
              class="center"
              colspan="5"
              data-testid="ModalAddWaybill-ShipmentDetailsTable-ScladSetLabel"
            >
              Набор на склад
            </YTableTd>
          </YTableRow>
          <YTableRow
            data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalRow"
          >
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalQuantityLabel"
              colspan="5"
              class="th-blue"
            >
              Всего: {{ state.shipmentsKolvo || 0 }}
            </YTableTh>
          </YTableRow>
          <YTableRow
            data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersHeadingRow"
          >
            <YTableTh
              colspan="5"
              data-testid="ModalAddWaybill-ShipmentDetailsTable-StockOrdersLabel"
              class="th-blue"
            >
              Заказы склада
            </YTableTh>
          </YTableRow>
          <YTableRow
            v-for="item of state.stockOrders"
            :key="item.id"
            :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow-${item.id}`"
          >
            <YTableTd class="center">
              <YCheckbox size="small" disabled />
            </YTableTd>
            <YTableTd
              colspan="1"
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-OrderNumberCell`"
            >
              №{{ item?.stock_order?.number_order }}
            </YTableTd>
            <YTableTd class="center">-</YTableTd>
            <YTableTd class="center">-</YTableTd>
            <YTableTd
              class="center"
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-TypeCell`"
            >
              {{ 'Склад' }}
            </YTableTd>
            <YTableTd
              class="center"
              :data-testid="`ModalAddWaybill-ShipmentDetailsTable-StockOrderRow${item.id}-RemainingQuantityCell`"
            >
              {{ item.count_shipments - item.count_create }}
            </YTableTd>
          </YTableRow>
          <YTableRow
            data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoRow"
          >
            <YTableTh
              data-testid="ModalAddWaybill-ShipmentDetailsTable-TotalLeftToDoLabel"
              colspan="5"
              class="th-blue"
            >
              Всего: {{ state.allKolvoLeftToDo || 0 }}
            </YTableTh>
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
      <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading"></h3>

      <YTable
        data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable"
        style="width: 515px; margin-bottom: 15px"
      >
        <template #colspan>
          <col style="width: 110px" />
          <col style="width: 170px" />
          <col style="width: 120px" />
          <col />
        </template>
        <template #head>
          <YHeadTableRow
            style="height: 66px"
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
          >
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
            >
              Обозначение {{ title }}
            </YTableTh>
            <YTableTh data-testid="ModalAddWaybill-WaybillDetails-NameColumn">
              Наименование {{ title }}
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
            >
              Необходимое кол-во по<br />заказу склада
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
            >
              Уровень комплектации
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-if="state.ass"
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
          >
            <YTableTd
              data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
            >
              {{ state.izd?.designation || '-' }}
            </YTableTd>
            <!-- Обозначение -->
            <YTableTd
              class="link"
              data-testid="ModalAddWaybill-WaybillDetails-NameCell"
              @click="state.openCbedId = state.izd.id"
            >
              {{ state.izd?.name || '-' }}
              <DiscontinuedIcon v-if="state.izd?.discontinued" />
            </YTableTd>
            <!-- Наименование -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
            >
              {{ state.izd?.deficit_by_sclad || '-' }}
            </YTableTd>
            <!-- Необходимое кол-во -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
            >
              <div class="center_block" style="gap: 10px">
                <YCircularProgress
                  :percent="+props.izdel.precentCreated || 0"
                />

                <div class="coming-table__percent">
                  {{ props.izdel.precentCreated || 0 }}%
                </div>
              </div>
            </YTableTd>
            <!-- Скомплектовано -->
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div
      class="main_img_container"
      data-testid="ModalAddWaybill-MainImgContainer"
    >
      <h3>Медиа</h3>
      <MediaSlider :data="state.izd?.documents || []" style="width: 411px" />
    </div>
  </div>

  <ModalCbed
    v-if="!!state.openCbedId"
    :id="state.openCbedId"
    @unmount="state.openCbedId = null"
    :data-testid="`TableCbed-Modal${state.openCbedId}`"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { IComplectationTableProps } from '@/components/Assembly/interfaces/interfaces';
import { ActionEntityTypes, dateToFormat } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useTechProcess } from '@/stores/techprocess';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { useAssembleStore } from '@/stores/assemble';

const techProcessStore = useTechProcess();
const assembleStore = useAssembleStore();

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Container-Root'
});

const state = reactive({
  ass: props.izdel,
  load: false,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  assembleId: null,
  metalloworkingId: null,
  komplect: [],
  entityId: null,
  entityType: null,
  openPopover: {},
  izd: null,
  openCbedId: null,
  shipmentsKolvo: 0
});

const title = computed(() => {
  if (state.entityType === ActionEntityTypes.cbed) {
    return 'сборочной единице';
  }
  if (state.entityType === ActionEntityTypes.detal) {
    return 'детале';
  }

  return 'изделию';
});

onMounted(async () => {
  state.ass = await assembleStore.fetchAssembleWaybil(props.izdel.id);
  console.log(props.izdel);
  if (!props.izdel) return;
});

watch(
  () => props.techProcessId,
  async () => {
    if (props.techProcessId) {
      const techprocess = await techProcessStore.fetchTechProcess(
        props.techProcessId
      );
      if (techprocess.cbed) {
        state.izd = techprocess.cbed;
        state.entityType = ActionEntityTypes.cbed;
      } else if (techprocess.detal) {
        state.izd = techprocess.detal;
        state.entityType = ActionEntityTypes.detal;
      } else if (techprocess.product) {
        state.izd = techprocess.product;
        state.entityType = ActionEntityTypes.product;
      }
      state.shipmentsKolvo = state.izd.shipments_kolvo;
    }
  },
  { immediate: true }
);
</script>
<style scoped>
h3 {
  margin: 0 0 15px 0;
}

.table-th {
  line-height: 18px !important;
}

.table-label {
  height: 50px;
  background-color: var(--white) !important;
  color: var(--text-blue);
  font-size: 16px !important;
}

:deep(.accordion__summary h3) {
  color: var(--black) !important;
  font-weight: 400 !important;
}

.header-waybill {
  display: flex;
  gap: 15px;
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.th-blue {
  height: 40px;
  color: var(--blue1);
  background-color: var(--white) !important;
}
</style>
