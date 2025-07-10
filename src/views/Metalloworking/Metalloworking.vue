<template>
  <BasePage class="metalloworking">
    <template #title> Металлообработка </template>

    <template #default>
      <div class="metalloworking__content">
        <div class="metalloworking__row">
          <YButton
            class="metalloworking__button"
            type="outline"
            size="small"
            @click="handleClickDetalByOperation"
          >
            Детали по операциями
          </YButton>
        </div>

        <div class="metalloworking__with-filters">
          <OrderFilter
            class="metalloworking__order"
            :subtype-entity="[IzdType.detal]"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div class="metalloworking__filters">
            <ParentFilter
              class="metalloworking__objects"
              @unmount="unmountChangePrantData"
            />

            <YBaseFilter
              class="metalloworking__executor"
              title="Исполнтиель:"
              default-option="Все"
              is-show-mini-options
              is-posible-to-clear
              v-model="stateMetalloworkinTable.usersId"
              :options="stateMetalloworkinTable.usersOptions"
              @click="unmountClickExecuterFilter"
            />
          </div>

          <div class="metalloworking__table-wrapper">
            <MetalloworkingTable
              class="metalloworking__table"
              :selected-columns
              :items="stateMetalloworkinTable.items"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>

          <ShiftTransition>
            <SelectTablePrint
              v-if="isOpenSelectTablePrint"
              class="metalloworking__select-print"
              :items="stateMetalloworkinTable.optionsSelectColumn"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-print="unmountPrint"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>

          <div class="metalloworking__buttons">
            <YTooltip
              class="metalloworking__tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking__button"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YButton class="metalloworking__button" size="small" disabled>
              Экспорт в EXCEL
            </YButton>

            <YButton
              :disabled="!isCanToArchive"
              class="metalloworking__button"
              size="small"
              @click="handleArchive"
            >
              Архив
            </YButton>
          </div>
        </div>
      </div>

      <ModalUsersList
        v-if="stateNew.isShowExecuter"
        get-one
        :users-list="responsibleUserId"
        :open-modal="stateNew.isShowExecuter"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList`"
        @close="stateNew.isShowExecuter = false"
        @unmount="unmountSelectExecuters"
      />

      <ModalWorkingsOperations
        :key="stateNew.keyModal"
        v-if="stateNew.isShowDetalByOperation"
        is_type="metall"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkingsOperations`"
      />

      <ModalConfirm
        :open="stateNew.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="unmountArchive(stateNew.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>

        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>

      <Loader
        v-if="stateNew.loader"
        data-testid="MetalloworkingSclad-PrintControls-Loader"
      />
    </template>
  </BasePage>
  <div data-testid="Metalloworking">
    <h3 data-testid="Metalloworking-Title">Металлообработка</h3>

    <div
      class="block open_operations"
      data-testid="Metalloworking-BlockOperation"
    >
      <div data-testid="Metalloworking-Buttons-Detals">
        <button
          class="btn"
          @click="openOperation"
          data-testid="Metalloworking-OpenOperationButton"
        >
          Детали по операциям
        </button>
      </div>

      <SelectObject
        @unmount="unmountSelectObject"
        ref="selectObjectRef"
        :is-show-detal="false"
        data-testid="Metalloworking-SelectObject"
      />
      <div class="filter-resp" data-testid="Metalloworking-FilterResp">
        <strong>Фильтрация по сборщикам:</strong>
        <img
          src="@/assets/img/link.jpg"
          @click="selectUser('filter_responsible')"
          class="link_img"
          atl="Показать"
          data-testid="Metalloworking-FilterResp-LinkImg"
        />
        <strong>Фильтрация по ПЗ:</strong>
        <img
          src="@/assets/img/link.jpg"
          @click="openProductionTaslModal"
          class="link_img"
          atl="Показать"
          data-testid="Metalloworking-FilterResp-LinkImg"
        />
        <SmalProductionTable
          v-if="state.selectProductionTasks?.length"
          :items="state.selectProductionTasks"
        />
      </div>
    </div>
    <div>
      <div
        style="margin-top: 20px; display: flex; gap: 10px"
        data-testid="Metalloworking-Shipments-Off"
      >
        <button
          style="width: 162px; font-size: 11px"
          @click="state.isShowShipments = !state.isShowShipments"
          data-testid="Metalloworking-Shipments-ShipmentsHide"
        >
          {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
        </button>
        <button
          style="width: 162px; font-size: 11px"
          @click="cleanSelectedShipments"
          data-testid="Metalloworking-Shipments-ShipmentsButtonClean"
        >
          Сбросить все фильтры
        </button>
      </div>
      <div
        class="table_block_relative"
        data-testid="Metalloworking-TableBlockRelative"
      >
        <div class="filters" data-testid="Metalloworking-Filters">
          <ShipmentList
            v-if="state.isShowShipments"
            ref="shipmentListRef"
            :models-include="[IzdType.detal]"
            @unmount_set="toSetOrders"
            @unmount_set_work="toSetOrdersMetal"
            @update_data="clearAllMetallworking"
            data-testid="Metalloworking-ShipmentList"
          />
        </div>
        <div
          class="table_block scroll-table"
          @scroll="callPagination"
          data-testid="Metalloworking-ScrollTable"
        >
          <table id="tablebody" data-testid="Metalloworking-TableBody">
            <tbody class="fixed_table" data-testid="Metalloworking-FixedTable">
              <tr data-testid="Metalloworking-TableHeaderRow">
                <th
                  id="th1"
                  data-testid="Metalloworking-TableHeader-Number"
                  width="5%"
                >
                  №
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th1')"
                    @change="thToggleShow('th1')"
                  />
                </th>
                <th
                  id="th2"
                  data-testid="Metalloworking-TableHeader-Image"
                  width="10%"
                >
                  Изображение
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th2')"
                    @change="thToggleShow('th2')"
                  />
                </th>
                <th
                  id="th3"
                  data-testid="Metalloworking-TableHeader-Designation"
                  width="15%"
                >
                  Обозначение
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th3')"
                    @change="thToggleShow('th3')"
                  />
                </th>
                <th
                  id="th4"
                  data-testid="Metalloworking-TableHeader-Name"
                  width="10%"
                >
                  Наименование
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th4')"
                    @change="thToggleShow('th4')"
                  />
                </th>

                <th
                  id="th5"
                  data-testid="Metalloworking-TableHeader-Ordered"
                  width="15%"
                >
                  Заказано
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th5')"
                    @change="thToggleShow('th5')"
                  />
                </th>
                <th
                  id="th16"
                  data-testid="Metalloworking-TableHeader-UrgencyDate"
                  width="15%"
                >
                  Дата по срочности
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th16')"
                    @change="thToggleShow('th16')"
                  />
                </th>
                <th
                  id="th6"
                  data-testid="Metalloworking-TableHeader-PlanDate"
                  width="15%"
                >
                  Дата план. отгрузки
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th6')"
                    @change="thToggleShow('th6')"
                  />
                </th>

                <th
                  id="th7"
                  data-testid="Metalloworking-TableHeader-Orders"
                  width="15%"
                >
                  Заказы
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th7')"
                    @change="thToggleShow('th7')"
                  />
                </th>
                <th
                  id="th8"
                  class="th_showZagParam"
                  @click="state.showZagParam = !state.showZagParam"
                  data-testid="Metalloworking-TableHeader-ZagParam"
                  width="15%"
                >
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th8')"
                    @change="thToggleShow('th8')"
                  />
                  <p v-if="state.showZagParam">Параметры Заготовки</p>
                  <p v-else class="showZagParam tooltip">
                    <span class="tooltiptext"
                      >Показать параметры Заготовки</span
                    >
                  </p>
                </th>
                <th
                  id="th9"
                  data-testid="Metalloworking-TableHeader-Material"
                  width="15%"
                >
                  Материал
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th9')"
                    @change="thToggleShow('th9')"
                  />
                </th>
                <th
                  id="th10"
                  data-testid="Metalloworking-TableHeader-Operations"
                  width="15%"
                >
                  Операции
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th10')"
                    @change="thToggleShow('th10')"
                  />
                </th>
                <th
                  id="th11"
                  data-testid="Metalloworking-TableHeader-Readiness"
                  width="15%"
                >
                  Готовность
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th11')"
                    @change="thToggleShow('th11')"
                  />
                </th>
                <th
                  id="th12"
                  data-testid="Metalloworking-TableHeader-Documents"
                  width="15%"
                >
                  Документы
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th12')"
                    @change="thToggleShow('th12')"
                  />
                </th>
                <th
                  id="th13"
                  data-testid="Metalloworking-TableHeader-ManufacturingTime"
                  width="15%"
                >
                  Время на изготовление, ч
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th13')"
                    @change="thToggleShow('th13')"
                  />
                </th>
                <th
                  id="th14"
                  data-testid="Metalloworking-TableHeader-Waste"
                  width="15%"
                >
                  Отходы (стружка), кг
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th14')"
                    @change="thToggleShow('th14')"
                  />
                </th>
                <th
                  id="th15"
                  data-testid="Metalloworking-TableHeader-Note"
                  width="15%"
                >
                  Примечание
                  <input
                    type="checkbox"
                    id="checbox_th"
                    v-if="state.starting_print"
                    :checked="showOrHiddenTh('th15')"
                    @change="thToggleShow('th15')"
                  />
                </th>
              </tr>
              <tr id="search_th" data-testid="Metalloworking-SearchRow">
                <th colspan="4" data-testid="Metalloworking-SearchInput">
                  <Search
                    :placeholder="'Поиск по артиклу, наименованию и заготовки'"
                    @unmount="keySearch"
                  />
                </th>
                <th
                  colspan="13"
                  data-testid="Metalloworking-SearchEmptyColumns"
                ></th>
              </tr>
            </tbody>
            <tbody data-testid="Metalloworking-TableBodyData">
              <tr
                v-for="(metalowork, inx) of state.getMetaloworkings"
                :key="metalowork"
                @click="
                  e =>
                    setObject(
                      metalowork,
                      (e.target as HTMLElement).parentElement
                    )
                "
                :class="
                  metalowork?.detal?.ban ? 'delete_operation td-row' : 'td-row'
                "
                :data-testid="`Metalloworking-TableRow${metalowork.id}`"
              >
                <th id="th1" data-testid="Metalloworking-TableData-Number">
                  {{ inx + 1 }}
                </th>
                <td
                  class="center"
                  id="th2"
                  data-testid="Metalloworking-TableData-Image"
                >
                  <AvaTable :document-path="metalowork?.detal?.ava_path" />
                </td>
                <td
                  id="th3"
                  npo-copy
                  npo-copy-content
                  data-testid="Metalloworking-TableData-Designation"
                >
                  {{ metalowork?.detal?.designation || 'Нет детали' }}
                </td>
                <!-- Обозначение Детали -->
                <td
                  id="th4"
                  @dblclick="showInformIzdel(metalowork?.detal.id)"
                  npo-copy
                  data-testid="Metalloworking-TableData-Name"
                >
                  {{ metalowork?.detal?.name || 'Нет детали' }}
                  <DiscontinuedIcon v-if="metalowork?.detal?.discontinued" />
                </td>
                <!-- Наименование Детали -->
                <td
                  id="th5"
                  class="center"
                  data-testid="Metalloworking-TableData-Ordered"
                >
                  {{
                    moreMinusNum(
                      metalowork.kolvo_shipments - metalowork.kolvo_create
                    )
                  }}
                </td>
                <!-- Заказано -->
                <td
                  id="th16"
                  class="center"
                  data-testid="Metalloworking-TableData-UrgencyDate"
                >
                  {{ returnUrgencyDate(metalowork) }}
                </td>
                <!-- Дата по срочности -->
                <td
                  id="th6"
                  class="center"
                  data-testid="Metalloworking-TableData-PlanDate"
                >
                  {{ returnFirstDate(metalowork) }}
                </td>
                <!-- Дата план отгрузки -->

                <td
                  id="th7"
                  class="center"
                  data-testid="Metalloworking-TableData-Order"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openShipments(metalowork?.detal)"
                    class="link_img"
                    atl="Показать"
                    data-testid="Metalloworking-TableData-OrderImage"
                  />
                </td>
                <!-- Заказы -->
                <td
                  id="th8"
                  class="params_td"
                  v-if="state.showZagParam"
                  data-testid="Metalloworking-TableData-TableZagTd"
                >
                  <TableZag
                    :characteristics="
                      metalowork.detal?.workpiece_characterization
                    "
                    data-testid="Metalloworking-TableData-TableZag"
                  />
                </td>
                <td
                  data-testid="Metalloworking-TableData-TableZagEmpty"
                  id="th8"
                  v-else
                ></td>
                <td
                  id="th9"
                  data-testid="Metalloworking-TableData-MetalloworDetal"
                >
                  {{
                    metalowork.detal && metalowork.detal.mat_za_obj
                      ? metalowork.detal.mat_za_obj.name
                      : 'Нет заготовки'
                  }}
                </td>
                <td class="center" id="th10">
                  <p>{{ showOperationLength(metalowork) }}</p>
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openOperationPath(metalowork)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Операции -->
                <td
                  id="th11"
                  v-if="metalowork.precentCreated >= 100"
                  :class="'success_operation tooltip center'"
                  data-testid="Metalloworking-TableData-Operation"
                >
                  <span>{{ metalowork.precentCreated }}% </span>
                </td>
                <td
                  id="th11"
                  v-else
                  :class="'work_operation tooltip center'"
                  data-testid="Metalloworking-TableData-PercentCreated"
                >
                  <span>{{ metalowork.precentCreated }}% </span>
                </td>
                <!-- Готовность -->
                <td
                  class="center"
                  id="th12"
                  data-testid="Metalloworking-TableData-Complete"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    v-if="metalowork.detal"
                    @click="openDocuments(metalowork.detal)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Документы -->
                <td
                  id="th13"
                  class="hover center"
                  data-testid="Metalloworking-TableData-Documents"
                >
                  {{ metalowork?.timeComplite }}
                </td>
                <!-- Время на изготовление -->
                <td
                  id="th14"
                  class="center"
                  data-testid="Metalloworking-TableData-TimeToProduction"
                >
                  {{
                    Number(
                      metalowork.detal?.workpiece_characterization?.trash
                    )?.toFixed(3) || 'Нет детали'
                  }}
                </td>
                <td
                  id="th15"
                  class="center"
                  data-testid="Metalloworking-TableData-Description"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    @click="openDescription(metalowork.description)"
                    class="link_img"
                    atl="Показать"
                  />
                </td>
                <!-- Примечание -->
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div
        class="table_block_btn-control"
        data-testid="Metalloworking-ButtonControl"
      >
        <div
          v-if="state.hasAcess"
          class="btn-sub-group"
          data-testid="Metalloworking-Button-ButtonSubGroup"
        >
          <button
            v-if="!state.isArchive"
            class="btn-small btn-del"
            @click="removeObject"
            data-testid="Metalloworking-Button-MoveToArchive"
          >
            Переместить в архив
          </button>
          <button
            class="btn-small btn-add"
            v-if="state.isArchive"
            @click="combackArchive"
            data-testid="Metalloworking-Button-ReturnToArchive"
          >
            Вернуть из Архива
          </button>
          <button
            class="btn-small btn-del"
            v-if="state.isArchive"
            @click="removeObject"
            data-testid="Metalloworking-Button-Remove"
          >
            Удалить безвозвратно
          </button>
        </div>

        <button
          class="btn-small"
          @click="exportToExcel"
          data-testid="Metalloworking-Button-Export"
        >
          Экспорт в EXCEL
        </button>

        <button
          class="btn-small"
          v-if="!state.starting_print"
          @click="state.starting_print = true"
          data-testid="Metalloworking-Button-PrintTables"
        >
          Выбрать столбцы для печати
        </button>
        <button
          class="btn-small"
          v-else
          @click="printPage"
          data-testid="Metalloworking-Button-PrintPage"
        >
          Печать
        </button>
      </div>
    </div>

    <ModalDescription
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      @unmount-close="state.showDescriptionModal = false"
    />
    <ModalAttachFileComponent
      v-model="state.itemFiles"
      v-if="state.showModalFiles"
      :data-testid="`Metalloworking-ModalOpenFile`"
      @close="state.showModalFiles = false"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmount_operation_path_metal"
      :metaloworkingId="state.metaloworking_props.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
      :data-testid="`Metalloworking-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
    />
    <ModalWorkingsOperations
      :key="state.key_operation_m"
      v-if="state.key_operation_m"
      :is_type="'metall'"
      :data-testid="`Metalloworking-ModalOperationPathMetaloworking${state.key_operation_m}`"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`Metalloworking-ModalOperationPathMetaloworking${state.idForSchipment}`"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      @unmount="state.parametrs_detal = null"
      :data-testid="`Metalloworking-ModalOperationPathMetaloworking${state.parametrs_detal}`"
    />
    <ModalUsersList
      v-if="state.showModalUser"
      :get-one="true"
      @close="state.showModalUser = false"
      :open-modal="state.showModalUser"
      :users-list="[state.responsibleUserId]"
      @unmount="unmount_user"
      :data-testid="`Metalloworking-ModalOperationPathMetaloworking${state.keyModalUser}`"
    />

    <ModalProductionTask
      :key="state.productionTaskModalKey"
      :production-operation-type="StockOrderType.ass"
      v-if="state.productionTaskModalKey"
      @select="selectProductionTask"
    />
    <Loader v-if="state.loader" data-testid="Metalloworking-Loader" />
  </div>
</template>
<script setup lang="ts">
import * as XLSX from 'xlsx';
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  dateToFormat,
  IzdType,
  ModelDetal,
  ModelProductionTask,
  ModelUser,
  moreMinusNum,
  OrderTypeEnum,
  statusWorkings,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import SelectObject from '@/UI/SelectObject';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import TableZag from '@/components/Metalloworking/TableZag';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref
} from 'vue';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations';
import { usePrintTable } from '@/extensions/use-print-table';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useDetalStore } from '@/stores/detal';
import { handleScroll } from '@/utils/pagination';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import AvaTable from '@/UI/AvaTable';
import ModalAttachFileComponent from '@/components/FileBase/ModalAttachFileComponent.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useMetalloworkinTable from '@/components/Metalloworking/extensions/use-metalloworking-table';
import { TCroppedUser } from '@/stores/interfaces/users';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';
import SelectTablePrint from '@/UI/Table/SelectTablePrint.vue';
import MetalloworkingTable from '@/components/Metalloworking/MetalloworkingTable.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';

