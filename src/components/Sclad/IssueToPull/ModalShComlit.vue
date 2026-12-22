<template>
  <ModalRight
    v-bind="props"
    class="modal-sh-complit"
    data-tour-id="ModalShComlit-Main"
    width="1420px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @close="closeModal"
    @unmount-refresh="loadShipment"
    @unmount-support="startThisTour"
  >
    <template #title>Отгрузка</template>
    <div id="modal-shComplit" class="modal-content">
      <div class="block" data-testid="ModalShComlit-HeadBlock">
        <div class="row1">
          <div data-tour-id="ModalShComlit-OrderNumber">
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-OrderNumber"
            >
              № заказа:
            </span>
            <span>{{ toShortText(state.numberOrder || '-', 40) }}</span>
          </div>

          <div data-tour-id="ModalShComlit-OrderArticle">
            <span class="info-title" data-testid="ModalShComlit-Label-articl"
              >Артикул:
            </span>
            <span>{{ toShortText(state.articl || '-', 40) }}</span>
          </div>

          <div data-tour-id="ModalShComlit-OrderDate">
            <span class="info-title" data-testid="ModalShComlit-Label-OrderDate"
              >Дата заказа:
            </span>
            <span>{{ getLocalDate(state.dateOrder, '-') }}</span>
          </div>

          <div data-tour-id="ModalShComlit-PlannedDate">
            <span
              class="info-title"
              data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата плановой отгрузки:
            </span>
            <span>{{ getLocalDate(state.dateShipments, '-') }}</span>
          </div>
        </div>

        <div class="row2">
          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              data-tour-id="ModalShComlit-Executor"
              default-option="Не выбран"
              title="Исполняющий:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-creater`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'createrUser')"
            />
          </div>

          <div>
            <YBaseFilter
              v-model="defaultOptionResponsible"
              class="editor__information-responsible"
              data-tour-id="ModalShComlit-Responsible"
              default-option="Не выбран"
              title="Ответственный:"
              is-search
              :data-testid="`${props.dataTestid}-SelectFilter-Responsible`"
              :options="unwrapTitle(state.getUsers)"
              @change="val => filterUsers(val, 'responsibleUser')"
            />
          </div>

          <div>
            <span data-testid="ModalShComlit-Label-ActualShipmentDate"
              >Дата фактической отгрузки:
            </span>

            <YCalendar
              data-testid="ModalShComlit-DatePicter-ActualShipmentDate"
              data-tour-id="ModalShComlit-ActualDate"
              is-small
              :set-date="state.dateShipmentsFakt"
              @change="val => (state.dateShipmentsFakt = val)"
            />
          </div>
        </div>

        <div class="row3">
          <div>
            <span data-testid="ModalShComlit-Label-TransportCompany"
              >Транспортная компания:
            </span>

            <span
              v-if="state.selectedCompany"
              class="link"
              data-testid="ModalShComlit-Label-TransportCompanyName"
              data-tour-id="ModalShComlit-Carrier"
              @click="state.openModalCompany = true"
              >{{ toShortText(state.selectedCompany?.name, 50) }}</span
            >

            <YButton
              class="select-company-button"
              data-testid="ModalShComlit-Label-SelectCompanyButton"
              data-tour-id="ModalShComlit-SelectCarrier"
              size="small"
              @click="state.showCompanyModal = true"
              >Выбрать</YButton
            >
          </div>
        </div>
      </div>

      <div class="block">
        <h3
          class="shCompit-title"
          data-testid="ModalShComlit-Title-Complectation"
          data-tour-id="ModalShComlit-Complectation"
        >
          Комплектация
        </h3>

        <p data-testid="ModalShComlit-TableBodyChild-Controller-Info">
          <span>*</span>Заказы с нулевым требованием по заказу не будут включены
          в отгрузку
        </p>

        <div class="table-scroll" data-testid="ModalShComlit-TableScroll">
          <YTable
            v-if="state.shipments"
            class="shipments-table"
            data-testid="ModalShComlit-Table"
          >
            <template #colspan>
              <!-- № -->
              <col style="width: 40px" />

              <!-- Наименование изделия -->
              <col style="width: 180px" />

              <!-- Заказано всего -->
              <col style="width: 80px" />

              <!-- Отгруженное кол-во -->
              <col style="width: 80px" />

              <!-- Кол-во к отгрузке -->
              <col style="width: 80px" />

              <!-- Свободное кол-во -->
              <col style="width: 80px" />

              <!-- Кол-во готовое к отгрузке -->
              <col style="width: 90px" />

              <!-- Основание -->
              <col style="width: 120px" />

              <!-- Покупатель -->
              <col style="width: 140px" />

              <!-- Потребность к отгрузке -->
              <col style="width: 80px" />

              <!-- Артикул -->
              <col style="width: 100px" />

              <!-- Дата плановой отгрузки -->
              <col style="width: 80px" />

              <!-- ФИО сборщика -->
              <col style="width: 120px" />

              <!-- ФИО контроль -->
              <col style="width: 120px" />
            </template>

            <template #head>
              <YHeadTableRow data-testid="ModalShComlit-TableHeadRow">
                <YTableTh
                  data-excel-column="number"
                  data-testid="ModalShComlit-TableHead-number"
                  data-tour-id="ModalShComlit-Column-Number"
                  :class="{ 'selected-th': selectedExcelColumns.has('number') }"
                >
                  №
                </YTableTh>

                <YTableTh
                  data-excel-column="name"
                  data-testid="ModalShComlit-TableHead-ProductName"
                  data-tour-id="ModalShComlit-Column-ProductName"
                  :class="{ 'selected-th': selectedExcelColumns.has('name') }"
                >
                  Наименование изделия
                </YTableTh>

                <YTableTh
                  data-excel-column="quantity"
                  data-testid="ModalShComlit-TableHead-Quantity"
                  data-tour-id="ModalShComlit-Column-Demand"
                  :class="{
                    'selected-th': selectedExcelColumns.has('quantity')
                  }"
                >
                  <YTooltip
                    class="modal-sh-comlit__tooltip"
                    data-testid="ModalShComlit-TableHead-Quantity-Tooltip"
                    position="top-right"
                    :hint="shipmentDispatchQuantityLabel"
                  >
                    {{ shipmentDispatchQuantityLabel }}
                  </YTooltip>
                </YTableTh>

                <YTableTh
                  data-excel-column="shipped"
                  data-testid="ModalShComlit-TableHead-Shipped"
                  data-tour-id="ModalShComlit-Column-Shipped"
                  :class="{
                    'selected-th': selectedExcelColumns.has('shipped')
                  }"
                >
                  Отгруженное кол-во
                </YTableTh>

                <YTableTh
                  data-excel-column="toShip"
                  data-testid="ModalShComlit-TableHead-Need-By-Shipment"
                  data-tour-id="ModalShComlit-Column-ToShip"
                  :class="{ 'selected-th': selectedExcelColumns.has('toShip') }"
                >
                  Кол-во к отгрузке
                </YTableTh>

                <YTableTh
                  data-excel-column="free"
                  data-testid="ModalShComlit-TableHead-FreeQuantity"
                  data-tour-id="ModalShComlit-Column-FreeQuantity"
                  :class="{ 'selected-th': selectedExcelColumns.has('free') }"
                >
                  Свободное кол-во
                </YTableTh>

                <YTableTh
                  data-excel-column="readyToShipQuantity"
                  data-testid="ModalShComlit-TableHead-ReadyToShipQuantity"
                  data-tour-id="ModalShComlit-Column-ReadyToShipQuantity"
                >
                  Кол-во готовое к отгрузке
                </YTableTh>

                <YTableTh
                  data-excel-column="base"
                  data-testid="ModalShComlit-TableHead-Base"
                  data-tour-id="ModalShComlit-Column-Basis"
                  :class="{ 'selected-th': selectedExcelColumns.has('base') }"
                >
                  Основание
                </YTableTh>

                <YTableTh
                  data-excel-column="buyer"
                  data-testid="ModalShComlit-TableHead-Buyer"
                  data-tour-id="ModalShComlit-Column-Buyer"
                  :class="{ 'selected-th': selectedExcelColumns.has('buyer') }"
                >
                  Покупатель
                </YTableTh>

                <YTableTh
                  data-excel-column="readiness"
                  data-testid="ModalShComlit-TableHead-NeedForShipment"
                  data-tour-id="ModalShComlit-Column-Readiness"
                  :class="{
                    'selected-th': selectedExcelColumns.has('readiness')
                  }"
                >
                  Потребность к отгрузке
                </YTableTh>

                <YTableTh
                  data-excel-column="article"
                  data-testid="ModalShComlit-TableHead-FabricNumber"
                  data-tour-id="ModalShComlit-Column-Article"
                  :class="{
                    'selected-th': selectedExcelColumns.has('article')
                  }"
                >
                  Артикул
                </YTableTh>

                <YTableTh
                  data-excel-column="shipmentDate"
                  data-testid="ModalShComlit-TableHead-ShipmentDate"
                  data-tour-id="ModalShComlit-Column-PlannedDate"
                  :class="{
                    'selected-th': selectedExcelColumns.has('shipmentDate')
                  }"
                >
                  Дата плановой отгрузки
                </YTableTh>

                <YTableTh
                  data-excel-column="builder"
                  data-testid="ModalShComlit-TableHead-Executor"
                  data-tour-id="ModalShComlit-Column-Assembler"
                  :class="{
                    'selected-th': selectedExcelColumns.has('builder')
                  }"
                >
                  ФИО сборщика
                </YTableTh>

                <YTableTh
                  data-excel-column="controller"
                  data-testid="ModalShComlit-TableHead-Controller"
                  data-tour-id="ModalShComlit-Column-Inspector"
                  :class="{
                    'selected-th': selectedExcelColumns.has('controller')
                  }"
                >
                  ФИО контроль
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(shipmentShildren, index) of state.childrens"
                :key="shipmentShildren.id"
                v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                :data-testid="`ModalShComlit-TableBodyChildRow${shipmentShildren.id}`"
                @dblclick="openComplectation(shipmentShildren)"
              >
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ProductName"
                >
                  {{ index + 1 }}
                </YTableTd>

                <!-- Наименование изделия -->
                <YTableTd
                  v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
                  data-testid="ModalShComlit-TableBodyChild-Complectation"
                  @click="handleClickOnProduct(shipmentShildren?.product?.id)"
                >
                  <TableNameCell
                    :attention="shipmentShildren?.product?.attention"
                    :description="shipmentShildren?.product?.description"
                    :discontinued="shipmentShildren?.product?.discontinued"
                    :is-link="Boolean(shipmentShildren?.product?.name)"
                  >
                    {{ shipmentShildren?.product?.name || 'Нет комплектации' }}
                  </TableNameCell>
                </YTableTd>

                <!-- Заказано всего -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Quantity"
                >
                  {{ shipmentShildren?.kol + shipmentShildren?.shipped }}
                </YTableTd>

                <!-- Отгруженное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-Shipped"
                >
                  {{ shipmentShildren?.shipped }}
                </YTableTd>

                <!-- Кол-во к отгрузке -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBody-NeedByShipment"
                  @dblclick.stop
                >
                  <YInputNumber
                    v-model="shipmentShildren.countToShipp"
                    class="modal-sh-comlit__input secondary"
                    data-testid="ModalShComlit-TableBody-NeedByShipmentInput"
                    size="small"
                    is-integer
                    :disabled="
                      state.loader ||
                      state.isFetchError ||
                      !shipmentShildren.countToShipp
                    "
                    :max="
                      Math.min(
                        readyShipments(shipmentShildren),
                        shipmentShildren.kol
                      )
                    "
                    :min="!shipmentShildren.countToShipp ? 0 : 1"
                  />
                </YTableTd>

                <!-- Свободное кол-во -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-FreeQuantity"
                >
                  {{ readyShipments(shipmentShildren) }}
                </YTableTd>

                <!-- Кол-во готовое к отгрузке -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ReadyToShipQuantity"
                >
                  {{ shipmentShildren.ready_to_ship_quantity ?? 0 }}
                </YTableTd>

                <!-- Основание -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-Base"
                  style="width: 50px; word-break: break-all"
                  @click="openDocuments(shipmentShildren)"
                >
                  <span
                    :class="{
                      link: !!shipmentShildren.base,
                      'break-all': true
                    }"
                    >{{ toShortText(shipmentShildren.base || '-', 50) }}</span
                  >
                </YTableTd>
                <!-- Покупатель -->
                <YTableTd
                  v-permission-disabled="COMPANIES_VIEW_PERMISSION"
                  data-testid="ModalShComlit-TableBodyChild-Buyer"
                  @click="openCompany(shipmentShildren?.company?.id)"
                >
                  <span
                    :class="{
                      link: !!shipmentShildren?.company?.name,
                      'break-all': true
                    }"
                    >{{
                      toShortText(shipmentShildren?.company?.name || '-')
                    }}</span
                  >
                </YTableTd>

                <!-- Потребность к отгрузке -->
                <YTableTd>
                  <div
                    class="td-flex"
                    :data-testid="`ModalShComlit-TableBodyChild-NeedForShipment`"
                  >
                    <TableProgressCell
                      :percent="shipmentShildren?.lvl_complectation || 0"
                    />
                  </div>
                </YTableTd>

                <!-- Артикул -->
                <YTableTd
                  data-testid="ModalShComlit-TableBodyChild-FabricNumber"
                >
                  {{ shipmentShildren?.product?.articl || '-' }}
                </YTableTd>

                <!-- Дата плиновой отгрузки -->
                <YTableTd
                  class="center"
                  data-testid="ModalShComlit-TableBodyChild-ShipmentDate"
                >
                  {{ getLocalDate(shipmentShildren.date_shipments, '-') }}
                </YTableTd>

                <!-- ФИО сборщик -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.builder?.login"
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="link left"
                      @click="handleOpenProfile(shipmentShildren?.builder?.id)"
                    >
                      {{ shipmentShildren?.builder?.login }}
                    </span>

                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="selectUser('executor', shipmentShildren.id)"
                    >
                      Выбрать
                    </YButton>

                    <YButton
                      v-if="!!shipmentShildren?.builder?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['builder'] = null"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>

                <!-- ФИО Контроль -->
                <YTableTd data-testid="ModalShComlit-TableBodyChild-Executor">
                  <div class="center_block">
                    <span
                      v-if="!!shipmentShildren?.controller?.login"
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="link left"
                      @click="
                        handleOpenProfile(shipmentShildren?.controller?.id)
                      "
                    >
                      {{ shipmentShildren?.controller?.login }}
                    </span>

                    <YButton
                      v-else
                      class="select-button"
                      size="small"
                      type="secondary"
                      @click.stop="
                        selectUser('controller', shipmentShildren.id)
                      "
                    >
                      Выбрать
                    </YButton>

                    <YButton
                      v-if="!!shipmentShildren?.controller?.login"
                      class="reset-button"
                      size="small"
                      type="secondary"
                      @click.stop="shipmentShildren['controller'] = null"
                    >
                      <YIcon height="18" name="reset" width="18" />
                    </YButton>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>

      <div class="flex">
        <div class="block" data-tour-id="ModalShComlit-MediaFiles">
          <h3 class="shCompit-title">Медиа файлы</h3>

          <AttachFileComponent
            v-model="state.documentsData"
            class="attachment"
            editable
            horizontal
          />
        </div>

        <div
          class="description-section"
          data-testid="ModalShComlit-NoteSection"
        >
          <h3 class="shCompit-title" data-testid="ModalShComlit-Title-Note">
            Описание/Примечание
          </h3>

          <YTextarea
            v-model="state.description"
            class="minor shCompit-textarea"
            data-testid="ModalShComlit-Input-Note"
            data-tour-id="ModalShComlit-Note"
            maxlength="250"
            placeholder="Введите примечание"
          />
        </div>
      </div>
    </div>

    <div class="action-btns" data-testid="ModalShComlit-ButtonControl">
      <YButton
        data-testid="ModalShComlit-Button-Cancel"
        data-tour-id="ModalShComlit-Cancel"
        type="outline"
        @click="closeModal(false)"
      >
        Отменить
      </YButton>

      <YTooltip
        hint="Вы не можете отгрузить заказ. Нет свободных изделий к отгрузке"
        position="top-left"
        size="small"
        :is-can-show="state.hasAccess && !state.isReadyForShipping"
      >
        <YButton
          v-permission-disabled="WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create"
          data-testid="ModalShComlit-Button-Ship"
          data-tour-id="ModalShComlit-Ship"
          :disabled="!state.isReadyForShipping"
          @click="save"
        >
          Отгрузить
        </YButton>
      </YTooltip>

      <HtmlTablePrintControl
        button-size="medium"
        class="print-button"
        data-tour-id="ModalShComlit-Print"
        print-target="#modal-shComplit"
        selection-key="components/Sclad/IssueToPull/ModalShComlit:print"
        type="outline"
        right-modal
        :column-definitions="shipmentDispatchPrintColumns"
        :data-testid="`${props.dataTestid}-Button-Print`"
        :disabled="Boolean(excelDisabledReason)"
        :print-action="printModal"
      />

      <TableExcelExportControl
        v-if="props.open"
        button-size="medium"
        button-type="outline"
        data-tour-id="ModalShComlit-Excel"
        selection-key="components/Sclad/IssueToPull/ModalShComlit:excel"
        right-modal
        :column-definitions="ShipmentDispatchExcelExportColumnDefinitions"
        :create-request="createExcelRequest"
        :data-testid="`${props.dataTestid}-ExcelExport`"
        :disabled="Boolean(excelDisabledReason)"
        :disabled-reason="excelDisabledReason"
        @selection-change="selectedExcelColumns = $event"
      />
    </div>

    <ModalComplect
      :data-testid="`ModalShComlit-ModalKomplect${state.selectShipment?.id}`"
      :open="state.showComplectModal"
      :shipment-id="state.selectShipment?.id"
      @close="unmountCloseModal"
    />
    <ModalListUser
      v-if="state.showModalUser"
      :data-testid="`ModalShComlit-ModalListUser`"
      :get-one="true"
      :open-modal="state.showModalUser"
      :users-list="state.responsibleUser?.id ? [state.responsibleUser.id] : []"
      @close="unmountCloseModal"
      @unmount="unmountUserModal"
    />

    <ModalListBuyer
      v-if="state.showCompanyModal"
      :data-testid="`${props.dataTestid}-ModalListCompany`"
      :default-buyer="state.selectedCompany"
      @change="selectCompany"
      @unmount="unmountCloseModal"
    />

    <ModalCompany
      :id="state.selectedCompany?.id"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="state.openModalCompany"
      @close="unmountCloseModal"
    />

    <ModalCompany
      :id="state.selectedCopmanyId"
      view-only
      :data-testid="`${props.dataTestid}-ModalCompany`"
      :open="!!state.selectedCopmanyId"
      @close="unmountCloseModal"
    />

    <ModalProduct
      :id="state.selectedProductId"
      :data-testid="`${props.dataTestid}-ModalProduct`"
      :open="state.isShowProductModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalOpenFile
      :open="state.isShowFileModal"
      :parametrs="{ id: state.selectedDocumentId }"
      @unmount-close="unmountCloseModal"
    />
    <Loader v-if="state.loader" data-testid="ModalShComlit-Loader" />
  </ModalRight>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShComlitTour } from './modal-sh-comlit.tour';
