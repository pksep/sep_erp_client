<template>
  <div class="shipments-content" :data-testid="props.dataTestid">
    <div :data-testid="`${props.dataTestid}-Table-Wrapper`">
      <div class="table-section">
        <YTable
          id="tableshipments"
          class="shipments-table"
          :data-testid="`${props.dataTestid}-Table`"
          :is-error="hasFetchError"
          @error-handler="unmountRefresh"
          @unmount-scroll="callPagination"
        >
          <template #colspan>
            <!-- Действия -->
            <col style="width: 26px" />

            <!-- № -->
            <col style="width: 40px" />

            <!-- Заказ -->
            <col style="width: 100px" />

            <!-- Артикул изделия -->
            <col style="width: 100px" />

            <!-- Наименование изделия -->
            <col style="width: 180px" />

            <!-- Потребность по заказам покупателя -->
            <col style="width: 80px" />

            <!-- Кол-во дней -->
            <col style="width: 70px" />

            <!-- Осталось дней -->
            <col style="width: 70px" />

            <!-- Основание -->
            <col style="width: 120px" />

            <!-- Покупатель -->
            <col style="width: 140px" />

            <!-- Уровень комплектации -->
            <col style="width: 80px" />

            <!-- Статус -->
            <col style="width: 100px" />

            <!-- Дата требуемой готовности склада -->
            <col style="width: 100px" />

            <!-- Дата плановой отгрузки -->
            <col style="width: 80px" />

            <!-- Дата фактической отгрузки -->
            <col style="width: 80px" />
          </template>

          <template #head>
            <YHeadTableRow
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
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
                width="64"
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
                :class="{ 'selected-th': props.selectedColumns?.has('name') }"
                :data-testid="`${props.dataTestid}-Thead-Name`"
                :width="props.inModal ? '190' : '251'"
              >
                Наименование изделия
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="quantity"
                data-tour-id="IssueShipment-Table-QuanityPies"
                width="100"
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
                width="69"
                :class="{ 'selected-th': props.selectedColumns?.has('days') }"
                :data-testid="`${props.dataTestid}-Thead-QuanityDays`"
              >
                Кол-во дней
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="remainingDays"
                data-tour-id="IssueShipment-Table-RemainDays"
                width="84"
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
                width="100"
                :class="{ 'selected-th': props.selectedColumns?.has('base') }"
                :data-testid="`${props.dataTestid}-Thead-Main`"
              >
                Основание
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="buyer"
                data-tour-id="IssueShipment-Table-Buyer"
                width="100"
                :class="{ 'selected-th': props.selectedColumns?.has('buyer') }"
                :data-testid="`${props.dataTestid}-Thead-Buyer`"
              >
                Покупатель
              </YTableTh>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="completion"
                data-tour-id="IssueShipment-Table-LevelComplectation"
                width="100"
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
                width="100"
                :class="{ 'selected-th': props.selectedColumns?.has('status') }"
                :data-testid="`${props.dataTestid}-Thead-Status`"
              >
                Статус
              </YTableTh>

              <TableThSort
                v-model="
                  state.sortedThColumns[
                    ProductionPlanSortField.warehouseReadinessDate
                  ].sortDesc
                "
                class="table-yui-kit__th colored shipments-content__th_warehouse-readiness-date shipments-content__th_warehouse-readiness-date-storage"
                data-excel-column="warehouseDate"
                data-tour-id="IssueShipment-Table-DatePlannedStorageReady"
                :class="{
                  'selected-th': props.selectedColumns?.has('warehouseDate')
                }"
                :data-testid="`${props.dataTestid}-Thead-DatePlannedStorageReady`"
                @unmount-change="handleChangeSortTh"
              >
                Дата требуемой готовности склада
              </TableThSort>

              <YTableTh
                class="table-yui-kit__th colored"
                data-excel-column="shipmentDate"
                data-tour-id="IssueShipment-Table-DatePlannedLoad"
                width="100"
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
                width="100"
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
            <template v-if="isLoading">
              <YTableRow v-for="l in 25" :key="l" class="shipments-table__row">
                <YTableTd v-for="i in 15" :key="i" class="shipments-table__td">
                  <YSkeleton class="shipments-table__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>

            <template v-else>
              <YTableRow
                v-for="(shipments, index) of state.getShipments"
                :key="shipments.id"
                :class="[
                  'table-yui-kit__tr',
                  {
                    'table-row_active':
                      state.activedShipment?.id === shipments.id
                  }
                ]"
                :data-table-page-row="shipments.id"
                :data-testid="`${props.dataTestid}-Tbody-TableRow${shipments.id}`"
                @click="() => handleActiveShipment(shipments)"
                @dblclick="() => openShipmentModal(shipments)"
              >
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
                  width="64"
                  :data-testid="`${props.dataTestid}-Tbody-Number${shipments.id}`"
                >
                  {{ rowOffset + index + 1 }}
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
                  :width="'251'"
                  @click.stop="handleClickName(shipments.product?.id)"
                  @dblclick.stop="handleClickName(shipments.product?.id)"
                >
                  <TableNameCell
                    :attention="shipments.product?.attention"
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
                  width="69"
                  :data-testid="`${props.dataTestid}-Product-Kol${shipments.id}`"
                >
                  {{ shipments.kol }}
                </YTableTd>

                <!-- кол-во дней -->
                <YTableTd
                  class="table-yui-kit__td center"
                  width="69"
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
                  width="84"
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
                  width="100"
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

            <YTableRow v-if="isLoadingNextPage" class="shipments-table__row">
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
  IPaginationReturnData,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import {
  reactive,
  computed,
  watch,
  onMounted,
  nextTick,
  ref,
  defineAsyncComponent,
  onUnmounted
} from 'vue';
import {
  IShipmentsTableEmit,
  IShipmentsTableProps
} from '@/components/IssueShipment/interfaces/interfaces';
import { statusShipment } from '@pksep/zod-shared';
import { handleScroll } from '@/utils/pagination';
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
import useShipments from '@/api/shipments';
import { isClientError } from '@pksep/reqi';
import useSignal from '@/extensions/use-signal';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import TableThSort from '@/UI/Table/TableThSort.vue';
import {
  CreateShipmentExcelExportSchema,
  ExcelExportReportType,
  type CreateShipmentExcelExport
} from '@pksep/zod-shared';
import type { ITableSortThItem } from '@/UI/interfaces/interfaces';
import type { TWarehouseReadinessSortField } from '@/utils/interface/sorting';
import useAssemble from '@/api/assemble';