const detalStore = useDetalStore();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  unmountChangePrantData,
  unmountArchive,
  handlePrint: unmountPrint,
  callPagination: unmountScroll,
  selectColumns,
  clearPagination,
  fetchOrderPagination
} = useMetalloworkinTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    },
    archive: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const hasAcess = computed(() =>
  authStore.hasRoleAccess('metalloworking', 'changeEverything')
);

const responsibleUserId = computed(() =>
  stateMetalloworkinTable.usersId.map(id => Number(id))
);

const selectedColumns = computed(() =>
  selectColumns.value.map(column => column.value)
);

const isCanToArchive = computed(
  () => hasAcess.value && stateNew.selectedMetalloworkingIds.length > 0
);

const stateNew = reactive<{
  isShowExecuter: boolean;
  isShowDetalByOperation: boolean;
  isShowConfirm: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
  loader: boolean;
  keyModal: number;
}>({
  isShowExecuter: false,
  isShowDetalByOperation: false,
  isShowConfirm: false,
  selectExecuter: null,
  selectedMetalloworkingIds: [],
  loader: false,
  keyModal: 0
});
const unmountCloseModal = (): void => {
  stateNew.isShowExecuter = false;
  stateNew.isShowDetalByOperation = false;
  stateNew.isShowConfirm = false;
};