/**
 * [TemplateDiscovery]:
 * Склад Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на " Отгрузить"
 */

import ModalListUser from '@/components/Users/ModalListUser';
import { isAbortError, showMessage, toShortText, unwrapTitle } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { computed, reactive, ref, watch } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useShipmentStore } from '@/stores/shipments';
import useShipments from '@/api/shipments';
import {
  dateToTimestampFormat,
  type IShippedShipment,
  ModelCompany,
  ModelShipments,
  openInNewTab
} from '@pksep/zod-shared';
import {
  COMPANIES_VIEW_PERMISSION,
  EMPLOYEES_VIEW_PERMISSION,
  PRODUCTS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';
import { IModalShComlitProps } from './interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { useUsersStore } from '@/stores/users';
import ModalListBuyer from '@/components/BaseBuyer/ModalListBuyer.vue';
import ModalCompany from '@/components/Company/ModalCompany.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import type { HtmlPrintColumns } from '@/utils/print/interface/html-table-columns';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateShipmentDispatchExcelExportSchema,
  ExcelExportReportType,
  ShipmentDispatchExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import { useRouter } from 'vue-router';
import ModalComplect from '@/components/IssueShipment/ModalComplect.vue';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { WAREHOUSE_SHIPPING_TASKS_PERMISSIONS } from '@/utils/permissions/permission-policies';

const { startThisTour } = useTour('modal-sh-comlit-tour', modalShComlitTour);
const shipmentsStore = useShipmentStore();
const { fetchReadyToShipQuantityAvailability } = useShipments();
const permissionsStore = usePermissionsStore();
const usersStore = useUsersStore();
const router = useRouter();

const emits = defineEmits(['close']);

const defaultOptionResponsible = ref(null);

const props = withDefaults(defineProps<IModalShComlitProps>(), {});

const shipmentDispatchQuantityLabel = 'Заказано всего';

// Печать использует столбцы формы, сохраняя прежний контракт Excel.
const shipmentDispatchPrintColumns: HtmlPrintColumns = Object.fromEntries(
  Object.entries({
    ...ShipmentDispatchExcelExportColumnDefinitions,
    quantity: {
      ...ShipmentDispatchExcelExportColumnDefinitions.quantity,
      header: shipmentDispatchQuantityLabel
    }
  }).flatMap(([key, definition]) =>
    key === 'free'
      ? [
          [key, definition],
          [
            'readyToShipQuantity',
            { header: 'Кол-во готовое к отгрузке', width: 25 }
          ]
        ]
      : [[key, definition]]
  )
);

const freeQuantities = ref<Record<number, number>>({});
let shipmentLoadRequest = 0;

const state = reactive({
  openModal: false,
  docFiles: [],
  selectShippedId: null,
  showModalFiles: false,
  isChangeFolderFile: false,
  showComplectModal: false,
  showModalUser: false,
  shipments: null,
  isFetchError: false,

  dateOrder: new Date().toLocaleDateString('ru-RU'),
  articl: '',
  numberOrder: '',
  dateShipments: new Date().toLocaleDateString('ru-RU'),
  fabricNumber: '',
  description: '',

  nameCheck: '',

  responsibleUser: null,
  createrUser: null,
  typeOpen: '',

  loader: false,
  dateCreate: new Date().toLocaleDateString('ru-RU'),
  childrens: [],
  lastFormData: null,
  selectShipment: null,
  documentsData: [],
  dateShipmentsFakt: new Date(),
  showCompanyModal: false,
  isShowFileModal: false,
  selectedProductId: null,
  selectedDocumentId: null,
  selectedCopmanyId: null,
  selectedCompany: null,
  isShowProductModal: false,
  openModalCompany: false,
  getUsers: computed(() => usersStore.getUsers),
  hasAccess: computed(() =>
    permissionsStore.can(
      WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create.resource,
      WAREHOUSE_SHIPPING_TASKS_PERMISSIONS.create.action
    )
  ),

  isReadyForShipping: computed(
    (): boolean =>
      !state.loader &&
      !state.isFetchError &&
      state.childrens.some(element => Boolean(element.countToShipp))
  )
});

const unmountCloseModal = (): void => {
  state.isShowProductModal = false;
  state.isShowFileModal = false;
  state.showComplectModal = false;
  state.showCompanyModal = false;
  state.showModalFiles = false;
  state.showModalUser = false;
  state.openModalCompany = false;
  state.selectedCopmanyId = null;
  state.selectedProductId = null;
};

const closeModal = (changed = false): void => {
  emits('close', changed);
  state.dateShipmentsFakt = new Date();
  state.loader = false;
};

const unmountUserModal = data => {
  if (!data) return false;

  const shipmentInedx = state.childrens.findIndex(
    shippedShipment => shippedShipment.id === state.selectShippedId
  );

  if (shipmentInedx !== -1) {
    state.childrens[shipmentInedx][
      state.typeOpen === 'executor' ? 'builder' : 'controller'
    ] = data;
  }

  state.selectShippedId = null;
  state.typeOpen = '';
};

const handleOpenProfile = (id: number): void => {
  // Не открываем профиль без права просмотра сотрудников.
  if (!permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)) return;

  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};

