<template>
  <div data-testid="OperationTableProduction-root">
    <YTable
      class="operation-table"
      data-testid="OperationTableProduction-table"
      @unmount-scroll="handlePaginate"
      :column-count="
        (props.workingType === StockOrderType.ass ? 16 : 15) +
        getMaxLengthOperation
      "
    >
      <template #colspan>
        <col style="width: 28px" />
        <col style="width: 60px" />
        <col style="width: 65px" />
        <col style="width: 100px" />
        <col style="width: 28px" />
        <col style="width: 145px" />
        <col style="width: 110px" />
        <col style="width: 160px" />
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 50px"
        />
        <col style="width: 100px" />
        <col style="width: 100px" />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col v-for="i in getMaxLengthOperation" :key="i" style="width: 116px" />
        <col style="width: 110px" />
      </template>
      <template #head>
        <YHeadTableRow data-testid="OperationTableProduction-theadRow">
          <YTableTh data-testid="OperationTableProduction-Popover" />
          <YTableTh data-testid="OperationTableProduction-thNumber">№</YTableTh>
          <YTableTh data-testid="OperationTableProduction-th-number-order">
            Номер ПЗ
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-th-date">
            Дата выполнения
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-Prodoction-Popover" />
          <YTableTh id="th8" data-testid="OperationTableProduction-thImage">
            <p>Изображение</p>
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thDesignation">
            Обозначение
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thName"
            >Наименование</YTableTh
          >
          <YTableTh
            data-testid="OperationTableProduction-thType"
            v-if="props.workingType === StockOrderType.ass"
          >
            Тип
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thUrgencyDate">
            Дата по срочности
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thPlanDate">
            Дата план. отгрузки
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thShipments"
            >Заказы</YTableTh
          >
          <YTableTh data-testid="OperationTableProduction-thOrdered">
            Заказано по ПЗ
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thOrdered"
            >Заказано</YTableTh
          >
          <YTableTh data-testid="OperationTableProduction-thOperations-count"
            >Операции</YTableTh
          >
          <YTableTh
            data-testid="OperationTableProduction-thOperations"
            :colspan="getMaxLengthOperation"
          >
            Операции
          </YTableTh>
          <YTableTh data-testid="OperationTableProduction-thExecutionTime">
            Время выполнения ч.
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          style="width: 590px"
          placeholder="Поиск по наименованию"
          show-history
          v-model="state.searchString"
          @enter="handleSearch"
          @choosed="handleSearch"
          data-testid="OperationTable-SearchInput"
        />
      </template>

      <template #body>
        <YTableRow
          data-testid="OperationTableProduction-tbodyRow"
          v-for="productionItem of props.items"
          :key="productionItem.id"
          @dblclick="
            productionItem.productionCount
              ? openModal(productionItem)
              : dbClick(productionItem)
          "
        >
          <template v-if="productionItem.productionCount">
            <YTableTd
              data-testid="OperationTable-Popover"
              :rowspan="productionItem.productionCount + 1"
              class="center"
            >
              <div class="center_block">
                <YPopover
                  tooltip="Заказы, операции "
                  :options="[
                    {
                      value: 'Заказы',
                      function: () => null
                    },
                    {
                      value: 'Операции',
                      function: () => null
                    }
                  ]"
                />
              </div>
            </YTableTd>
            <YTableTd
              @dblclick.stop="dbClick(productionItem)"
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdNumber"
            >
              {{ productionItem.number }}
            </YTableTd>
            <YTableTd
              @dblclick.stop="dbClick(productionItem)"
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdDesignation"
            >
              {{ productionItem.id }}
            </YTableTd>
            <YTableTd
              @dblclick.stop="dbClick(productionItem)"
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdDesignation"
            >
              {{ dateToFormat(productionItem.dueData) }}
            </YTableTd>
          </template>
          <template v-else>
            <YTableTd
              data-testid="OperationTable-Popover"
              :rowspan="productionItem.productionCount + 1"
              class="center"
            >
              <div class="center_block">
                <YPopover
                  tooltip="Заказы, операции "
                  :options="[
                    {
                      value: 'Заказы',
                      function: () => null
                    },
                    {
                      value: 'Операции',
                      function: () => null
                    }
                  ]"
                />
              </div>
            </YTableTd>
            <YTableTd
              rowspan="1"
              data-testid="OperationTableProduction-tdImage"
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
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdDesignation"
              class="center"
            >
              {{ productionItem.entity?.designation }}
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdName"
              class="center"
            >
              {{ productionItem.entity?.name }}
              <DiscontinuedIcon v-if="productionItem.entity?.discontinued" />
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdType"
              class="center"
              v-if="props.workingType === 'ass'"
            >
              <strong>
                {{
                  productionItem?.type_izd === 'cbed' ? 'СБ' : 'Изд.'
                }}</strong
              >
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdUrgencyDate"
              class="center"
            >
              {{ returnUrgencyDate(productionItem) }}
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdPlanDate"
              class="center"
            >
              {{ returnFirstDate(productionItem) }}
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdOrdered-production"
              class="center"
            >
              {{ productionItem.actualCountByProduction }}
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdOrdered"
              class="center"
            >
              {{ productionItem.actualCount }}
            </YTableTd>
            <YTableTd
              class="center"
              :data-testid="`OperationTableProduction-OperationsCell`"
            >
              <p>{{ showOperationLength(productionItem) }}</p>
              <!--              <img-->
              <!--                src="@/assets/img/link.jpg"-->
              <!--                @click="openOperationPath(productionItem)"-->
              <!--                class="link_img"-->
              <!--                atl="Показать"-->
              <!--              />-->
            </YTableTd>
            <YTableTd
              class="center"
              :data-testid="`OperationTableProduction-OperationsCell`"
            >
              <p>{{ showOperationLength(productionItem) }}</p>
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdOperations"
              v-for="operInx of [...Array(getMaxLengthOperation).keys()]"
              :key="`oper_${operInx}`"
              :style="{
                hyphens: 'auto',
                background: !operInx && 'var(--grey1)',
                borderColor: operInx ? 'var(--grey13)' : 'var(--grey3)'
              }"
              :class="
                'center ' +
                calculateOperationStyle(
                  productionItem.operations?.[operInx]?.markCreated,
                  productionItem?.actualCount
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
            </YTableTd>
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdExecutionTime"
              class="center"
            >
              {{ productionItem.executionTime }}
            </YTableTd>
          </template>
        </YTableRow>
      </template>
    </YTable>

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
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';

const emit = defineEmits([
  'unmount-dbclick',
  'unmount-search',
  'unmount-pagination'
]);

const productionTaskStore = useProductionTaskStore();

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const state = reactive({
  page: props.page,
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
  entityIdForShipment: null,
  searchString: props.searchString,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardProductionCount)
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations?.length || 0;
    if (maxSize < size) maxSize = size;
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

// const openOperationPath = entity => {
//   if (!entity.operations || !entity.operations?.length)
//     return showMessage('', 'Нет Технологической операции!', 'w');
//
//   if (props.workingType === StockOrderType.ass) {
//     state.assembleId = entity?.id;
//   } else if (props.workingType === StockOrderType.metall) {
//     state.metaloworkingId = entity?.id;
//   }
//
//   state.keyOperationPathModal = random(1, 999);
//   state.showOperationPathModal = true;
// };

const handleSearch = (val: string) => {
  emit('unmount-search', val);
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

// const openShipments = item => {
//   if (props.workingType === StockOrderType.metall) {
//     state.entityTypeForShipment = ActionEntityTypes.detal;
//   } else state.entityTypeForShipment = item?.type_izd;
//
//   state.shipmentKey = random(1, 999);
//   state.entityIdForShipment = item.entity.id;
// };

const handlePaginate = () => {
  const paginationFetch = async () => {
    emit('unmount-pagination', ++state.page);
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAllCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};
</script>

<style scoped>
.operation-table {
  max-height: calc(100vh - 403px);
}

.founded-operation {
  border: 1.5px solid var(--black) !important;
}

.table-th {
  line-height: 18px;
  height: 66px;
}

.operation {
  padding: 17px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }
}
</style>
