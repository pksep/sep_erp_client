<template>
  <div class="shipments-content in-modal" :data-testid="props.dataTestid">
    <div :data-testid="`${props.dataTestid}-Table-Wrapper`">
      <div class="table-section">
        <YTable
          id="tableshipments"
          class="shipments-table"
          :data-testid="`${props.dataTestid}-Table`"
          :is-error="props.isFetchError"
          @error-handler="emit('unmount-refresh')"
          @unmount-scroll="
            e => nextTick(() => !props.inModal && callPagination(e))
          "
        >
          <template #head>
            <YHeadTableRow
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <YTableTh
                v-if="props.enableSelecting"
                id="check"
                class="table-yui-kit__th colored"
                data-tour-id="ShipmentsTable-Column-Stolbec1-1"
                width="26"
                :data-testid="`${props.dataTestid}-Thead-Popover`"
              >
                <YCheckbox
                  v-if="!props.deleteIcon"
                  class="shipments-table__checkbox"
                  size="small"
                  :disabled="isDisableCheckedAll()"
                  :model-value="isCheckedAll()"
                  @update:model-value="checked => handleCheckAll(checked)"
                />
              </YTableTh>

              <YTableTh
                id="check"
                class="table-yui-kit__th colored"
                data-tour-id="IssueShipment-Table-Check"
                width="26"
                :data-testid="`${props.dataTestid}-Thead-CheckNoSetting`"
              >
                {{ ' ' }}
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="number"
                data-tour-id="IssueShipment-Table-Number"
                width="40"
                :class="{ 'selected-th': props.selectedColumns?.has('number') }"
                :data-testid="`${props.dataTestid}-Thead-Number`"
              >
                №
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="order"
                data-tour-id="IssueShipment-Table-Order"
                width="100"
                :class="{ 'selected-th': props.selectedColumns?.has('order') }"
                :data-testid="`${props.dataTestid}-Thead-Order`"
              >
                Заказ
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="article"
                data-tour-id="IssueShipment-Table-Article"
                width="100"
                :class="{
                  'selected-th': props.selectedColumns?.has('article')
                }"
                :data-testid="`${props.dataTestid}-Thead-Article`"
              >
                Артикул изделия
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="name"
                data-tour-id="IssueShipment-Table-Name"
                width="180"
                :class="{ 'selected-th': props.selectedColumns?.has('name') }"
                :data-testid="`${props.dataTestid}-Thead-Name`"
              >
                Наименование изделия
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="quantity"
                data-tour-id="IssueShipment-Table-QuanityPies"
                width="80"
                :class="{
                  'selected-th': props.selectedColumns?.has('quantity')
                }"
                :data-testid="`${props.dataTestid}-Thead-QuanityPies`"
              >
                <YTooltip
                  class="shipments-table__tooltip"
                  hint="Потребность по заказам покупателя"
                  position="top-right"
                  :data-testid="`${props.dataTestid}-Thead-QuanityPies-Tooltip`"
                >
                  Потребность по заказам покупателя
                </YTooltip>
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="days"
                data-tour-id="IssueShipment-Table-QuanityDays"
                width="70"
                :class="{ 'selected-th': props.selectedColumns?.has('days') }"
                :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
              >
                Кол-во дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="remainingDays"
                data-tour-id="IssueShipment-Table-RemainDays"
                width="70"
                :class="{
                  'selected-th': props.selectedColumns?.has('remainingDays')
                }"
                :data-testid="`${props.dataTestid}-Thead-RemainDays`"
              >
                Осталось дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="base"
                data-tour-id="IssueShipment-Table-Main"
                width="120"
                :class="{ 'selected-th': props.selectedColumns?.has('base') }"
                :data-testid="`${props.dataTestid}-Thead-Main`"
              >
                Основание
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="buyer"
                data-tour-id="IssueShipment-Table-Buyer"
                width="140"
                :class="{ 'selected-th': props.selectedColumns?.has('buyer') }"
                :data-testid="`${props.dataTestid}-Thead-Buyer`"
              >
                Покупатель
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="completion"
                data-tour-id="IssueShipment-Table-LevelComplectation"
                width="80"
                :class="{
                  'selected-th': props.selectedColumns?.has('completion')
                }"
                :data-testid="`${props.dataTestid}-Thead-LevelComplectation`"
              >
                Уровень комплектации
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="status"
                data-tour-id="IssueShipment-Table-Status"
                width="105"
                :class="{ 'selected-th': props.selectedColumns?.has('status') }"
                :data-testid="`${props.dataTestid}-Thead-Status`"
              >
                Статус
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored shipments-content__th_warehouse-readiness-date"
                data-excel-column="warehouseDate"
                data-tour-id="IssueShipment-Table-DatePlannedStorageReady"
                :class="{
                  'selected-th': props.selectedColumns?.has('warehouseDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedStorageReady`"
              >
                <YTooltip
                  class="shipments-table__tooltip"
                  hint="Дата требуемой готовности склада"
                  position="top-right"
                  :data-testid="`${props.dataTestid}-Thead-DatePlannedStorageReady-Tooltip`"
                >
                  Дата требуемой готовности склада
                </YTooltip>
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="shipmentDate"
                data-tour-id="IssueShipment-Table-DatePlannedLoad"
                width="80"
                :class="{
                  'selected-th': props.selectedColumns?.has('shipmentDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedLoad`"
              >
                Дата плановой отгрузки
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="actualDate"
                data-tour-id="IssueShipment-Table-DateFactShipments"
                width="80"
                :class="{
                  'selected-th': props.selectedColumns?.has('actualDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DateFactShipments`"
              >
                Дата фактической отгрузки
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #search>
            <YSearch
              v-model="state.searchString"
              class="shipments-table__search"
              data-tour-id="IssueShipment-Table-Search"
              show-history
              :data-testid="`${props.dataTestid}-Thead-SearchInput`"
              :placeholder="'Поиск по номеру заказа, артиклу или наименованию'"
              @enter="keySearch"
            />
          </template>

          <template #body>
            <template v-if="state.loader">
              <YTableRow v-for="l in 25" :key="l" class="shipments-table__row">
                <YTableTd v-for="i in 15" :key="i" class="shipments-table__td">
                  <YSkeleton class="shipments-table__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>

            <template v-else>
              <YTableRow
                v-for="(shipments, index) of state.getShipments"
                :key="shipments"
                :class="[
                  'table-yui-kit__tr',
                  {
                    'table-row_active':
                      state.activedShipment?.id === shipments.id
                  }
                ]"
                :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
                @click="() => handleActiveShipment(shipments)"
                @dblclick="() => openShipmentModal(shipments)"
              >
                <!-- checkbox -->
                <YTableTd
                  v-if="props.enableSelecting"
                  class="table-yui-kit__td center"
                  width="50"
                  @click.stop="checkShipments(shipments)"
                >
                  <YIcon
                    v-if="props.deleteIcon"
                    class="red5"
                    name="delete-small"
                  />
                  <YCheckbox
                    v-else
                    class="shipments-table__checkbox"
                    size="small"
                    type="checkbox"
                    :disabled="isDisabledStatus(shipments.status)"
                    :model-value="isChecked(shipments.id)"
                    @click.stop
                    @update:model-value="checkShipments(shipments)"
                  />
                </YTableTd>

                <!-- Действия -->
                <YTableTd
                  class="p-5"
                  width="26"
                  :data-testid="`${props.dataTestid}-Tbody-Popover${shipments.id}`"
                  @click="openPopover(shipments.id)"
                  @click.stop
                >
                  <div class="shipments-table__wrapper">
                    <ActionPopover
                      tooltip="Комплектация, примечание и др."
                      :data-testid="`${props.dataTestid}-Popover${shipments.id}`"
                      :is-show="state.openPopover[shipments.id]"
                      :options="[
                        {
                          value: 'Комплектация',
                          permission: SHIPMENT_COMPLECTATION_VIEW_POLICY,
                          function: () => {
                            state.selectedShipment = shipments;
                            if (shipments.productId) {
                              state.showShipmentComplectModal = true;
                            } else {
                              showMessage(
                                '',
                                'Невозможно открыть продукт',
                                'w'
                              );
                            }
                          }
                        },
                        {
                          value: 'Примечание',
                          function: () => openDescription(shipments.description)
                        },
                        {
                          value: 'Накладная на комплектацию',
                          function: () => openWaybillModal(shipments)
                        }
                      ]"
                      @close="() => (state.openPopover[shipments.id] = false)"
                    />
                  </div>
                </YTableTd>

                <!-- Номер -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="50"
                  :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
                >
                  {{ index + 1 }}
                </YTableTd>

                <!-- Номер заказа -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-NumberOrder${shipments.id}`"
                >
                  {{ shipments.number_order }}
                </YTableTd>

                <!-- Артикл -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-Article${shipments.id}`"
                >
                  {{
                    shipments.product ? shipments.product.articl : 'Нет Изделия'
                  }}
                </YTableTd>

                <!-- Наименование -->
                <YTableTd
                  v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                  class="table-yui-kit__td left link"
                  :data-testid="`${props.dataTestid}-Tbody-Name${shipments.id}`"
                  :width="props.inModal ? '190' : '251'"
                  @click.stop="handleClickName(shipments.product?.id)"
                  @dblclick.stop="handleClickName(shipments.product?.id)"
                >
                  <TableNameCell
                    :attention="shipments.product?.attention"
                    :data-testid="`${props.dataTestid}-TableNameCell`"
                    :description="shipments.product?.description"
                    :discontinued="shipments.product?.discontinued"
                  >
                    {{
                      shipments.product ? shipments.product.name : 'Нет Изделия'
                    }}
                  </TableNameCell>
                </YTableTd>

                <!-- Количество шт -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
                >
                  {{ shipments.kol }}
                </YTableTd>

                <!-- кол-во дней -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="60"
                  :data-testid="`${props.dataTestid}-Product-DateOrder${shipments.id}`"
                >
                  {{
                    dateDifferenceHandle(
                      shipments.date_order,
                      shipments.date_shipments
                    )
                  }}
                </YTableTd>

                <!-- Осталось дней -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="75"
                  :class="{ color_red: daysToGo(shipments.date_shipments) < 0 }"
                  :data-testid="`${props.dataTestid}-Product-ReaminingDays${shipments.id}`"
                >
                  {{ daysToGo(shipments.date_shipments) }}
                </YTableTd>

                <!-- Основное -->
                <YTableTd
                  width="100"
                  :class="{
                    'table-yui-kit__td left': true,
                    link: !!shipments.base
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-ShipmentsBase${shipments.id}`"
                  @click.stop="openDocuments(shipments)"
                  @dblclick.stop="
                    e => {
                      if (shipments.base) {
                        e.stopPropagation();
                      }
                    }
                  "
                >
                  {{ shipments.base ? shortText(shipments.base) : '-' }}
                </YTableTd>

                <!-- Покупатель -->
                <YTableTd class="table-yui-kit__td left">
                  {{ shipments.company?.name || '-' }}
                </YTableTd>

                <!-- Уровень комплектации -->
                <YTableTd class="table-yui-kit__td left">
                  <div class="shipments-table__wrapper">
                    <TableProgressCell :percent="shipments.lvl_complectation" />
                  </div>
                </YTableTd>

                <!-- Статус -->
                <YTableTd
                  class="table-yui-kit__td left"
                  width="95"
                  :data-testid="`${props.dataTestid}-Tbody-Status${shipments.id}`"
                >
                  <div class="shipments-table__wrapper">
                    <YBadges
                      v-if="!!shipments.status"
                      class="badge"
                      disabled
                      readonly
                      :data-testid="`${props.dataTestid}-Status-Badge`"
                      :text="shipments.status"
                      :type="
                        {
                          Удалено: 'pink',
                          Отгружено: 'green',
                          Заказано: 'orange',
                          Просрочено: 'red',
                          'Готово к отгрузке': 'green'
                        }[shipments.status]
                      "
                    />
                  </div>
                </YTableTd>

                <!-- Дата требуемой готовности склада -->
                <YTableTd
                  class="table-yui-kit__td"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
                  @click.stop
                >
                  <div class="center">
                    {{
                      getLocalDateAndTime(
                        shipments.warehouse_readiness_date,
                        true
                      )
                    }}
                  </div>
                </YTableTd>

                <!-- Дата плановой отгрузки -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipments${shipments.id}`"
                >
                  {{ getLocalDate(shipments.date_shipments) }}
                </YTableTd>

                <!-- Дата фактической отгрузки -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="100"
                  :data-testid="`${props.dataTestid}-Tbody-DateShipmentsFakt${shipments.id}`"
                >
                  {{
                    shipments.status === 'Отгружено'
                      ? getLocalDate(
                          shipments?.sh_complits?.[0]?.date_shipments_fakt,
                          '-'
                        )
                      : '-'
                  }}
                </YTableTd>
              </YTableRow>
            </template>

            <YTableRow v-if="state.isPaginating" class="shipments-table__row">
              <YTableTd v-for="i in 15" :key="i" class="shipments-table__td">
                <YSkeleton class="shipments-table__skeleton" />
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <ModalDescription
        :data-testid="`${props.dataTestid}-ModalDescription`"
        :open="state.showDescriptionModal"
        :parametrs="state.description"
        @close="state.showDescriptionModal = false"
      />
      <ModalOpenFile
        :data-testid="`${props.dataTestid}-ModalOpenFile`"
        :open="state.isShowFileModal"
        :parametrs="state.itemFiles"
        @unmount-close="unmountCloseModal"
      />
      <ModalShipmentComplect
        :data-testid="`${props.dataTestid}-ModalShipmentComplect`"
        :open="state.showShipmentComplectModal"
        :shipment="state.selectedShipment"
        @close="state.showShipmentComplectModal = false"
      />
      <ModalShipments
        :data-testid="`${props.dataTestid}-ModalShipment`"
        :idShipments="state.selectedShipment?.id"
        :open="state.showModalShipments"
        :shipmentSclad="props.isSclad"
        @unmount-close="unmountCloseShipmentModal"
        @unmount_shpment="unmount_shpment"
      />
      <ModalAddWaybill
        :assemblyId="state.selectedAss?.id"
        :data-testid="`${props.dataTestid}-ModalAddWaybill`"
        :open="state.showWaybill"
        :type-open="'see'"
        @close="state.showWaybill = false"
      />
      <ModalProduct
        :id="state.selectedProductId"
        :data-testid="`${props.dataTestid}-ModalProduct`"
        :open="state.isShowProductModal"
        @unmount-close="unmountCloseModal"
      />
      <ModalCompany
        :id="state.modalBuyerId"
        :data-testid="`${props.dataTestid}-ModalCompany`"
        :open="state.showModalBuyer"
        @close="state.showModalBuyer = false"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import {
  IzdType,
  ModelShipments,
  IPaginationReturnData
} from '@pksep/zod-shared';
import {
  reactive,
  computed,
  watch,
  onMounted,
  nextTick,
  ref,
  defineAsyncComponent
} from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { IShipmentsTableProps } from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
import useAssemble from '@/api/assemble';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { usePermissionsStore } from '@/stores/permissions';
import {
  PRODUCTS_VIEW_PERMISSION,
  SHIPMENT_COMPLECTATION_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  CreateShipmentExcelExportSchema,
  CreateShipmentOrderPositionsExcelExportSchema,
  ExcelExportReportType,
  type CreateExcelExportDtoZodType,
  type CreateShipmentExcelExport
} from '@pksep/zod-shared';

const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription')
);
const ModalAddWaybill = defineAsyncComponent(
  () => import('@/components/Sclad/Complect/ModalAddWaybill.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipmentComplect = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipmentComplect.vue')
);
const ModalCompany = defineAsyncComponent(
  () => import('@/components/Company/ModalCompany.vue')
);