const handleClickOnProduct = (id?: number): void => {
  if (!id) return;

  // Не открываем карточку изделия без права просмотра базы изделий.
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;

  state.selectedProductId = id;
  state.isShowProductModal = true;
};

/** Открывает карточку компании при наличии права просмотра компаний. */
const openCompany = (companyId?: number): void => {
  // Не меняем состояние модалки для запрещённой роли или пустой компании.
  if (!companyId || !permissionsStore.canRequirement(COMPANIES_VIEW_PERMISSION))
    return;

  state.selectedCopmanyId = companyId;
};

const filterUsers = (
  val: string,
  type: 'createrUser' | 'responsibleUser'
): void => {
  state[type] = state.getUsers.find(item => item.login === val);
};

const update = () => {
  state.dateOrder = state.shipments.date_order;
  state.numberOrder = state.shipments.number_order;
  state.articl = state.shipments?.product?.articl;
  state.dateShipments = new Date(state.shipments.date_shipments);
  state.fabricNumber = state.shipments?.product?.designation;
  state.selectedCompany = null;
};

const openComplectation = shipment => {
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;

  state.showComplectModal = true;
  state.selectShipment = shipment;
};

const selectUser = (
  type: 'executor' | 'controller',
  shipmentId: number
): void => {
  state.typeOpen = type;
  state.selectShippedId = shipmentId;

  state.showModalUser = true;
};

