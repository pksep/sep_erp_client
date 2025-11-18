<template>
  <div data-testid="OperationTableProduction-root">
    <YTable
      class="operation-table"
      data-testid="OperationTableProduction-table"
      @unmount-scroll="handlePaginate"
      :column-count="
        (props.workingType === StockOrderType.ass ? 19 : 16) +
        getMaxLengthOperation
      "
    >
      <template #colspan>
        <col style="width: 28px" class="no-print" />
        <col style="width: 60px" />
        <col style="width: 65px" />
        <col style="width: 100px" />
        <col style="width: 28px" class="no-print" />
        <col style="width: 145px" />
        <col style="width: 130px" />
        <col style="width: 160px" />
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 50px"
        />
        <col style="width: 100px" />
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 100px"
        />
        <col style="width: 100px" />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col
          v-if="props.workingType === StockOrderType.ass"
          style="width: 135px"
        />
        <col style="width: 90px" />
        <col v-for="i in getMaxLengthOperation" :key="i" style="width: 116px" />
        <col style="width: 90px" />
        <col style="width: 90px" />
        <col style="width: 105px" />
      </template>
      <template #head>
        <YHeadTableRow data-testid="OperationTableProduction-theadRow">
          <YTableTh
            class="no-print"
            data-testid="OperationTableProduction-Popover"
            style="height: 30px"
            rowspan="2"
          />

          <YTableTh
            data-testid="OperationTableProduction-thNumber"
            style="height: 30px"
            rowspan="2"
            >№</YTableTh
          >

          <YTableTh
            data-testid="OperationTableProduction-th-number-order"
            style="height: 30px"
            rowspan="2"
          >
            Номер ПЗ
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-th-date"
            style="height: 30px"
            rowspan="2"
          >
            Дата выполнения
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-Prodoction-Popover"
            style="height: 30px"
            rowspan="2"
            class="no-print"
          />

          <YTableTh
            id="th8"
            data-testid="OperationTableProduction-thImage"
            style="height: 30px"
            rowspan="2"
          >
            <p>Изображение</p>
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thDesignation"
            style="height: 30px"
            rowspan="2"
          >
            Обозначение
          </YTableTh>
          <YTableTh
            data-testid="OperationTableProduction-thName"
            style="height: 30px"
            rowspan="2"
            >Наименование</YTableTh
          >

          <YTableTh
            data-testid="OperationTableProduction-thType"
            style="height: 30px"
            rowspan="2"
            v-if="props.workingType === StockOrderType.ass"
          >
            Тип
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thUrgencyDate"
            style="height: 30px"
            rowspan="2"
          >
            Дата по срочности
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-startTime"
            style="height: 30px"
            rowspan="2"
            v-if="props.workingType === StockOrderType.ass"
          >
            Начало работ
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thPlanDate"
            style="height: 30px"
            rowspan="2"
          >
            Дата плановой отгрузки
          </YTableTh>

          <YTableTh
            style="padding-inline: 5px; height: 30px"
            rowspan="2"
            data-testid="OperationTableProduction-thOrdered"
          >
            Заказано по ПЗ
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thOrdered"
            style="height: 30px"
            rowspan="2"
            >Заказано</YTableTh
          >

          <YTableTh
            v-if="props.workingType === StockOrderType.ass"
            data-testid="OperationTableProduction-thRendessToComplectation"
            style="height: 30px"
            rowspan="2"
          >
            Готово к комплектации
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thOperations-count"
            style="height: 30px"
            rowspan="2"
            >Операции</YTableTh
          >

          <YTableTh
            data-testid="OperationTableProduction-thOperations"
            style="height: 30px"
            rowspan="2"
            :colspan="getMaxLengthOperation"
          >
            Операции
          </YTableTh>

          <YTableTh
            data-testid="OperationTableProduction-thExecutionTime"
            style="height: 30px"
            colspan="3"
            class="operation-table__th operation-table__th_time"
            >Время выполнения ч.</YTableTh
          >
        </YHeadTableRow>

        <YHeadTableRow
          data-testid="OperationTableProduction-theadRow-2"
          class="operation-table__head-row operation-table__head-row_time"
        >
          <YTableTh
            style="
              color: var(--text-blue);
              height: 50px;
              border-left: 1px solid var(--border-grey);
            "
            data-testid="OperationTableProduction-thItemTime"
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
            data-testid="OperationTableProduction-thAllTime"
            class="operation-table__th operation-table__cell_total"
          >
            Все по ПЗ
          </YTableTh>

          <YTableTh
            style="
              color: var(--text-blue);
              height: 50px;
              padding-inline: 15px !important;
            "
            data-testid="OperationTableProduction-thLeftTime"
            class="operation-table__th operation-table__cell_left"
          >
            Осталось на ПЗ
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          style="width: 590px"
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
          v-for="(productionItem, inx) of props.items"
          data-testid="OperationTableProduction-tbodyRow"
          class="td-row operation-table__row"
          :key="`${productionItem.id}_${inx}`"
        >
          <template v-if="productionItem.productionCount">
            <!-- Действия -->
            <YTableTd
              data-testid="OperationTable-Popover"
              :rowspan="productionItem.productionCount + 1"
              class="center no-print"
              @click="openPopover(`${productionItem.id}-${inx}`)"
              @click.stop
            >
              <div class="center_block">
                <YPopover
                  tooltip="Производственные задания"
                  :is-show="state.openPopover[`${productionItem.id}-${inx}`]"
                  @close="
                    () =>
                      (state.openPopover[`${productionItem.id}-${inx}`] = false)
                  "
                  :options="[
                    {
                      value: 'Производственные задания',
                      function: () => dbClick(productionItem)
                    }
                  ]"
                />
              </div>
            </YTableTd>

            <!-- № -->
            <YTableTd
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdNumber"
              class="center"
            >
              {{ productionItem.number }}
            </YTableTd>

            <!-- Номер по ПЗ -->
            <YTableTd
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdDesignation"
              class="center"
            >
              {{ productionItem.id }}
            </YTableTd>

            <!-- Дата выполнения -->
            <YTableTd
              :rowspan="productionItem.productionCount + 1"
              data-testid="OperationTableProduction-tdDesignation"
            >
              {{ dateToFormat(convertUTCToLocal(productionItem.dueData)) }}
            </YTableTd>
          </template>
          <template v-else-if="!!productionItem.id">
            <!-- Действия -->
            <YTableTd
              data-testid="OperationTable-Popover"
              :rowspan="1"
              class="center border-left no-print"
              @click.stop="togglePopover(inx, $event)"
            >
              <div class="center_block">
                <YPopover
                  tooltip="Заказы"
                  :is-show="statePopover.popoverOpen[inx]"
                  :options="[
                    {
                      value: 'Заказы',
                      function: () => openShipments(productionItem)
                    }
                  ]"
                  @close="closePopover(inx)"
                  @click.stop="togglePopover(inx, $event)"
                />
              </div>
            </YTableTd>

            <!-- Изображение -->
            <YTableTd
              rowspan="1"
              data-testid="OperationTableProduction-tdImage"
              class="center"
            >
              <TableImage
                class="operation-table__image"
                :ava-path="productionItem.entity?.ava_path"
                :ava-alt="productionItem.entity?.name"
              />
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdDesignation"
            >
              {{ productionItem.entity?.designation }}
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdName"
              class="link"
              @click="openModal(productionItem)"
            >
              {{ productionItem.entity?.name }}
              <AlertTriangle
                v-if="productionItem?.entity?.attention"
                :text="productionItem?.entity?.description"
              />

              <DiscontinuedIcon v-if="productionItem.entity?.discontinued" />
            </YTableTd>

            <!-- Тип -->
            <YTableTd
              style="padding: 0"
              :rowspan="1"
              data-testid="OperationTableProduction-tdType"
              v-if="props.workingType === StockOrderType.ass"
            >
              <div class="center_block">
                <YBadges
                  :text="
                    productionItem?.type_izd === ActionEntityTypes.cbed
                      ? 'СБ'
                      : 'ИЗД'
                  "
                  type="contrast-blue"
                  readonly
                  disabled
                />
              </div>
            </YTableTd>

            <!-- Дата по срочности -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdUrgencyDate"
              class="center"
            >
              {{ returnUrgencyDate(productionItem) }}
            </YTableTd>

            <!-- Начало работ -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdUrgencyDate"
              class="center"
              v-if="props.workingType === StockOrderType.ass"
            >
              {{
                productionItem.startTime
                  ? getLocalDateAndTime(productionItem.startTime, true)
                  : '-'
              }}
            </YTableTd>

            <!-- Дата плановой отгрузки -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdPlanDate"
              class="center"
            >
              {{ returnFirstDate(productionItem) }}
            </YTableTd>

            <!-- Заказано по ПЗ -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-ActualCountByProduction"
              class="center"
            >
              {{ productionItem.actualCountByProduction }}
            </YTableTd>

            <!-- Заказано -->
            <YTableTd
              class="center"
              :data-testid="`OperationTableProduction-ActualCount`"
            >
              <span>{{ productionItem.actualCount }}</span>
            </YTableTd>

            <!-- Готово к комплектации -->
            <YTableTd
              v-if="props.workingType === StockOrderType.ass"
              :rowspan="1"
              data-testid="OperationTableProduction-rendessToComplectation"
              class="center"
            >
              {{ productionItem.quantityToComplect || 0 }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="center link"
              :data-testid="`OperationTableProduction-OperationsCell`"
              @click="openOperationPath(productionItem)"
            >
              {{ showOperationLength(productionItem) }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              :rowspan="1"
              data-testid="OperationTableProduction-tdOperations"
              v-for="operInx of [...Array(getMaxLengthOperation).keys()]"
              :key="`oper_${operInx}`"
              :class="{
                center: true,
                operation: true,
                'founded-operation': props.typeOperationIds?.includes(
                  productionItem.operations?.[operInx]?.name
                ),
                [calculateOperationStyle(
                  productionItem.operations?.[operInx]?.markCreated,
                  productionItem.actualCount
                )]: true
              }"
              :style="{
                hyphens: 'auto',
                background:
                  !productionItem.operations?.[operInx] && 'var(--grey1)',
                borderColor: productionItem.operations?.[operInx]
                  ? 'var(--grey13)'
                  : 'var(--grey3)'
              }"
            >
              <p v-if="!productionItem.operations?.[operInx]">-</p>

              <div v-else>
                <p>
                  {{ productionItem.operations?.[operInx]?.full_name }}
                </p>

                <span
                  >({{ productionItem.operations?.[operInx]?.markCreated }}/{{
                    productionItem.operations?.[operInx]?.actualCount
                  }})</span
                >
                <div class="center_block">
                  <YTooltip
                    position="bottom-left"
                    hint="Время выполнения 1 шт ч/мин"
                  >
                    <div class="center_block" style="margin-top: 0">
                      <YIcon width="13" height="13" name="time" />
                    </div>
                  </YTooltip>
                  ({{
                    getTimeFromMinute(
                      productionItem.operations?.[operInx]?.mainTime +
                        productionItem.operations?.[operInx]?.helperTime +
                        productionItem.operations?.[operInx]?.preTime
                    )
                  }})
                </div>
              </div>
            </YTableTd>

            <!-- 1 шт -->
            <YTableTd
              data-testid="OperationTableProduction-tdItemTime"
              class="center operation-table__cell_per-item"
            >
              {{ getTimeFromMinute(getExecutionTime(productionItem)) }}
            </YTableTd>

            <!-- Все по ПЗ -->
            <YTableTd
              data-testid="OperationTableProduction-tdAllTime"
              class="center operation-table__cell_total"
            >
              {{ getTimeFromMinute(getExecutionTime(productionItem, true)) }}
            </YTableTd>

            <!-- Осталось на ПЗ -->
            <YTableTd
              data-testid="OperationTableProduction-tdLeftTime"
              class="center operation-table__cell_left"
            >
              {{ getTimeFromMinute(getLeftTime(productionItem)) }}
            </YTableTd>
          </template>
        </YTableRow>

        <YTableRow
          data-testid="OperationTable-tbodyRow"
          class="td-row operation-table__row operation-table__row_result result-row"
          id="result-row"
        >
          <!-- Итого -->
          <YTableTd
            class="operation-table__td operation-table__td_result"
            :colspan="dynamicCountColumn"
          >
            Итого:
          </YTableTd>

          <!-- ИТОГО 1 шт -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_per-item center"
          >
            {{ getTimeFromMinute(totalTimePerItem || 0) }}
          </YTableTd>

          <!-- ИТОГО Все по ПЗ -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_total center"
          >
            {{ getTimeFromMinute(totalTime || 0) }}
          </YTableTd>

          <!-- ИТОГО Осталось на ПЗ -->
          <YTableTd
            class="operation-table__td operation-table__cell operation-table__cell_left center"
          >
            {{ getTimeFromMinute(totalRemainingTime || 0) }}
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalCbed
      :open="state.openCbed"
      :id="state.selectCbed?.id"
      :data-testid="`OperationTableProduction-ModalCbed${state.selectCbed?.id}`"
      @unmount="state.openCbed = false"
    />
    <ModalProduct
      :open="state.openProduct"
      :id="state.selectProduct?.id"
      :data-testid="`OperationTableProduction-ModalProduct${state.selectProduct?.id}`"
      @unmount="state.openProduct = false"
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
      :metaloworking-id="state.metaloworkingId"
      :open="state.showOperationPathModal"
      :data-testid="`OperationTable-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
      @unmount-close="closeOperationModal"
      @unmount-mark-ban="unmountBanMark"
      @unmount-change-operations="unmountChangeOperations"
    />

    <ModalOperationPath
      :open="state.isShowAssembleOperationModal"
      :assembleId="state.assembleId"
      :data-testid="`OperationTable-PrintControls-ModalOperationPath${state.assembleId}`"
      @unmount-close="closeOperationModal"
      @unmount-change-options="unmountChangeOperations"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive } from 'vue';