const shipmentsStore = useShipmentStore();
const assembleApi = useAssemble();
const permissionsStore = usePermissionsStore();

const emit = defineEmits([
  'unmount',
  'select',
  'delete',
  'setProps',
  'unmount-refresh'
]);
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false,
  isFetchError: false,
  dataTestid: 'Shipment'
});

const state = reactive({
  selectedShipment: null,
  activedShipment: null,
  openPopover: {},
  disabledStatuses: ['Отгружено', 'Удалено'],

  arrShipmentsState: [],

  isShowProductModal: false,
  showDescriptionModal: false,
  isShowFileModal: false,
  description: '',

  itemFiles: null,
  range: {
    start: null,
    end: null
  },

  loader: false,
  isPaginating: false,

  showModalShipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  sortStatusFromProps: [statusShipment.order, statusShipment.overbue],
  currentPage: 0,
  buyerIdFromProps: 0,
  searchString: '',
  searchEnteredString: '',
  showWaybill: false,
  selectedAss: null,
  getShipmentsCount: 0,
  getShipments: computed(() => rawShipments.value),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: []
});

const rawShipments = ref<ModelShipments[]>([]);
let usesTableQuery = false;

/** Повторяет параметры штатной загрузки таблицы после поиска или смены фильтров. */
const getTableFilters = (): CreateShipmentExcelExport['filters'] => {
  const dateRange = getTimeForRequest(state.range);
  return {
    parentId: props.parentId || null,
    status: props.shipmentStatus,
    dateRange: {
      start: dateRange.start.toISOString(),
      end: dateRange.end.toISOString()
    },
    companyId: state.buyerIdFromProps,
    searchStr: state.searchString,
    sort: []
  };
};

