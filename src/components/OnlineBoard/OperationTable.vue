<template>
  <div data-testid="OperationTable-root">
    <table data-testid="OperationTable-table" id="tablebody">
      <thead data-testid="OperationTable-thead" class="fixed_table_10">
        <tr data-testid="OperationTable-theadRow">
          <th data-testid="OperationTable-thNumber">№</th>
          <th data-testid="OperationTable-thImage">Изображение</th>
          <th data-testid="OperationTable-thDesignation">Обозначение</th>
          <th data-testid="OperationTable-thName">Наименование</th>
          <th
            data-testid="OperationTable-thType"
            v-if="props.workingType === 'ass'"
          >
            Тип
          </th>
          <th data-testid="OperationTable-thUrgencyDate">Дата по срочности</th>
          <th data-testid="OperationTable-thPlanDate">Дата план. отгрузки</th>
          <th data-testid="OperationTable-thShipments">Заказы</th>
          <th data-testid="OperationTable-thOrdered">Заказано</th>
          <th>Операции</th>
          <th>Готовность в %</th>
          <th
            data-testid="OperationTable-thOperations"
            :colspan="getMaxLengthOperation"
          >
            Операции
          </th>
          <th data-testid="OperationTable-thExecutionTime">
            Время выполнения ч.
          </th>
        </tr>
      </thead>
      <tbody
        v-for="(item, inx) of items"
        :key="inx"
        @click.once="e => selectItem(item, e.target)"
        :data-testid="`OperationTable-Tbody${item.id}`"
      >
        <tr
          data-testid="OperationTable-tbodyRow"
          class="td-row"
          @dblclick="openModal(item)"
        >
          <td data-testid="OperationTable-tdNumber" class="center">
            {{ inx + 1 }}
          </td>
          <td data-testid="OperationTable-tdImage" class="center">
            <img
              v-if="item.entity?.ava_path"
              width="100"
              height="100"
              :src="state.pathCDN + item.entity?.ava_path"
              alt=""
            />
            <img
              v-else
              width="100"
              height="100"
              src="@/assets/img/not_fount_img.jpg"
              alt=""
            />
          </td>
          <td data-testid="OperationTable-tdDesignation" class="center">
            {{ item.entity?.designation }}
          </td>
          <td data-testid="OperationTable-tdName" class="center">
            {{ item.entity?.name }}
            <AlertTriangle
              v-if="item?.entity?.attention"
              :text="item?.entity?.description"
            />
            <DiscontinuedIcon v-if="item.entity?.discontinued" />
          </td>
          <td
            data-testid="OperationTable-tdType"
            class="center"
            v-if="props.workingType === 'ass'"
          >
            <strong> {{ item?.type_izd === 'cbed' ? 'СБ' : 'Изд.' }}</strong>
          </td>
          <td data-testid="OperationTable-tdUrgencyDate" class="center">
            {{ returnUrgencyDate(item) }}
          </td>
          <td data-testid="OperationTable-tdPlanDate" class="center">
            {{ returnFirstDate(item) }}
          </td>
          <td data-testid="OperationTable-tdShipments" class="center">
            <img
              src="@/assets/img/link.jpg"
              @click="openShipments(item)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td data-testid="OperationTable-tdOrdered" class="center">
            {{ item.actualCount }}
          </td>
          <td class="center" :data-testid="`OperationTable-OperationsCell`">
            <p>{{ showOperationLength(item) }}</p>
            <img
              src="@/assets/img/link.jpg"
              @click="openOperationPath(item)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td
            :data-testid="`OperationTable-CompletionPercentageCell`"
            v-if="item.percentCreated >= 100"
            :class="'success_operation center'"
          >
            <span>{{ item.percentCreated }}%</span>
          </td>
          <td
            :data-testid="`OperationTable-CompletionPercentageCell`"
            v-else
            :class="'work_operation center'"
          >
            <span>{{ item.percentCreated }}%</span>
          </td>
          <td
            data-testid="OperationTable-tdOperations"
            v-for="(operation, operInx) of drawOperations(item)"
            :key="`oper_${operInx}`"
            class="center"
            :style="{
              background: !operation && 'rgb(227 227 227',
              border: operation?.selected && '6px solid rgb(0 85 255 / 75%)'
            }"
            :class="
              'center ' +
              calculateOperationStyle(operation.markCreated, item.actualCount)
            "
          >
            <p v-if="!operation"></p>
            <div v-else>
              <p>
                <strong>
                  {{ operation.full_name }}
                </strong>
              </p>
              <span
                >{{ operation.markCreated }} из
                {{ operation.actualCount }}</span
              >
            </div>
          </td>
          <td data-testid="OperationTable-tdExecutionTime" class="center">
            {{ item.executionTime }}
          </td>
        </tr>
      </tbody>
    </table>

    <ModalCbed
      v-if="state.openCbed"
      :id="state.selectCbed?.id"
      @unmount="state.openCbed = false"
      :data-testid="`OperationTable-ModalCbed${state.selectCbed?.id}`"
    />
    <ModalProduct
      v-if="state.openProduct"
      :id="state.selectProduct?.id"
      @unmount="state.openProduct = false"
      :data-testid="`OperationTable-ModalProduct${state.selectProduct?.id}`"
    />
    <ModalDetal
      v-if="state.openDetal"
      :id="state.selectDetal?.id"
      @unmount="state.openDetal = false"
      :data-testid="`OperationTable-ModalDetal${state.selectDetal?.id}`"
    />

    <ModalOperationPathMetaloworking
      @unmount="closeOperationModal"
      :metaloworking-id="state.metaloworkingId"
      v-if="state.showOperationPathModal && state.metaloworkingId"
      :key="state.keyOperationPathModal"
      :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
    />

    <ModalOperationPath
      :open="Boolean(state.showOperationPathModal && state.assembleId)"
      :assembleId="state.assembleId"
      :data-testid="`OperationTable-PrintControls-ModalOperationPath${state.assembleId}`"
      @unmount-close="closeOperationModal"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.entityIdForShipment"
      :type="state.entityTypeForShipment"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import {
  eSelectSpan,
  dateToFormat,
  StockOrderType,
  ActionEntityTypes
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '../Metalloworking/ModalOperationPathMetaloworking.vue';
import { showMessage } from '@/utils';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  workingType: {
    type: String,
    default: ''
  }
});