const permissionsStore = usePermissionsStore();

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

const { fetchShipmentsPagination, fetchDocumentsShipments } = useShipments();
const { fetchAssembleByIzdId } = useAssemble();
const { signal, createUpdateDataSignal } = useSignal();

const emit = defineEmits<IShipmentsTableEmit>();
const props = withDefaults(defineProps<IShipmentsTableProps>(), {
  shipmentStatus: () => [statusShipment.done, statusShipment.overbue],
  enableSelecting: false,
  deleteIcon: false,
  dataTestid: 'Shipment',
  searchString: ''
});

const usesPageWindow = computed(
  () =>
    !props.shipments &&
    !props.inModal &&
    !props.enableSelecting &&
    !props.deleteIcon
);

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
  // Важно инициализировать фильтры сразу из props, чтобы первый запрос
  // после обновления страницы ушел уже с полным набором параметров.
  range: props.range || {
    start: null,
    end: null
  },

  loader: false,
  isPaginating: false,
  isErrorFetch: false,

  showModalShipments: false,
  showShipmentComplectModal: false,
  isScrolling: false,
  sortStatusFromProps: props.shipmentStatus,
  currentPage: 0,
  buyerIdFromProps: props.buyerId || 0,
  searchString: props.searchString || '',
  searchEnteredString: '',
  showWaybill: false,
  selectedAss: null,
  getShipmentsCount: 0,
  getShipments: computed(() =>
    props.forPrint
      ? props.shipments ?? []
      : usesPageWindow.value
        ? shipmentWindow.state.items
        : rawShipments.value
  ),
  selectedProductId: null,
  modalBuyerId: null,
  showModalBuyer: false,
  selectedShipments: [],
  sortedThColumns: {
    [ProductionPlanSortField.warehouseReadinessDate]: {
      sortDesc: undefined,
      sortField: ProductionPlanSortField.warehouseReadinessDate
    }
  } as Record<
    TWarehouseReadinessSortField,
    ITableSortThItem<TWarehouseReadinessSortField>
  >
});

const rawShipments = ref<ModelShipments[]>([]);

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
  () => props.searchString,
  async newValue => {
    if (newValue === state.searchString) return;

    // Поисковую строку принимаем извне, чтобы можно было восстановить
    // состояние таблицы из query-параметров.
    clearShipments();
    state.currentPage = 0;
    state.searchString = newValue || '';
    state.loader = true;
    await updateData();
  }
);

watch(
  () => props.shipments,
  () => (state.selectedShipments = [])
);

/**
 * Перезапрашивает первую страницу при смене сортировки таблицы.
 */