/** Исходная форма получает головную и дочерние позиции, а поиск использует штатную пагинацию. */
const createExcelExportRequest = (
  columns: string[]
): CreateExcelExportDtoZodType => {
  if (props.shipments && !usesTableQuery) {
    // Экспорт не читает и не сохраняет поля редактируемой формы заказа.
    return CreateShipmentOrderPositionsExcelExportSchema.parse({
      reportType: ExcelExportReportType.shipmentOrderPositions,
      columns,
      filters: {
        shipmentId: props.parentId,
        positionIds: rawShipments.value.map(shipment => shipment.id)
      }
    });
  }
  return CreateShipmentExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentList,
    columns,
    filters: getTableFilters()
  });
};
const isExcelExportDisabled = computed(
  () => state.loader || props.isFetchError
);

/**
 * Синхронизирует локальные строки таблицы с переданными заказами.
 * @param shipments Актуальные заказы для отображения в таблице.
 */
const setShipmentsFromProps = (shipments?: ModelShipments[]): void => {
  // Фильтруем переданные строки с учетом текущей поисковой строки таблицы.
  rawShipments.value = shipments
    ? shipments.filter(
        shipment =>
          shipment.product?.name
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          shipment.product?.articl
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          shipment.number_order
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase())
      )
    : [];
};

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.selectedProductId = null;
  state.isShowFileModal = false;
};