const unmountSelectMetalloworking = (ids: number[]): void => {
  stateNew.selectedMetalloworkingIds = ids;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateMetalloworkinTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateMetalloworkinTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateMetalloworkinTable.stockIds = ids;
      break;
  }
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateMetalloworkinTable.typeEntity = type;
};
const unmountClickExecuterFilter = (): void => {
  stateNew.isShowExecuter = true;
};

const unmountSelectExecuters = (value: TCroppedUser): void => {
  stateMetalloworkinTable.usersOptions = [
    {
      hint: value.initial,
      key: String(value.id),
      value: value.login
    }
  ];

  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(
    user => user.key
  );
};

const handleClickDetalByOperation = (): void => {
  stateNew.isShowDetalByOperation = true;
  stateNew.keyModal++;
};

const handleArchive = (): void => {
  stateNew.isShowConfirm = true;
};

/////////////////

const state = reactive({
  currentPage: 0,
  detalIds: [],
  productionTaskModalKey: null,
  selectProductionTasks: [],
  childrenByProductionTaskIds: [],
  isScrolling: false,
  isArchive: false,
  searchString: '',
  description: '',
  itemFiles: [],
  key_operation_m: null,
  shipmentKey: null,
  selectShipmentId: null,
  keyOperationPathModal: null,
  metaloworking_props: null,

  loader: false,
  showZagParam: false,

  statusWorkings: statusWorkings,

  span: null,
  selectMetalloworking: null,

  idForSchipment: null,
  typeForShipment: null,
  type_open_user: null,
  detalModalKey: random(1, 999),
  parametrs_detal: false,
  keyModalUser: 0,
  starting_print: false,
  showModalUser: false,
  showModalFiles: false,
  showDescriptionModal: false,
  parentData: {
    parentType: null,
    parentId: null
  },
  responsibleUserId: null,
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('metalloworking', 'changeEverything')
  ),
  isShowShipments: false
});
const selectObjectRef = ref(null);
const shipmentListRef = ref(null);

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th7',
  'th10',
  'th12',
  'th15'
]);