/** Передаёт серверу выбранное количество для каждой отгружаемой позиции. */
const save = async (): Promise<void> => {
  const child = state.childrens
    .map(el => ({
      id: el.id,
      shipped: el.countToShipp,
      builderId: el.builder?.id || null,
      controllerId: el.controller?.id || null
    }))
    .filter(shipmentChildren => shipmentChildren.shipped);

  await fetchSave(child);
};

/** Сохраняет отгрузку и один раз сообщает родителю, изменились ли данные. */
const fetchSave = async (child: IShippedShipment[]): Promise<void> => {
  if (!child.length) {
    showMessage('', 'Выберите задачу, ошибка в ID', 'w');

    return;
  }

  const formData = new FormData();
  formData.append('dateOrder', state.dateOrder);
  formData.append('numberOrder', state.numberOrder);
  formData.append('dateShipments', dateToTimestampFormat(state.dateShipments));
  formData.append(
    'dateShipmentsFakt',
    dateToTimestampFormat(state.dateShipmentsFakt)
  );
  formData.append('fabricNumber', state.fabricNumber);
  formData.append('description', state.description);
  formData.append('nameCheck', state.nameCheck);
  formData.append('dateCreate', state.dateCreate);
  formData.append('companyId', state.selectedCompany?.id || '');
  formData.append('responsibleUserId', state.responsibleUser?.id || '');
  formData.append('createrUserId', state.createrUser?.id || '');
  formData.append('childrens', JSON.stringify(child));
  formData.append('docs', JSON.stringify(state.documentsData.map(d => d.id)));
  state.loader = true;
  const saveResult = await shipmentsStore.fetchCreateShComplit(formData);
  state.loader = false;

  if (saveResult) {
    // Частичная отгрузка может оставить ЗО активным: статус берёт родитель с сервера.
    showMessage('', 'Отгрузка произошла успешно ' + state.numberOrder, 's');
  } else showMessage('', 'Произошла ошибка при Отгрузке!', 'e');

  closeModal(Boolean(saveResult));
};