const isDisabledStatus = (status: string) =>
  state.disabledStatuses.includes(status);

watch(
  [
    () => props.range?.start,
    () => props.range?.end,
    () => props.shipmentStatus
  ],
  async ([newStart, newEnd, newStatus], [oldStart, oldEnd, oldStatus]) => {
    const rangeChanged = newStart !== oldStart || newEnd !== oldEnd;
    const statusChanged =
      JSON.stringify(oldStatus) !== JSON.stringify(newStatus);

    if (rangeChanged || statusChanged) {
      state.loader = true;

      if (rangeChanged) {
        state.range = props.range;
      }

      if (statusChanged) {
        state.sortStatusFromProps = props.shipmentStatus;
      }

      clearShipments();
      state.currentPage = 0;

      await updateData();
    }
  }
);

watch(
  () => props.buyerId,
  async newValue => {
    state.loader = true;
    clearShipments();
    state.currentPage = 0;
    state.buyerIdFromProps = newValue;
    await updateData();
  }
);

watch(
  () => props.shipments,
  shipments => {
    // Сбрасываем выбор и обновляем строки после успешного retry родителя.
    state.selectedShipments = [];
    setShipmentsFromProps(shipments);
  }
);

const unmount_shpment = async () => {
  emit('unmount');
  shipmentsStore.pushAddShipments(state.arrShipmentsState);
};