const unmount_user = async user => {
  if (user?.id) {
    state.loader = true;
    state.responsibleUserId = user.id;
    clearPaginationData();
    await updateData();
    state.loader = false;
  }
  state.keyModalUser = null;
};

const unmount_operation_path_metal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const unmountSelectObject = async data => {
  if (!data?.entity?.id) {
    state.loader = true;
    await clearAllMetallworking();
    state.loader = false;
    return null;
  }
  const { select_type, entity } = data;

  state.loader = true;
  shipmentListRef.value?.clearFilter();
  clearPaginationData();
  metalWorkingStore.clearAllMetallworkingData();

  state.parentData.parentType = select_type;
  state.parentData.parentId = entity.id;
  await updateData();
  state.loader = false;
};

const selectUser = type_open => {
  state.type_open_user = type_open;
  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const selectProductionTask = async (
  productionTask: ModelProductionTask
): Promise<void> => {
  state.responsibleUserId = null;
  metalWorkingStore.clearAllMetallworkingData();
  if (state.detalIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  if (state.parentData.parentType) {
    selectObjectRef.value.clear();
  }
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.detalIds = [];
  state.selectShipmentId = null;
  state.selectProductionTasks = [productionTask];
  state.childrenByProductionTaskIds = [productionTask?.id];
  state.productionTaskModalKey = null;
  clearPaginationData();
  await updateData();
};

const keySearch = async str => {
  state.loader = true;
  state.responsibleUserId = null;
  metalWorkingStore.clearAllMetallworkingData();
  if (state.detalIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  if (state.parentData.parentType) {
    selectObjectRef.value.clear();
  }
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.detalIds = [];
  state.selectShipmentId = null;
  clearPaginationData();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const openProductionTaslModal = (): void => {
  state.productionTaskModalKey = random(1, 999);
};

const returnFirstDate = metall => {
  return compareShipmentWorkingDate(metall);
};

const returnUrgencyDate = metall =>
  dateToFormat(metall?.shipment?.date_by_urgency);

const combackArchive = async () => {
  if (!state.selectMetalloworking)
    return showMessage('', 'Выберите объект для изменения', 'w');

  const res = await metalWorkingStore.fetchCombackMetallowork(
    state.selectMetalloworking.id
  );
  if (!res) {
    return showMessage(
      '',
      'Металлообработку не удалось вернуть из архива',
      's'
    );
  }

  return showMessage('', 'Металлообработка возвращена из архива', 's');
};

const setObject = (entity, e) => {
  state.span = eSelectSpan(state.span, e);
  state.selectMetalloworking = entity;
};

const removeObject = async () => {
  if (!state.selectMetalloworking)
    return showMessage('', 'Выберите объект для удаления', 'w');

  await metalWorkingStore.fetchMetalloworkingDelete(
    state.selectMetalloworking.id
  );
  return showMessage('', 'Статус Металлообработки изменен', 's');
};

const printPage = () => {
  state.showZagParam = true;

  nextTick(() => {
    print({
      printable: 'tablebody',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Металлообработка',
      ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
      font_size: '10pt'
    });
    state.starting_print = false;
  });
};

const toSetOrders = async shipment => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await clearAllMetallworking({
    detalIds: shipment.detal_ids,
    shipmentId: shipment.id
  });
  state.loader = false;
};

const toSetOrdersMetal = async work => {
  state.loader = true;
  await selectObjectRef.value.clearObject();

  await clearAllMetallworking({ detalIds: work.detal_ids });
  state.loader = false;
};

const openOperationPath = metalowork => {
  if (!metalowork.tech_process || !metalowork.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworking_props = metalowork;
  state.keyOperationPathModal = random(1, 999);
};

const openDocuments = async (detal: ModelDetal) => {
  // Получить документы
  state.showModalFiles = true;
  state.loader = true;
  const res = await detalStore.fetchIncludesDetal({
    id: detal.id,
    includes: ['documents']
  });
  if (!res || !res.documents) return showMessage('', 'Нет документов', 'w');
  state.loader = false;

  state.itemFiles = res.documents;
};

const openDescription = description => {
  state.description = description;
  state.showDescriptionModal = true;
};

const openOperation = async () => {
  state.loader = true;
  state.key_operation_m = random(1, 999);
  state.loader = false;
};

const openShipments = izd => {
  state.shipmentKey = random(1, 999);
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = izd.id;
};

const exportToExcel = () => {
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Металлообработка от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['!cols'] = wscols;
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][12] = { hidden: true };
  sheet['!cols'][15] = { hidden: true };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts as any);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const updateData = async () => {
  state.loader = true;
  await metalWorkingStore.fetchMetaloworkingPagination({
    page: state.currentPage,
    isBan: state.isArchive,
    parentData: state.parentData,
    detalIds: state.detalIds,
    shipmentId: state.selectShipmentId,
    searchString: state.searchString,
    childrenByProductionTaskIds: state.childrenByProductionTaskIds,
    responsibleUserId: state.responsibleUserId
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.searchString = '';
};

const clearAllMetallworking = async (data?: {
  shipmentId?: number;
  detalIds?: number[];
}) => {
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.selectProductionTasks = [];
  state.childrenByProductionTaskIds = [];
  state.selectShipmentId = data?.shipmentId ? data?.shipmentId : null;
  state.responsibleUserId = null;
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.getMetaloworkings.length) {
    state.loader = true;
    state.currentPage += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getMetaloworkingsCount,
    itemsLength: state.getMetaloworkings.length,
    state: state,
    scrollElement: '.scroll-table'
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllMetallworking();
};

onMounted(async () => {
  clearPagination();
  await fetchOrderPagination();
});

onBeforeUnmount(async () => {
  clearPagination();
});
</script>
<style scoped>
.table_block {
  display: flex;
  justify-content: start;
  align-items: start;
}

.table_block > div:first-child {
  display: flex;
  margin-top: 10px;
}

.table_block > table {
  width: 100%;
  margin-top: 0;
}

.filters {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

.scroll-table {
  user-select: none;
  height: 67vh !important;
  overflow-y: scroll;
}

.block {
  padding: 5px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.block .btn {
  margin: 0px;
}

td {
  width: 100px;
  word-break: break-all;
}

.params_td {
  padding: 0px;
}

.table_block_relative {
  display: flex;
  gap: 5px;
  padding-top: 5px;
}

.table_block_btn-control {
  margin: 15px 0px 0px 70%;
  display: flex;
}

/* /////////////////////////////////////////////// */

.metalloworking {
}

.metalloworking {
}
.metalloworking__main,
.metalloworking__content {
  display: flex;
  flex-direction: column;
}

.metalloworking__main {
  gap: 15px;
}

.metalloworking__content {
  gap: 10px;
}

.metalloworking__row {
}

.metalloworking__button {
}

.metalloworking__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 10px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto;
  /* grid-template-rows: 44px auto auto; */
  grid-template-areas:
    'order filter filter'
    'table table table'
    'footer footer footer';
}

.metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order footer footer';
}

.metalloworking__with-filters:has(.metalloworking__select-print) {
  grid-template-areas:
    'order filter select'
    'table table select'
    'footer footer select';
}

.metalloworking__with-filters:has(
    .metalloworking__select-print
  ).metalloworking__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter select'
    'order table select'
    'order footer select';
}

.metalloworking__select-print {
  grid-area: select;
  height: calc(100vh - 211px);
  width: 312px;
}

.metalloworking__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.metalloworking__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}

.metalloworking__objects {
  --width: 400px;
  width: var(--width);
}

.metalloworking__type {
}

.metalloworking__executor {
  --width: 200px;
  --filter-padding: 10.5px 10px;
}

.metalloworking__executor :deep(.filter__options) {
  display: none;
}

.metalloworking__table-wrapper {
  width: 100%;
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 320px);
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.metalloworking__with-filters:has(
    .metalloworking__select-print
  ).metalloworking__with-filters:has(.order-filter_open)
  .metalloworking__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px;
}

.metalloworking__table {
  max-height: calc(100vh - 350px);
}

.metalloworking__buttons {
  grid-area: footer;
  margin-top: 5px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
