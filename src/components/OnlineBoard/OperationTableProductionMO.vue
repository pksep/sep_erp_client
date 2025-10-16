<template>
  <YTable
    data-testid="OperationTable-table"
    class="operation-table"
    @unmount-scroll="handlePaginate"
    :column-count="21 + getMaxLengthOperation"
  >
    <template #colspan>
      <col style="width: 28px" class="no-print" />
      <col style="width: 60px" />
      <col style="width: 70px" />
      <col style="width: 100px" />
      <col style="width: 140px" />
      <col style="width: 100px" />
      <col style="width: 145px" />
      <col style="width: 110px" />
      <col style="width: 185px" />
      <col style="width: 100px" />
      <col style="width: 120px" />
      <col style="width: 90px" />
      <col style="width: 110px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col v-for="i in getMaxLengthOperation" :key="i" style="width: 140px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 90px" />
      <col style="width: 105px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="OperationTable-theadRow">
        <YTableTh
          class="no-print"
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-Popover"
        />

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thNumber"
          >№</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thProductionTaskNumber"
          >Номер Пз сборки</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thProductionTaskFinishDate"
          >Дата выполнения Пз</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thResponsible"
          >Сотрудник сборки</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thStartDate"
          >Начало работ</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thImage"
          >Изображение</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thDesignation"
          >Обозначение</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thName"
          >Наименование</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thUrgencyDate"
          >Требуемое время готовности</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thPlanDate"
          >Расчетная дата изготовления</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thEditProductionTaskMO"
          >Изменить ПЗ по МО</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thNeedDeficitCount"
          >Требуемое дефицитное кол-во</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOrderedProductionTaskMO"
          >Заказано по ПЗ МО</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOrdered"
          >Заказано</YTableTh
        >

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOperations-count"
        >
          Операции
        </YTableTh>

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOperations"
          :colspan="getMaxLengthOperation"
        >
          Операции
        </YTableTh>

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOperations-allProductionTaskCount"
        >
          Все по заказу склада
        </YTableTh>

        <YTableTh
          style="height: 30px"
          rowspan="2"
          data-testid="OperationTable-thOperations-actualCountProductionTask"
        >
          Осталось по заказу склада
        </YTableTh>

        <YTableTh
          style="height: 30px"
          data-testid="OperationTable-thExecutionTime"
          colspan="3"
          class="operation-table__th operation-table__th_time"
        >
          Время выполнения, ч/мин
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        data-testid="OperationTable-theadRow-2"
        class="operation-table__head-row operation-table__head-row_time"
      >
        <YTableTh
          style="
            color: var(--text-blue);
            height: 50px;
            border-left: 1px solid var(--border-grey);
          "
          data-testid="OperationTable-thItemTime"
          class="operation-table__th operation-table__cell_per-item"
        >
          1 шт
        </YTableTh>

        <YTableTh
          style="
            color: var(--text-blue);
            height: 50px;
            padding-inline: 22px !important;
          "
          data-testid="OperationTable-thAllTime"
          class="operation-table__th operation-table__cell_total"
        >
          Все
        </YTableTh>
        <YTableTh
          style="color: var(--text-blue); height: 50px"
          data-testid="OperationTable-thLeftTime"
          class="operation-table__th operation-table__cell_left"
        >
          Оставшиеся
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        style="width: 590px"
        class="no-print"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        v-model="state.searchString"
        @enter="handleSearch"
        @choosed="handleSearch"
        data-testid="OperationTable-SearchInput"
      />
    </template>
    <template v-if="items?.length" #body>
      <YTableRow
        v-for="(item, inx) of items"
        :key="`${item.id}_${inx}`"
        data-testid="OperationTable-tbodyRow"
        class="td-row operation-table__row"
      >
        <!-- Действия -->
        <YTableTd
          data-testid="OperationTable-Popover"
          class="center no-print"
          @click="openPopover(item.id)"
          @click.stop
        >
          <div class="center_block">
            <YPopover
              tooltip="Заказы и др."
              :is-show="state.openPopover[item.id]"
              @close="() => (state.openPopover[item.id] = false)"
              :options="[
                {
                  value: 'Заказы',
                  function: () => openShipments(item)
                },
                {
                  value: 'Производственные задания',
                  function: () => (state.selectProductionTaskId = item.id)
                }
              ]"
            />
          </div>
        </YTableTd>

        <!-- № -->
        <YTableTd data-testid="OperationTable-tdNumber" class="center">
          {{ inx + 1 }}
        </YTableTd>

        <!-- Номер Пз сборки -->
        <YTableTd
          data-testid="OperationTable-tdProductionTaskNumber"
          class="center"
          >???</YTableTd
        >

        <!-- Дата выполнения Пз -->
        <YTableTd
          data-testid="OperationTable-tdProductionTaskFinishDate"
          class="center"
          >???</YTableTd
        >

        <!-- Дата выполнения Пз -->
        <YTableTd data-testid="OperationTable-tdResponsible" class="center"
          >???</YTableTd
        >

        <!-- Начало работ -->
        <YTableTd data-testid="OperationTable-tdStartDate" class="center"
          >???</YTableTd
        >

        <!-- Изображение -->
        <YTableTd data-testid="OperationTable-tdImage" class="center">
          <TableImage
            class="operation-table__image"
            :ava-path="item.entity?.ava_path"
            :ava-alt="item?.entity?.name"
          />
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd data-testid="OperationTable-tdDesignation">
          {{ item.entity?.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="link"
          data-testid="OperationTable-tdName"
          @click="openModal(item)"
        >
          {{ item.entity?.name }}
          <AlertTriangle
            v-if="item?.entity?.attention"
            :text="item?.entity?.description"
          />
          <DiscontinuedIcon v-if="item.entity?.discontinued" />
        </YTableTd>

        <!-- Требуемое время готовности -->
        <YTableTd data-testid="OperationTable-tdUrgencyDate" class="center">
          ???
        </YTableTd>

        <!-- Расчетная дата изготовления -->
        <YTableTd data-testid="OperationTable-tdPlanDate" class="center">
          ???
        </YTableTd>

        <!-- Изменить ПЗ по МО -->
        <YTableTd
          data-testid="OperationTable-tdEditProductionTaskMO"
          class="center"
        >
          -
        </YTableTd>

        <!-- Требуемое дефицитное кол-во -->
        <YTableTd
          data-testid="OperationTable-tdNeedDeficitCount"
          class="center"
        >
          ???
        </YTableTd>

        <!-- Заказано по ПЗ МО -->
        <YTableTd
          data-testid="OperationTable-tdOrderedProductionTaskMO"
          class="center"
        >
          {{ item.actualCountByProduction?.quantity || 0 }}
        </YTableTd>

        <!-- Заказано -->
        <YTableTd data-testid="OperationTable-tdOrdered" class="center">
          {{ item.actualCount }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          data-testid="OperationTable-tdOperations-count"
          class="center"
          :class="{ link: !!item.operations?.length }"
          @click="openOperationPath(item)"
        >
          {{ item.operations.length }}
        </YTableTd>

        <!-- Операции -->
        <YTableTd
          data-testid="OperationTable-tdOperations"
          v-for="(operation, operInx) of drawOperations(item)"
          :key="`oper_${operInx}`"
          :class="{
            center: true,
            operation: true,
            'founded-operation': operation.name === props.typeOperationId,
            [calculateOperationStyle(operation.markCreated, item.actualCount)]:
              true
          }"
          :style="{
            hyphens: 'auto',
            background: !operation && 'var(--grey1)',
            borderColor: operation ? 'var(--grey13)' : 'var(--grey3)'
          }"
        >
          <p v-if="!operation">-</p>
          <div v-else>
            <p>
              {{ operation.full_name }}
            </p>

            <span
              >({{ operation.markCreated }}/{{ operation.actualCount }})</span
            >

            <div class="center_block">
              <YTooltip
                position="bottom-left"
                hint="Время выполнения 1 шт ч/мин"
              >
                <div class="center_block" style="margin-block: 0">
                  <YIcon width="13" height="13" name="time" />
                </div>
              </YTooltip>

              <span class="operation-duration-time">
                ({{
                  getTimeFromMinute(
                    operation.mainTime +
                      operation.helperTime +
                      operation.preTime
                  )
                }})
              </span>
            </div>

            <span class="operation-end-time">
              {{ getLocalDateAndTime(new Date()) }}
            </span>
          </div>
        </YTableTd>

        <!-- Все по заказу склада -->
        <YTableTd
          data-testid="OperationTable-tdOperations-allProductionTaskCount"
          class="center"
        >
          ???
        </YTableTd>

        <YTableTd
          data-testid="OperationTable-tdOperations-actualCountProductionTask"
          class="center"
        >
          ???
        </YTableTd>

        <!-- 1 шт -->
        <YTableTd
          data-testid="OperationTable-tdItemTime"
          class="center operation-table__cell_per-item"
        >
          {{ getTimeFromMinute(getExecutionTime(item)) }}
        </YTableTd>

        <!-- Все по ПЗ -->
        <YTableTd
          data-testid="OperationTable-tdAllTime"
          class="center operation-table__cell_total"
        >
          {{ getTimeFromMinute(getExecutionTime(item, true)) }}
        </YTableTd>

        <!-- Осталось на ПЗ -->
        <YTableTd
          data-testid="OperationTable-tdLeftTime"
          class="center operation-table__cell_left"
        >
          {{ getTimeFromMinute(getLeftTime(item)) }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        data-testid="OperationTable-tbodyRow"
        class="td-row operation-table__row operation-table__row_result result-row"
      >
        <!-- Итого -->
        <YTableTd
          class="operation-table__td operation-table__td_result"
          :colspan="dynamicCountColumn"
        >
          Итого:
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_per-item center"
        >
          {{ getTimeFromMinute(totalTimePerItem) }}
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_total center"
        >
          {{ getTimeFromMinute(totalTime) }}
        </YTableTd>

        <YTableTd
          class="operation-table__td operation-table__cell operation-table__cell_left center"
        >
          {{ getTimeFromMinute(totalRemainingTime) }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <ModalCbed
    :open="state.openCbed"
    :id="state.selectCbed?.id"
    :data-testid="`OperationTable-ModalCbed${state.selectCbed?.id}`"
    @unmount="state.openCbed = false"
  />
  <ModalProduct
    :open="state.openProduct"
    :id="state.selectProduct?.id"
    :data-testid="`OperationTable-ModalProduct${state.selectProduct?.id}`"
    @unmount="state.openProduct = false"
  />
  <ModalDetal
    :open="state.openDetal"
    :id="state.selectDetal?.id"
    :data-testid="`OperationTable-ModalDetal${state.selectDetal?.id}`"
    @unmount="state.openDetal = false"
  />

  <ModalShipmentsToIzed
    v-if="state.shipmentKey"
    :key="state.shipmentKey"
    :id="state.entityIdForShipment"
    :type="state.entityTypeForShipment"
  />

  <ModalOperationPath
    :assemble-id="state.assembleId"
    :open="state.showAssembleOperationPathModal"
    :data-testid="`OperationTable-PrintControls-ModalOperation`"
    @unmount-close="closeOperationModal"
    @unmount-change-options="unmountChangeOperations"
  />

  <ModalOperationPathMetaloworking
    :metaloworking-id="state.metaloworkingId"
    :open="state.showOperationPathModal"
    :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking`"
    @unmount-close="closeOperationModal"
    @unmount-mark-ban="unmountBanMark"
    @unmount-change-operations="unmountChangeOperations"
  />

  <ModalOneProductionTaskNew
    :id="state.selectProductionTaskId"
    :open="!!state.selectProductionTaskId"
    @unmount-close="state.selectProductionTaskId = null"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelAssemble,
  ModelMetaloworking,
  ModelOperation,
  ModelMarks
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import {
  IOperationTabelProps,
  IOperationTableEmit
} from '@/components/OnlineBoard/interfaces/interface';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import {
  getLocalDate,
  getLocalDateAndTime,
  getLocalTime
} from '@/utils/date/date-to-locale';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';

const props = defineProps<IOperationTabelProps>();

const emit = defineEmits<IOperationTableEmit>();

const productionTaskStore = useProductionTaskStore();

const dynamicCountColumn = computed<number>(() => {
  let count = 18;

  let countOperation = 1;

  for (const item of props.items) {
    countOperation = Math.max(countOperation, item?.operations?.length || 0);
  }

  count += countOperation;

  return count;
});

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations?.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const state = reactive({
  page: props.page,
  searchString: props.searchString,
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
  openPopover: {},
  entityIdForShipment: null,
  getAllCount: computed(() => productionTaskStore.getOnlineBoardCount),
  metaloworkingId: null,
  assembleId: null,
  selectProductionTaskId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  showAssembleOperationPathModal: false
});

const unmountBanMark = (mark: ModelMarks): void => {
  if (state.metaloworkingId)
    emit('unmount-ban-mark', mark, state.metaloworkingId);

  if (state.assembleId) emit('unmount-ban-mark', mark, state.assembleId);
};

const unmountChangeOperations = (operations: ModelOperation[]): void => {
  if (state.metaloworkingId)
    emit('unmount-change-operations', operations, state.metaloworkingId);

  if (state.assembleId)
    emit('unmount-change-operations', operations, state.assembleId);
};

const getExecutionTime = (
  item: ModelMetaloworking | ModelAssemble,
  isMultyOperationCount: boolean = false
) => {
  const operations = item.operations as ModelOperation[];

  return operations.reduce(
    (aggr, operation) =>
      aggr +
      operation.preTime +
      (operation.helperTime + operation.mainTime) *
        (isMultyOperationCount ? operation.actualCount : 1),
    0
  );
};

const getLeftTime = (item: ModelMetaloworking | ModelAssemble) => {
  const operations = item.operations as ModelOperation[];

  return operations.reduce((aggr, operation) => {
    const count = operation.actualCount - operation.markCreated;
    if (count) {
      return (
        aggr +
        operation.preTime +
        count * (operation.helperTime + operation.mainTime)
      );
    }

    return aggr;
  }, 0);
};

const drawOperations = ({ operations }) => {
  const differenseSize = getMaxLengthOperation.value - operations.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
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

const returnFirstDate = productionEntity => {
  return productionEntity?.shipment
    ? dateToFormat(convertUTCToLocal(productionEntity?.shipment.date_shipments))
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.shipment &&
    productionEntity?.shipment.date_by_urgency
    ? dateToFormat(
        convertUTCToLocal(productionEntity?.shipment.date_by_urgency)
      )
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

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const closeOperationModal = () => {
  state.metaloworkingId = null;
  state.assembleId = null;
  state.keyOperationPathModal = null;
  state.showOperationPathModal = false;
  state.showAssembleOperationPathModal = false;
};

const openOperationPath = entity => {
  if (!entity.operations || !entity.operations?.length)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.workingType === StockOrderType.ass) {
    state.assembleId = entity?.id;
    state.showAssembleOperationPathModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }
};

const handleSearch = (val: string) => {
  emit('unmount-search', val);
};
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
  max-height: calc(100vh - 369px);
  color: var(--black3);
}

.founded-operation {
  border: 1.5px solid var(--black) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 6.5px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-block: 5px;
    gap: 5px;
    font-weight: 700;
  }

  & .operation-duration-time {
    font-size: 12px;
  }

  & .operation-end-time {
    font-weight: 400;
  }
}

td {
  word-break: break-word;
}

th {
  padding-inline: 5px !important;
}

.operation-table__th_time,
.operation-table__cell_left,
.operation-table__cell_per-item,
.operation-table__cell_total,
.operation-table__row_result > * {
  position: sticky;
}

td.operation-table__cell_total,
td.operation-table__cell_per-item,
td.operation-table__cell_left,
.operation-table__row_result > * {
  background: var(--white);
  transition: all 0.2s ease;
}

.operation-table__row:hover
  :is(
    td.operation-table__cell_total,
    td.operation-table__cell_per-item,
    td.operation-table__cell_left,
    .operation-table__row_result > *
  ) {
  background-color: var(--blue21);
}

.operation-table__th_time,
.operation-table__cell_left {
  right: 0;
}

.operation-table__cell_per-item {
  right: 195px;
}

.operation-table__cell_total {
  right: 105px;
}

.operation-table__row_result > td.operation-table__td {
  bottom: 0;
}

.operation-table__td_result {
  font-size: 16px;
  font-weight: 700;
}

.operation-table__image {
  --width: 100px;
  --height: 100px;
}
</style>