const handleChangeSortTh = async (): Promise<void> => {
  // Очищаем текущую выборку, чтобы новый порядок не смешивался со старыми строками.
  clearShipments();
  // Возвращаем пагинацию на первую страницу для запроса с новым sort.
  state.currentPage = 0;
  // Показываем состояние загрузки на время обновления строк.
  state.loader = true;
  await updateData();
};

/** Обрабатывает обновление заказа во вложенной модалке. */
const unmount_shpment = async (): Promise<void> => {
  // Уведомляем родителя об изменении выбранной задачи на отгрузку.
  emit('unmount');

  // Восстанавливаем локальный список, который отображался до открытия модалки.
  if (!usesPageWindow.value) rawShipments.value = [...state.arrShipmentsState];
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
    emit('unmount-search', str);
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
    if (state.activedShipment?.id === shipment.id) {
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
    if (!usesPageWindow.value) state.arrShipmentsState = state.getShipments;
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

/** Загружает документы задачи на отгрузку и открывает найденный файл. */
const openDocuments = async (shipments: ModelShipments) => {
  // Без основания загрузка документа не требуется.
  if (!shipments.base) return;

  // Для запроса документов необходим идентификатор задачи на отгрузку.
  if (!shipments.id) return showMessage('', 'Документов нет', 'w');
  // Загружаем документы напрямую через API без промежуточного store.
  const ships = await fetchDocumentsShipments(shipments.id);

  // Открываем документ, соответствующий основанию задачи на отгрузку.
  if (ships.documents && ships.documents.length) {
    for (const doc of ships.documents) {
      if (doc.name == shipments.base) {
        state.itemFiles = doc;
        state.isShowFileModal = true;
      }
    }
  } else showMessage('', 'Документов нет', 'w');
};

/** Сбрасывает локальные фильтры и повторно загружает первую страницу. */
const clearAllFilters = async () => {
  // Очищаем отображаемые строки перед запросом с начальными фильтрами.
  clearShipments();
  state.loader = true;
  state.currentPage = 0;
  state.sortStatusFromProps = [statusShipment.order, statusShipment.overbue];
  state.buyerIdFromProps = 0;
  state.searchString = '';
  await updateData();
};

/** Единый набор текущих фильтров для основной таблицы и Excel. */
const getTableFilters = (): CreateShipmentExcelExport['filters'] => {
  // JSON-запрос таблицы и задание передают одинаковые границы дат.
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
    sort: Object.values(state.sortedThColumns)
      .filter(column => column.sortDesc !== undefined)
      .map(column => ({ ...column }))
  };
};

/** Проверяет выбранные ключи по опубликованной серверной схеме. */
const createExcelExportRequest = (
  columns: string[]
): CreateShipmentExcelExport => {
  return CreateShipmentExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentList,
    columns,
    filters: getTableFilters()
  });
};
const shipmentWindow = useTablePageWindow({
  pageSize: 25,
  maxPages: 4,
  rowKey: (order: ModelShipments): number => order.id,
  fetchPage: async (
    page,
    {
      filters,
      signal
    }: {
      filters: ReturnType<typeof getTableFilters>;
      signal: AbortSignal;
    }
  ): Promise<IPaginationReturnData<ModelShipments>> => {
    const result = await fetchShipmentsPagination(
      { ...filters, offset: page },
      signal
    );

    // Количество и статус видимой строки обновляются после сохранения заказа.
    return { ...result, rows: result.rows.map(row => reactive(row)) };
  }
});

const rowOffset = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.rowOffset : 0
);
const isLoading = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.loader : state.loader
);
const hasFetchError = computed(() =>
  usesPageWindow.value ? shipmentWindow.state.isErrorFetch : state.isErrorFetch
);
const isLoadingNextPage = computed(() =>
  usesPageWindow.value
    ? shipmentWindow.state.loadingDirection === 'down'
    : state.isPaginating
);
const isExcelExportDisabled = computed(
  () => isLoading.value || hasFetchError.value
);

/** Перечитывает вытесненные заказы для печати просмотренного диапазона. */
const getPrintRows = (): Promise<ModelShipments[] | undefined | null> =>
  usesPageWindow.value
    ? shipmentWindow.getVisitedRows()
    : Promise.resolve(undefined);

