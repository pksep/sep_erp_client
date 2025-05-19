<template>
  <div data-testid="OperationTable-root">
    <table data-testid="OperationTable-table" id="tablebody">
      <thead data-testid="OperationTable-thead" class="fixed_table_10">
        <tr data-testid="OperationTable-theadRow">
          <th data-testid="OperationTable-thNumber">№</th>
          <th data-testid="OperationTable-th-number-order">Номер ПЗ</th>
          <th data-testid="OperationTable-th=date">Дата создания</th>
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
          <th data-testid="OperationTable-thOrdered">Заказано по ПЗ</th>
          <th data-testid="OperationTable-thOrdered">Заказано</th>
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
          v-for="(productionItem, prodInx) of item.production"
          :key="productionItem"
          @dblclick="openModal(productionItem)"
        >
          <td
            v-if="prodInx === 0"
            @dblclick.stop
            :rowspan="item.production.length"
            data-testid="OperationTable-tdNumber"
            class="center td-row"
          >
            {{ inx + 1 }}
          </td>
          <td
            @dblclick.stop
            v-if="prodInx === 0"
            :rowspan="item.production.length"
            data-testid="OperationTable-tdDesignation"
            class="center td-row"
          >
            {{ item.id }}
          </td>
          <td
            @dblclick.stop
            v-if="prodInx === 0"
            :rowspan="item.production.length"
            data-testid="OperationTable-tdDesignation"
            class="center td-row"
          >
            {{ dateToFormat(item.due_data) }}
          </td>
          <td rowspan="1" data-testid="OperationTable-tdImage" class="center">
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
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdDesignation"
            class="center"
          >
            {{ productionItem.entity?.designation }}
          </td>
          <td :rowspan="1" data-testid="OperationTable-tdName" class="center">
            {{ productionItem.entity?.name }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdType"
            class="center"
            v-if="props.workingType === 'ass'"
          >
            <strong>
              {{ productionItem?.type_izd === 'cbed' ? 'СБ' : 'Изд.' }}</strong
            >
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdUrgencyDate"
            class="center"
          >
            {{ returnUrgencyDate(productionItem) }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdPlanDate"
            class="center"
          >
            {{ returnFirstDate(productionItem) }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdShipments"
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
            data-testid="OperationTable-tdOrdered-production"
            class="center"
          >
            {{ productionItem.actualCountByProduction }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdOrdered"
            class="center"
          >
            {{ productionItem.actualCount }}
          </td>
          <td
            :rowspan="1"
            data-testid="OperationTable-tdOperations"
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
              (productionItem.operations?.[operInx]?.markCreated >=
              productionItem.operations?.[operInx]?.actualCount
                ? 'success_operation'
                : 'work_operation')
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
            data-testid="OperationTable-tdExecutionTime"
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

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.entityIdForShipment"
      :type="state.entityTypeForShipment"
    />
  </div>
</template>

<script setup>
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

  pathCDN: computed(() => PATH_TO_FILE_CDN),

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