const updateClearPagination = async () => {
  state.loader = true;
  state.currentPage = 0;
  await updateData();
};

const handleClickName = (id?: number): void => {
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;

  if (!id) {
    showMessage('', 'Невозможно открыть продукт', 'w');
    return;
  }
  state.selectedProductId = id;
  state.isShowProductModal = true;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const keySearch = async (str: string): Promise<void> => {
  if (!props.enableSelecting) {
    clearShipments();
    state.currentPage = 0;
    state.searchString = str;
    await updateData();
  } else {
    state.searchEnteredString = str;
  }
};

const handleActiveShipment = (shipment: ModelShipments): void => {
  if (props.deleteIcon) return;
  if (props.enableSelecting) {
    checkShipments(shipment);
  } else {
    if (state.activedShipment === shipment) {
      state.activedShipment = null;
      emit('unmount', null);
    } else {
      state.activedShipment = shipment;
      emit('unmount', shipment);
    }
  }
};

const openShipmentModal = (shipment: ModelShipments): void => {
  if (!props.inModal) {
    if (!shipment.productId) {
      showMessage('', 'У заказа не найдено изделие', 'w');
      return;
    }
    state.selectedShipment = shipment;
    state.arrShipmentsState = state.getShipments;
    state.showModalShipments = true;
  }
};

const unmountCloseShipmentModal = (): void => {
  state.showModalShipments = false;
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.description = description;
};

const dateDifferenceHandle = (date1: string, date2: string) => {
  const diffInMillis =
    new Date(new Date(date2).setHours(0, 0, 0, 0)).getTime() -
    new Date(new Date(date1).setHours(0, 0, 0, 0)).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const daysToGo = (isoDateString: string) => {
  const different = dateDifferenceHandle(
    new Date().toISOString(),
    isoDateString
  );
  return different;
};

const openDocuments = async (shipments: ModelShipments) => {
  if (!shipments.base) return;

  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  const ships = await shipmentsStore.fetchDocumentsShipments(shipments.id);

  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.itemFiles = doc;
        state.isShowFileModal = true;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

const clearAllFilters = async () => {
  shipmentsStore.clearFilters();
  clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
};

const updateData = async () => {
  usesTableQuery = true;
  if (state.currentPage === 0) {
    state.activedShipment = null;
    emit('unmount', null);
  }

  const res = await shipmentsStore.fetchShipmentsPagination({
    ...getTableFilters(),
    offset: state.currentPage
  });

  concatShipmentsPagination(res);

  if (Array.isArray(props.shipments)) {
    emit('setProps', shipmentsStore.getShipments.slice(0));
  }
};

const concatShipmentsPagination = (
  result: IPaginationReturnData<ModelShipments>
) => {
  rawShipments.value = [...rawShipments.value, ...result.rows];
  state.getShipmentsCount = result.rows.length ? result.count : 0;
};

const clearShipments = (): void => {
  rawShipments.value = [];
  state.getShipmentsCount = 0;
};

const paginationFetch = async () => {
  if (state.getShipments.length) {
    try {
      state.currentPage += 1;
      state.isPaginating = true;
      await updateData();
    } finally {
      state.isPaginating = false;
    }
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getShipmentsCount,
    itemsLength: state.getShipments.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
};

const openWaybillModal = async shipments => {
  const { productId } = shipments;
  if (!productId) {
    showMessage('', 'Невозможно открыть продукт', 'w');
    return;
  }
  const assembly = await assembleApi.fetchAssembleByIzdId(
    productId,
    IzdType.product
  );
  if (!assembly)
    return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
  state.showWaybill = true;
  state.selectedAss = assembly;
};

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('delete', shipment);
    return;
  }

  if (isDisabledStatus(shipment.status)) {
    return;
  }

  if (!isChecked(shipment.id)) {
    state.selectedShipments = [...state.selectedShipments, shipment];
  } else {
    state.selectedShipments = [
      ...state.selectedShipments.filter(p => p.id !== shipment.id)
    ];
  }

  emit('select', state.selectedShipments);
};

const isDisableCheckedAll = () => {
  return (
    state.getShipments.filter(sh => !isDisabledStatus(sh.status)).length === 0
  );
};

const isCheckedAll = () => {
  const filteredShipmentIds = state.getShipments
    .filter(sh => !isDisabledStatus(sh.status))
    .map(sh => sh.id)
    .sort();

  const selectedShipmentIds = state.selectedShipments.map(sh => sh.id).sort();

  return (
    filteredShipmentIds.length > 0 &&
    filteredShipmentIds.every(id => selectedShipmentIds.includes(id))
  );
};

const handleCheckAll = (checked: boolean) => {
  if (checked) {
    state.selectedShipments = state.getShipments.filter(
      sh => !isDisabledStatus(sh.status)
    );
  } else {
    state.selectedShipments = [];
  }

  emit('select', state.selectedShipments);
};

onMounted(async () => {
  // Инициализируем локальные строки переданными данными родителя.
  setShipmentsFromProps(props.shipments);

  if (!props.shipments) {
    clearShipments();
    state.loader = true;
    await updateData();
  }
});

defineExpose({
  createExcelExportRequest,
  isExcelExportDisabled,
  clearAllFilters,
  updateClearPagination
});
</script>

<style scoped>
.selected-th {
  background-color: var(--table-surface-accent) !important;
}

.shipments-table {
  max-height: calc(100vh - 320px);
  color: var(--text-primary);

  & th {
    height: 66px;
    hyphens: auto;
    overflow-wrap: anywhere;

    --th-horizontal-padding: 4px;
  }

  & td {
    width: 100px;
    word-break: break-word;
  }

  & .td-flex {
    margin-left: 22px;
    display: flex;
    gap: 10px;

    & > div {
      margin: 0;
    }
  }

  & .icon-yui-kit.red5 {
    color: var(--color, var(--status-error));
  }
}

.shipments-table .shipments-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.shipments-table__checkbox {
  margin-inline: auto;
}

.shipments-content__th_warehouse-readiness-date {
  width: 80px;
}

.shipments-content__th_warehouse-readiness-date-storage {
  width: 80px;
}

.shipments-table__search {
  max-width: 590px;
  height: 40px !important;
}

.table-yui-kit__wrapper {
  display: flex;
  align-items: center;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 32px;
}

:deep(.badge .badges-text) {
  padding: 2px 4px 4px 5px;
}

td.calendar__td {
  hyphens: auto;
}

.shipments-content__th_complete,
.shipments-content__th_remain,
.shipments-content__th_required,
.shipments-content__cell_time-on-assembly,
.shipments-content__cell_time-on-work,
.shipments-content__cell_total-time {
  position: sticky;
  width: 100px;
}

.table-yui-kit__cell_time-on-mo,
.table-yui-kit__cell_time-on-assembly,
.table-yui-kit__cell_total-time {
  position: sticky;
}

.shipments-content__cell_total-time,
.shipments-content__cell_time-on-assembly,
.shipments-content__cell_time-on-work {
  background-color: var(--surface-overlay);
}

.shipments-content__th_remain,
.shipments-content__cell_total-time,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_total-time {
  right: 0;
}

.shipments-content__th_complete,
.shipments-content__cell_time-on-assembly,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_time-on-assembly {
  right: 100px;
}

.shipments-content__th_required,
.shipments-content__cell_time-on-work,
.shipments-content:has(:not(.in-modal)) .table-yui-kit__cell_time-on-mo {
  right: 200px;
}

.shipments-content:has(.in-modal)
  :is(.shipments-content__th_required, .shipments-content__cell_time-on-work) {
  right: 200px;
}

td:is(
    .table-yui-kit__cell_time-on-assembly,
    .table-yui-kit__cell_time-on-mo,
    .table-yui-kit__cell_total-time
  ) {
  background-color: var(--surface-overlay);
}

.table-yui-kit__tr_total {
  position: sticky;
  bottom: 0;
}

.table-yui-kit__tr_total td {
  background-color: var(--surface-overlay);
}

.table-yui-kit__td_result {
  font-size: 16px;
  font-weight: 700;
}

.shipments-table__skeleton {
  min-height: 1lh;
}

.shipments-table__wrapper {
  display: flex;
  justify-content: center;
}

.shipments-content__wrapper {
  display: flex;
  justify-content: center;
}

.table-yui-kit__td,
.shipments-table__td {
  height: 40px;
}
</style>