const state = reactive({
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,
  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  assembleId: null,
  tdSelect: null,
  openProduct: false,
  openDetal: false,
  openCbed: false,
  shipmentKey: null,
  entityTypeForShipment: null,
  entityIdForShipment: null
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations?.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const drawOperations = ({ operations }) => {
  const differenseSize = getMaxLengthOperation.value - operations.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};

const closeOperationModal = () => {
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
};

const calculateOperationStyle = (
  markCreated: number,
  actualCount: number
): string => {
  return markCreated >= actualCount
    ? 'success_operation'
    : markCreated === 0
      ? 'work_operation'
      : 'process_operation';
};

const selectItem = (item, e) => {
  state.tdSelect = eSelectSpan(state.tdSelect, e);
};

const returnFirstDate = productionEntity => {
  return productionEntity?.shipment
    ? dateToFormat(productionEntity?.shipment.date_shipments)
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.shipment
    ? dateToFormat(productionEntity?.shipment.date_by_urgency)
    : '-';
};

const showOperationLength = entity => {
  return entity?.operations?.length || 0;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
  }

  state.keyOperationPathModal = random(1, 999);
  state.showOperationPathModal = true;
};

const openModal = item => {
  if (props.workingType === StockOrderType.metall) {
    state.openDetal = true;
    state.selectDetal = item?.entity;
    state.detalModalKey = random(1, 999);
    return;
  }

  if (item?.type_izd === ActionEntityTypes.cbed) {
    state.openCbed = true;
    state.selectCbed = item?.entity;
    state.cbedModalKey = random(1, 999);
  }

  if (item?.type_izd === ActionEntityTypes.product) {
    state.openProduct = true;
    state.selectProduct = item?.entity;
    state.productModalKey = random(1, 999);
  }
};

const openShipments = item => {
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};
</script>

<style scoped>
table {
  width: 100%;
}
</style>