const openDocuments = async shipments => {
  if (!shipments.id || !shipments.base) return;

  if (shipments.documents && shipments.documents.length) {
    for (const doc of shipments.documents) {
      if (doc.name == shipments.base) {
        state.selectedDocumentId = doc.id;
        state.isShowFileModal = true;
        return;
      }
    }
  }
};

/** Возвращает остаток без готового количества, закреплённого за другими ЗО. */
const readyShipments = (sh: Pick<ModelShipments, 'id'>): number => {
  // Собственное назначение сервер оставляет доступным для текущего заказа.
  return freeQuantities.value[sh.id] ?? 0;
};

const selectCompany = (company: ModelCompany) => {
  state.selectedCompany = company;
};

/** Загружает позиции и свободный остаток с учётом всех остальных ЗО изделия. */
const loadShipment = async (): Promise<boolean> => {
  // Не выполняем запрос без идентификатора отгрузки.
  if (!props.shipmentsId) return false;
  const request = ++shipmentLoadRequest;
  // Сбрасываем ошибку перед повторным запросом.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Переданные позиции также требуют актуального расчёта вне текущей страницы.
    const positions = props.selectedShipments?.length
      ? props.selectedShipments
      : [await shipmentsStore.fetchAllShipmentsById(props.shipmentsId)];
    if (positions.some(position => !position)) {
      throw new Error('Позиция отгрузки не найдена');
    }
    const availability = await Promise.all(
      positions.map(position =>
        fetchReadyToShipQuantityAvailability(position.id)
      )
    );
    // Поздний ответ закрытой или уже обновлённой формы не подменяет данные.
    if (request !== shipmentLoadRequest || !props.open) return false;

    freeQuantities.value = Object.fromEntries(
      availability.map(item => [item.id, item.freeQuantity])
    );
    state.childrens = positions.map((position, index) => ({
      ...position,
      kol: availability[index].kol,
      status: availability[index].status,
      // Переданная позиция могла содержать устаревшее назначение.
      ready_to_ship_quantity: availability[index].ready_to_ship_quantity,
      countToShipp: availability[index].availableQuantity
    }));
    state.shipments = state.childrens[0];
    // Повторная загрузка остатка не сбрасывает выбранную транспортную компанию.
    if (!state.openModal) {
      update();
      state.openModal = true;
    }

    return true;
  } catch (error) {
    if (request !== shipmentLoadRequest || !props.open) return false;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return false;
    state.isFetchError = true;
    // При ошибке не подставляем полный остаток, занятый другими заказами.
    showMessage(
      '',
      isClientError(error)
        ? error.message
        : 'Не удалось загрузить свободное количество',
      'e'
    );

    return false;
  } finally {
    if (request === shipmentLoadRequest) state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      if (!props.shipmentsId) {
        return closeModal();
      }
      state.openModal = false;
      state.childrens = [];
      freeQuantities.value = {};
      try {
        // Список пользователей является вспомогательными данными формы.
        await usersStore.getAllUsers({ light: true, checkedCache: false });

        if (!props.open || !(await loadShipment())) return;
      } catch (error) {
        // Отменённый вспомогательный запрос не отображаем как ошибку.
        if (isAbortError(error)) return;
        // Сообщение показываем только для клиентской ошибки.
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }
        throw error;
      }
    } else {
      // Закрытие отменяет применение ещё не завершившегося расчёта.
      shipmentLoadRequest++;
      state.loader = false;
      // При закрытии сбрасываем ошибку основной загрузки.
      state.isFetchError = false;
    }
  },
  { immediate: true }
);