/** Загружает задачи на отгрузку с текущими фильтрами и сортировкой. */
const updateData = async (): Promise<void> => {
  // Создаем отдельный signal, чтобы проверять отмену именно этого запроса.
  const currentSignal = createUpdateDataSignal();
  signal.value = currentSignal;

  if (usesPageWindow.value) {
    state.activedShipment = null;
    emit('unmount', null);
    const filters = getTableFilters();
    filters.status = filters.status?.slice();
    await shipmentWindow.reload({ filters, signal: currentSignal });
    return;
  }

  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;

  try {
    if (state.currentPage === 0) {
      state.activedShipment = null;
      emit('unmount', null);
    }

    const res = await fetchShipmentsPagination(
      {
        ...getTableFilters(),
        offset: state.currentPage
      },
      currentSignal
    );

    if (currentSignal.aborted) return;
    concatShipmentsPagination(res);

    if (Array.isArray(props.shipments)) {
      // Передаём родителю копию фактически отображаемого локального списка.
      emit('unmount-set-props', rawShipments.value.slice(0));
    }
  } catch (error) {
    // Отмененный предыдущим запуском запрос не считаем ошибкой загрузки.
    if (currentSignal.aborted) return;

    // Сохраняем текущие строки и показываем встроенное состояние ошибки.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  } finally {
    state.loader = false;
  }
};

/**
 * Повторно загружает текущую страницу задач на отгрузку после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  if (usesPageWindow.value) {
    await shipmentWindow.retry();
    return;
  }

  // Показываем skeleton до завершения повторного запроса.
  state.loader = true;

  // Повторяем запрос с текущими фильтрами, сортировкой и страницей.
  await updateData();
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

/** Подгружает соседнюю страницу в направлении прокрутки. */
const callPagination = (event: Event): void => {
  if (props.forPrint) return;

  if (usesPageWindow.value) {
    void shipmentWindow.handleScroll(event);
    return;
  }

  void nextTick(() =>
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.getShipmentsCount,
      itemsLength: state.getShipments.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    })
  );
};

const shortText = (str: string) => {
  if (str?.length > 50) {
    return str.slice(0, 47) + '...';
  }

  return str;
};

/** Открывает накладную для активной сборки выбранного изделия. */
const openWaybillModal = async shipments => {
  // Без изделия невозможно определить связанную сборку.
  const { productId } = shipments;
  if (!productId) {
    showMessage('', 'Невозможно открыть продукт', 'w');
    return;
  }

  try {
    // Загружаем сборку напрямую через API без сохранения в store.
    const assembly = await fetchAssembleByIzdId(productId, IzdType.product);
    if (!assembly)
      return showMessage('', 'У данного изделия нет запущенной сборки', 'w');
    // Передаём найденную сборку в модалку накладной.
    state.showWaybill = true;
    state.selectedAss = assembly;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const isChecked = (id: number) =>
  state.selectedShipments.some(p => p.id === id);

const checkShipments = (shipment: ModelShipments) => {
  if (props.deleteIcon) {
    emit('unmount-delete', shipment);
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

  emit('unmount-select', state.selectedShipments);
};

/** После удаления обновляет границы страниц серверной выборки. */
const deletePosition = (id: number): void => {
  if (usesPageWindow.value) {
    void updateClearPagination();
    return;
  }

  rawShipments.value = rawShipments.value.filter(
    shipments => shipments.id !== id
  );
};

onMounted(async () => {
  if (props.forPrint) return;

  rawShipments.value = props.shipments
    ? props.shipments?.filter(
        sh =>
          sh.product?.name
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.product?.articl
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase()) ||
          sh.number_order
            ?.toLowerCase()
            .includes(state.searchEnteredString?.toLowerCase())
      )
    : [];

  if (!props.shipments) {
    clearShipments();
    state.loader = true;
    await updateData();
  }
});

onUnmounted(() => {
  state.updateDataController?.abort();
});

defineExpose({
  getPrintRows,
  createExcelExportRequest,
  isExcelExportDisabled,
  clearAllFilters,
  updateClearPagination,
  deletePosition
});
</script>

<style scoped>
.selected-th {
  background-color: var(--table-surface-accent) !important;
}

div.shipments-content {
  &:not(:has(.in-modal)).is-sclad {
    height: fit-content;
    height: calc(100vh - 318px);
  }
}

.shipments-table {
  height: calc(100vh - 320px);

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

.shipments-content__th_warehouse-readiness-date {
  width: 100px;
}

.shipments-content__th_warehouse-readiness-date-storage {
  width: 100px;
}

.shipments-table__search {
  position: sticky !important;
  left: 2px;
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

td.calendar__td {
  hyphens: auto;
}

.shipments-content__th_remain,
.shipments-content__cell_total-time {
  right: 0;
}

.shipments-content__th_complete,
.shipments-content__cell_time-on-assembly {
  right: 100px;
}

.shipments-content__th_required,
.shipments-content__cell_time-on-work {
  right: 200px;
}

.table-yui-kit__tr_total {
  position: sticky;
  bottom: 0;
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
