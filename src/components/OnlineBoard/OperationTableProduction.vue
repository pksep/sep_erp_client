<template>
  <div data-testid="OperationTableProduction-root">
    <table data-testid="OperationTableProduction-table" id="tablebody">
      <thead
        data-testid="OperationTableProduction-thead"
        class="fixed_table_10"
      >
        <tr data-testid="OperationTableProduction-theadRow">
          <th data-testid="OperationTableProduction-thNumber">№</th>
          <th data-testid="OperationTableProduction-th-number-order">
            Номер ПЗ
          </th>
          <th data-testid="OperationTableProduction-th-date">
            Дата выполнения
          </th>
          <th id="th8" data-testid="OperationTableProduction-thImage">
            <p>Изображение</p>
          </th>
          <th data-testid="OperationTableProduction-thDesignation">
            Обозначение
          </th>
          <th data-testid="OperationTableProduction-thName">Наименование</th>
          <th
            data-testid="OperationTableProduction-thType"
            v-if="props.workingType === 'ass'"
          >
            Тип
          </th>
          <th data-testid="OperationTableProduction-thUrgencyDate">
            Дата по срочности
          </th>
          <th data-testid="OperationTableProduction-thPlanDate">
            Дата план. отгрузки
          </th>
          <th data-testid="OperationTableProduction-thShipments">Заказы</th>
          <th data-testid="OperationTableProduction-thOrdered">
            Заказано по ПЗ
          </th>
          <th data-testid="OperationTableProduction-thOrdered">Заказано</th>
          <th>Операции</th>
          <th>Готовность в %</th>
          <th
            data-testid="OperationTableProduction-thOperations"
            :colspan="getMaxLengthOperation"
          >
            Операции
          </th>
          <th data-testid="OperationTableProduction-thExecutionTime">
            Время выполнения ч.
          </th>
        </tr>
      </thead>
      <tbody
        v-for="(item, inx) of props.items"
        :key="inx"
        @click.once="e => selectItem(item, e.target)"
        :data-testid="`OperationTableProduction-Tbody${item.id}`"
      >
        <tr
          data-testid="OperationTableProduction-tbodyRow"
          v-for="(productionItem, prodInx) of item.production"
          :key="productionItem"
          @dblclick="openModal(productionItem)"
        >
          <td
            v-if="prodInx === 0"
            @dblclick.stop="dbClick(item)"
            :rowspan="item.production.length"
            data-testid="OperationTableProduction-tdNumber"
            class="center td-row"
          >
            {{ inx + 1 }}
          </td>
          <td
            @dblclick.stop="dbClick(item)"
            v-if="prodInx === 0"
            :rowspan="item.production.length"
            data-testid="OperationTableProduction-tdDesignation"
            class="center td-row"
          >
            {{ item.id }}
          </td>
          <td
            @dblclick.stop="dbClick(item)"
            v-if="prodInx === 0"
            :rowspan="item.production.length"
            data-testid="OperationTableProduction-tdDesignation"
            class="center td-row"
          >
            {{ dateToFormat(item.due_data) }}
          </td>

          <td
            rowspan="1"
            data-testid="OperationTableProduction-tdImage"
            class="center"
          >
            <span>
              <img
                v-if="productionItem.entity?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + productionItem.entity?.ava_path"
                alt=""
              />
              <img
                v-else
                width="100"
                height="100"
                src="@/assets/img/not_fount_img.jpg"
                alt=""
              />
            </span>
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdDesignation"
            class="center"
          >
            {{ productionItem.entity?.designation }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdName"
            class="center"
          >
            {{ productionItem.entity?.name }}
            <AlertTriangle
              v-if="productionItem?.entity?.attention"
              :text="productionItem?.entity?.description"
            />
            <DiscontinuedIcon v-if="productionItem.entity?.discontinued" />
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdType"
            class="center"
            v-if="props.workingType === 'ass'"
          >
            <strong>
              {{ productionItem?.type_izd === 'cbed' ? 'СБ' : 'Изд.' }}</strong
            >
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdUrgencyDate"
            class="center"
          >
            {{ returnUrgencyDate(productionItem) }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdPlanDate"
            class="center"
          >
            {{ returnFirstDate(productionItem) }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdShipments"
            class="center"
          >
            <img
              src="@/assets/img/link.jpg"
              @click="openShipments(productionItem)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdOrdered-production"
            class="center"
          >
            {{ productionItem.actualCountByProduction }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdOrdered"
            class="center"
          >
            {{ productionItem.actualCount }}
          </td>
          <td
            class="center"
            :data-testid="`OperationTableProduction-OperationsCell`"
          >
            <p>{{ showOperationLength(productionItem) }}</p>
            <img
              src="@/assets/img/link.jpg"
              @click="openOperationPath(productionItem)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td
            :data-testid="`OperationTable-CompletionPercentageCell`"
            v-if="productionItem.percentCreated >= 100"
            :class="'success_operation center'"
          >
            <span>{{ productionItem.percentCreated }}%</span>
          </td>
          <td
            :data-testid="`OperationTable-CompletionPercentageCell`"
            v-else
            :class="'work_operation center'"
          >
            <span>{{ productionItem.percentCreated }}%</span>
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdOperations"
            v-for="operInx of [...Array(getMaxLengthOperation).keys()]"
            :key="`oper_${operInx}`"
            class="center"
            :style="{
              background:
                !productionItem.operations?.[operInx]?.id && 'rgb(227 227 227',
              border:
                productionItem.operations?.[operInx]?.selected &&
                '6px solid rgb(0 85 255 / 75%)'
            }"
            :class="
              'center ' +
              calculateOperationStyle(
                productionItem.operations?.[operInx]?.markCreated,
                productionItem.operations?.[operInx]?.actualCount
              )
            "
          >
            <p v-if="!productionItem.operations?.[operInx]?.id"></p>
            <div v-else>
              <p>
                <strong>
                  {{ productionItem.operations?.[operInx].full_name }}
                </strong>
              </p>
              <span
                >{{ productionItem.operations?.[operInx].markCreated }} из
                {{ productionItem.operations?.[operInx].actualCount }}</span
              >
            </div>
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTableProduction-tdExecutionTime"
            class="center"
          >
            {{ productionItem.executionTime }}
          </td>
        </tr>
      </tbody>
    </table>

    <ModalCbed
      v-if="state.openCbed"
      :id="state.selectCbed?.id"
      @unmount="state.openCbed = false"
      :data-testid="`OperationTableProduction-ModalCbed${state.selectCbed?.id}`"
    />
    <ModalProduct
      v-if="state.openProduct"
      :id="state.selectProduct?.id"
      @unmount="state.openProduct = false"
      :data-testid="`OperationTableProduction-ModalProduct${state.selectProduct?.id}`"
    />
    <ModalDetal
      v-if="state.openDetal"
      :id="state.selectDetal?.id"
      @unmount="state.openDetal = false"
      :data-testid="`OperationTableProduction-ModalDetal${state.selectDetal?.id}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.entityIdForShipment"
      :type="state.entityTypeForShipment"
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
import { IOperationTableProduction } from './interfaces/interface';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import ModalOperationPathMetaloworking from '../Metalloworking/ModalOperationPathMetaloworking.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const emit = defineEmits(['unmount-dbclick']);

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const state = reactive({
  selectCbed: null,
  cbedModalKey: null,
  selectProduct: null,
  productModalKey: null,
  selectDetal: null,
  detalModalKey: null,
  pathCDN: computed(() => PATH_TO_FILE_CDN),

  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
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
    for (const element of item.production) {
      const size = element.operations.length;
      if (maxSize < size) maxSize = size;
    }
  }

  return maxSize;
});

const closeOperationModal = () => {
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
};

const dbClick = (item: any): void => {
  emit('unmount-dbclick', item);
};

const selectItem = (item, e) => {
  state.tdSelect = eSelectSpan(state.tdSelect, e);
};

const returnFirstDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.id
    ? dateToFormat(productionEntity.entity.actual_shipment.date_shipments)
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.id
    ? dateToFormat(productionEntity.entity.actual_shipment.date_by_urgency)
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