/**
 * Печатает прежнее представление позиций отгрузки.
 */
const printModal = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'modal-shComplit',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Отгрузка',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const excelDisabledReason = computed(() => {
  if (state.loader || state.isFetchError || !state.childrens.length)
    return 'Сначала загрузите позиции отгрузки';
  if (
    state.childrens.some(
      item =>
        item.builder ||
        item.controller ||
        Number(item.countToShipp) !==
          Math.min(readyShipments(item), Number(item.kol || 0))
    )
  ) {
    return 'В таблице есть несохранённые изменения. Excel доступен для исходных позиций заказа';
  }
  return '';
});
const createExcelRequest = (columns: string[]) =>
  CreateShipmentDispatchExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentDispatch,
    columns,
    filters: { shipmentIds: state.childrens.map(item => item.id) }
  });
</script>

<style scoped>
.block {
  margin-bottom: 20px;
  & > p {
    font-size: 14px;
    color: var(--text-primary);
    margin-block: 10px;
    & > span {
      color: var(--status-errorDark);
    }
  }
  & > div {
    display: flex;
    gap: 15px;
  }
}

.row1 {
  align-items: end;
  border-bottom: 1px solid var(--border-table);

  & span {
    color: var(--text-primary);
    margin-bottom: 15px;
    display: inline-block;

    &.info-title {
      color: var(--text-secondary);
      margin-right: 10px;
    }
  }

  & :deep(.filter__header) {
    max-height: 44px;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

.row2 {
  margin-top: 15px;
  gap: 15px;

  & > div {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  :deep(.date-picker-yui-kit__wrapper .small) {
    padding: 0;
  }

  :deep(.date-picker-yui-kit__header-btn) {
    height: 44px;
  }
}

.row3 {
  margin-top: 15px;
  gap: 15px;

  & > div {
    display: flex;
    align-items: center;
    gap: 10px;
    & .select-company-button {
      min-height: 30px;
      padding: 6.5px 8px;
    }
  }
}

.shCompit-title {
  color: var(--text-primary);
  font-weight: 400;
  font-size: 18px;
  margin: 0;
}

.shCompit-textarea {
  margin-top: 10px;
}

table {
  width: 100%;
  font-size: 14px;
}

.flex {
  display: flex;
  gap: 15px;

  & .block {
    width: 1009px;
  }

  & .description-section {
    width: 442px;
  }
}

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}

.shipments-table {
  width: 100%;

  & th {
    height: 66px;
    font-size: 14px;
  }

  & .select-button,
  & .reset-button {
    width: 75px;
    justify-content: center;
    margin: 0 10px;
    min-height: 30px;
    padding: 0;
  }

  & .reset-button {
    width: 32px;
    min-width: 32px;
  }
}

.action-btns {
  display: flex;
  justify-content: center;
  gap: 20px;
  height: 80px;
  padding: 15px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  position: sticky;
  z-index: 9;
  width: 100%;
  bottom: 30px;
  background-color: var(--surface-overlay);
}

.modal-sh-complit .modal-sh-comlit__input {
  width: 100%;
}

* {
  overflow-wrap: anywhere;
}

.modal-content {
  min-height: calc(100vh - 194px);
}

.modal-sh-comlit__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

:deep(.tooltip-yui-kit__hint) {
  --hint-width: 273px;
}

.attachment :deep(.drag-and-drop) {
  --background: var(--surface-overlay) !important;
}
</style>