import {
  dateToFormat,
  StockOrderType,
  ActionEntityTypes,
  ModelMetaloworking,
  ModelAssemble,
  ModelOperation,
  ModelMarks,
  worksHors
} from '@pksep/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import {
  IOperationTableProduction,
  IOperationTableProductionEmit
} from './interfaces/interface';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { showMessage } from '@/utils';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '../Metalloworking/ModalOperationPathMetaloworking.vue';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { getTimeFromMinute } from '@/utils/time';
import usePopover from '@/extensions/popover/use-popover';
import TableImage from '@/UI/TableImage.vue';
import { convertUTCToLocal } from '@/utils/date/get-utc-date';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

const productionTaskStore = useProductionTaskStore();
const { closePopover, togglePopover, state: statePopover } = usePopover();

const props = withDefaults(defineProps<IOperationTableProduction>(), {
  items: () => []
});

const emit = defineEmits<IOperationTableProductionEmit>();

const dynamicCountColumn = computed<number>(() => {
  let count = 13;
  if (props.workingType === StockOrderType.ass) count += 3;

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
    const size = item.operations?.length || 0;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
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
  openPopover: {},

  metaloworkingId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  isShowAssembleOperationModal: false,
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

const openPopover = (id: string): void => {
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
  state.isShowAssembleOperationModal = false;
};

const dbClick = (item: any): void => {
  emit('unmount-dbclick', item);
};

const returnFirstDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.id
    ? dateToFormat(
        convertUTCToLocal(
          productionEntity.entity.actual_shipment.date_shipments
        )
      )
    : '-';
};

const returnUrgencyDate = productionEntity => {
  return productionEntity?.entity?.actual_shipment?.date_by_urgency
    ? dateToFormat(
        convertUTCToLocal(
          productionEntity.entity.actual_shipment.date_by_urgency
        )
      )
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
    state.isShowAssembleOperationModal = true;
  } else if (props.workingType === StockOrderType.metall) {
    state.metaloworkingId = entity?.id;
    state.showOperationPathModal = true;
  }

  state.keyOperationPathModal = random(1, 999);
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
  const time = operations.reduce((aggr, operation) => {
    const count = Math.max(operation.actualCount - operation.markCreated, 0);

    if (count) {
      const timePerOpertaion =
        count === 0 ? 0 : Math.ceil(worksHors(operation, count));

      aggr += timePerOpertaion;
    }

    return aggr;
  }, 0);

  return time;
};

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

const openShipments = item => {
  if (props.workingType === StockOrderType.metall) {
    state.entityTypeForShipment = ActionEntityTypes.detal;
  } else state.entityTypeForShipment = item?.type_izd;

  state.shipmentKey = random(1, 999);
  state.entityIdForShipment = item.entity.id;
};

const handlePaginate = () => {
  const paginationFetch = async () => {
    emit('unmount-pagination', ++state.page);
  };

  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAllCount,
    itemsLength: 0,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};
</script>

<style scoped>
.operation-table {
  max-height: calc(100vh - 415px);
  color: var(--black3);
}

.founded-operation {
  border: 1.5px solid var(--black) !important;
}

.table-th {
  line-height: 18px !important;
}

.operation {
  padding: 17px 8px;

  & p {
    margin: 0;
  }

  & span {
    font-weight: 700;
  }

  & .center_block {
    margin-top: 5px;
    font-weight: 700;
  }
}
.border-left {
  border-left: 0.5px solid var(--border-grey) !important;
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
