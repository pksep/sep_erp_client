<template>
  <BasePage class="metalloworking-sclad">
    <template #title>Заказ склада на металлообработку</template>

    <template #default>
      <div class="metalloworking-sclad__content">
        <div class="metalloworking-sclad__row">
          <YButton
            class="metalloworking-sclad__button"
            type="outline"
            size="small"
            >Детали по операциями</YButton
          >
        </div>

        <div class="metalloworking-sclad__with-filters">
          <OrderFilter class="metalloworking-sclad__order" />

          <div class="metalloworking-sclad__filters">
            <div class="metalloworking-sclad__objects">2</div>

            <YFilterTag
              :options="[]"
              title="Тип:"
              class="metalloworking-sclad__type"
            />

            <!-- <YBaseFilter
              title="Исполнтиель:"
              default-option="Все"
              :options="[]"
              is-show-mini-options
              is-posible-to-clear
              class="metalloworking-sclad__executor"
              @click="unmountClickExecuterFilter"
            /> -->

            <div class="metalloworking-sclad__executor"></div>
          </div>

          <div class="metalloworking-sclad__table-wrapper">
            <MetalloworkingScladTable
              class="metalloworking-sclad__table"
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
              class="metalloworking-sclad__select-print"
              :items="stateMetalloworkinTable.optionsSelectColumn"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-print="unmountPrint"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>

          <div class="metalloworking-sclad__buttons">
            <YTooltip
              class="metalloworking-sclad__tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking-sclad__button"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                Столбцы для печати
              </YButton>
            </YTooltip>

            <YButton class="metalloworking-sclad__button" size="small">
              Экспорт в EXCEL
            </YButton>

            <YButton
              :disabled="!isCanToArchive"
              class="metalloworking-sclad__button"
              size="small"
            >
              Архив
            </YButton>
          </div>
        </div>
      </div>

      <ModalUsersList
        v-if="stateNew.isShowExecuter"
        :get-one="true"
        :users-list="[state.responsibleUserId]"
        :open-modal="stateNew.isShowExecuter"
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList${state.keyModalUser}`"
        @close="stateNew.isShowExecuter = false"
        @unmount="unmountUser"
      />
    </template>

    <!-- <template v-if="isOpenSelectTablePrint" #right-sidebar>
      
    </template> -->
  </BasePage>
  <div data-testid="MetalloworkingSclad-MetallProcessingSclad">
    <h3 data-testid="MetalloworkingSclad-MetallProcessingSclad-Title">
      Металлообработка склад
    </h3>

    <h4 data-testid="MetalloworkingSclad-SortedByParent">
      Сортировка по родителю:
    </h4>
    <SelectObject
      @unmount="unmountSelectObject"
      :is-show-detal="false"
      ref="selectObjectRef"
      data-testid="MetalloworkingSclad-SelectObject"
    />
    <div
      class="filter-resp"
      data-testid="MetalloworkingSclad-FiltersSection-FilterResp"
    >
      <strong data-testid="MetalloworkingSclad-FiltersSection-FilterLabel"
        >Фильтрация по сборщикам:</strong
      >
      <img
        src="@/assets/img/link.jpg"
        @click="selectUser"
        class="link_img"
        atl="Показать"
        data-testid="MetalloworkingSclad-FiltersSection-SelectUserImage"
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
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="MetalloworkingSclad-FiltersSection-Wrapper"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="MetalloworkingSclad-FiltersSection-PlanHidden"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="MetalloworkingSclad-FiltersSection-ClearFilters"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div
      class="table_block"
      data-testid="MetalloworkingSclad-FiltersSection-Container"
    >
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :models-include="[IzdType.detal]"
        @unmount_set="toSetOrders"
        @unmount_set_work="toSetOrdersMetal"
        @update_data="clearAllMetallworking"
        data-testid="MetalloworkingSclad-FiltersSection-ShipmentList"
      />

      <div
        class="scroll-table"
        @scroll="callPagination"
        data-testid="MetalloworkingSclad-ScrollTable"
      >
        <table id="tablebody" data-testid="MetalloworkingSclad-DetailsTable">
          <thead
            class="fixed_table_85"
            data-testid="MetalloworkingSclad-DetailsTableHeader-TableBody"
          >
            <tr data-testid="MetalloworkingSclad-DetailsTableHeader-HeaderRow">
              <th
                id="th1"
                data-testid="MetalloworkingSclad-DetailsTableHeader-NumberColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-ImageColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-DesignationColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-NameColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-OrderedColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-UrgencyDateColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-PlannedShipmentDateColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-ShipmentsColumn"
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-WarehouseRequirementsColumn"
              >
                Потребность по заказам склада
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th
                id="th9"
                data-testid="MetalloworkingSclad-DetailsTableHeader-DeficitWithMinBalanceColumn"
              >
                Дефицит с уч. мин. остатка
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-QuantityOnWarehouseColumn"
              >
                Кол-во на складе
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-OperationsColumn"
              >
                Операции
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-CompletionPercentageColumn"
              >
                Готовность в %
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
                data-testid="MetalloworkingSclad-DetailsTableHeader-EditColumn"
              >
                Редактировать
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th
                style="cursor: pointer"
                id="th14"
                data-testid="MetalloworkingSclad-DetailsTableHeader-SelectColumn"
              >
                <unicon
                  name="check"
                  fill="royalblue"
                  v-if="!state.seleciton_tr.length"
                  @click="selectAllObject('add')"
                />
                <unicon
                  name="times"
                  fill="red"
                  v-else
                  @click="selectAllObject('clear')"
                />
              </th>
            </tr>
            <tr
              id="search_th"
              data-testid="MetalloworkingSclad-DetailsTableHeader-SearchRow"
            >
              <th
                colspan="4"
                data-testid="MetalloworkingSclad-DetailsTableHeader-SearchLabelCell"
              >
                <Search
                  :placeholder="'Поиск по артиклу, наименованию и заготовки'"
                  @unmount="keySearch"
                  data-testid="MetalloworkingSclad-DetailsTableHeader-SearchInput"
                />
              </th>
              <th
                colspan="13"
                data-testid="MetalloworkingSclad-DetailsTableHeader-SearchEmptyCell"
              ></th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(metalowork, inx) of state.getMetaloworkings"
              :key="metalowork"
              @click="
                e =>
                  setObject(metalowork, (e.target as HTMLElement).parentElement)
              "
              :class="
                metalowork?.detal.ban === true
                  ? 'delete_operation td-row'
                  : 'td-row'
              "
              :data-testid="`MetalloworkingSclad-MetaloworkingTable-TableRow-${metalowork?.id}`"
            >
              <td
                id="th1"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-NumberCell-${metalowork?.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td
                id="th2"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-ImageCell-${metalowork?.id}`"
              >
                <AvaTable :document-path="metalowork?.detal?.ava_path" />
              </td>
              <td
                id="th3"
                npo-copy
                npo-copy-content
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-DesignationCell-${metalowork?.id}`"
              >
                {{ metalowork?.detal?.designation || 'Нет детали' }}
              </td>
              <!-- Обозначение Детали -->
              <td
                id="th4"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-NameCell-${metalowork?.id}`"
                @dblclick="showInformIzdel(metalowork?.detal.id)"
                npo-copy
                npo-copy-content
              >
                {{ metalowork?.detal?.name || 'Нет детали' }}
                <DiscontinuedIcon v-if="metalowork?.detal?.discontinued" />
              </td>
              <!-- Наименование Детали -->
              <td
                id="th5"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-OrderedCell-${metalowork?.id}`"
              >
                {{
                  moreMinNull(
                    metalowork.kolvo_shipments - metalowork.kolvo_create
                  )
                }}
              </td>
              <!-- Заказано -->
              <td
                id="th16"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-UrgencyDateCell-${metalowork?.id}`"
              >
                {{ returnUrgencyDate(metalowork) }}
              </td>
              <!-- Дата по срочности -->
              <td
                id="th6"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-PlannedShipmentDateCell-${metalowork?.id}`"
              >
                {{ compareShipmentWorkingDate(metalowork) }}
              </td>
              <!-- Дата план отгрузки -->
              <td
                id="th7"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-ShipmentsCell-${metalowork?.id}`"
              >
                <img
                  src="@/assets/img/link.jpg"
                  @click="returnShipmentsDateModal(metalowork?.detal)"
                  class="link_img"
                  :data-testid="`MetalloworkingSclad-MetaloworkingTable-ShipmentsCell-Image${metalowork?.id}`"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td
                id="th8"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-ScladRequirementsCell-${metalowork?.id}`"
              >
                {{ metalowork?.detal?.deficit_by_sclad }}
              </td>
              <!-- Потребность по заказам покупателя -->
              <td
                id="th9"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-DeficitCell-${metalowork?.id}`"
              >
                {{ returnDificits(metalowork?.detal) }}
              </td>
              <!-- Дефицит с уч. мин. остатка -->
              <td
                id="th10"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-WarehouseQuantityCell-${metalowork?.id}`"
              >
                {{ metalowork?.detal?.quantity }}
              </td>
              <!-- Кол-во на складе -->
              <td
                id="th11"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-OperationsCell-${metalowork?.id}`"
              >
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
                id="th12"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-CompletionPercentageCell-${metalowork?.id}`"
                v-if="metalowork.precentCreated >= 100"
                :class="'success_operation center'"
              >
                <span>{{ metalowork.precentCreated }}%</span>
              </td>
              <td
                id="th12"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-CompletionPercentageCell-${metalowork?.id}`"
                v-else
                :class="'work_operation center'"
              >
                <span>{{ metalowork.precentCreated }}%</span>
              </td>
              <!-- Готовность -->
              <td
                id="th13"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-EditCell-${metalowork?.id}`"
              >
                <!-- Здесь открывается модальное окно со всеми металлообработками -->
                <img
                  src="@/assets/img/link.jpg"
                  @click="OpenWorkersForIzd(metalowork)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td
                id="th14"
                class="center"
                :data-testid="`MetalloworkingSclad-MetaloworkingTable-SelectCell-${metalowork?.id}`"
              >
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="e => selectItem(e.currentTarget, metalowork)"
                  ></p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div
      class="container__out-btn-control"
      data-testid="MetalloworkingSclad-PrintControls-Container"
    >
      <div
        class="btn-control out-btn-control wh_70p"
        data-testid="MetalloworkingSclad-PrintControls-ButtonContainer"
      >
        <button
          class="btn-small"
          v-if="!state.starting_print"
          @click="state.starting_print = true"
          data-testid="MetalloworkingSclad-PrintControls-SelectColumnsButton"
        >
          Выбрать столбцы для печати
        </button>
        <button
          class="btn-small"
          v-else
          @click="printPage"
          data-testid="MetalloworkingSclad-PrintControls-PrintButton"
        >
          Печать
        </button>
        <button
          class="btn-small"
          @click="exportToExcel"
          data-testid="MetalloworkingSclad-PrintControls-ExportExcelButton"
        >
          Экспорт в EXCEL
        </button>
        <button
          v-if="state.hasAcess"
          class="btn-small btn-del"
          @click="toArchive"
          data-testid="MetalloworkingSclad-PrintControls-ArchiveButton"
        >
          Переместить в архив
        </button>
      </div>
    </div>

    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalShipmentsToIzed${state.idForSchipment}`"
    />

    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalDetal${state.parametrs_detal}`"
    />

    <!-- <ModalWorkersForIzd
      v-if="state.WorkersForIzdKey && state.WorkersForIzdIzd && state.hasAcess"
      :metall="state.WorkersForIzdArr"
      :key="state.WorkersForIzdKey"
      :izd="state.WorkersForIzdIzd"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkersForIzd${state.WorkersForIzdKey}`"
    /> -->

    <ModalPromptMini
      v-if="state.promtKeys"
      :text="'Перенести ' + state.seleciton_tr.length + ' в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalPromptMini${state.promtKeys}`"
    />

    <ModalOperationPathMetaloworking
      @unmount="unmount_operation_path_metal"
      :metaloworkingId="state.metaloworking_props.id"
      v-if="state.showOperationPathModal"
      :key="state.keyOperationPathModal"
      :acess="state.hasAcess"
      :data-testid="`MetalloworkingSclad-PrintControls-ModalOperationPathMetaloworking${state.keyOperationPathModal}`"
    />

    <ModalProductionTask
      :production-operation-type="StockOrderType.ass"
      :key="state.productionTaskModalKey"
      v-if="state.productionTaskModalKey"
      @select="selectProductionTask"
    />

    <Loader
      v-if="state.loader"
      data-testid="MetalloworkingSclad-PrintControls-Loader"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 *
 */

import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  dateToFormat,
  ModelProductionTask,
  ModelUser,
  moreMinusNum,
  returnDificit,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import SelectObject from '@/UI/SelectObject';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useAuthStore } from '@/stores/auth';
import { reactive, onMounted, computed, ref } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { usePrintTable } from '@/extensions/use-print-table';
import { IzdType } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan,
  statusWorkings
} from '@sep-erp-server/zod-shared';
import AvaTable from '@/UI/AvaTable';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import SelectTablePrint from '@/UI/Table/SelectTablePrint.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import MetalloworkingScladTable from '@/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue';
import useMetalloworkinScladTable from '@/components/Sclad/MetalloworkingSclad/extensions/use-metalloworking-sclad-table';
import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';

const {
  handleOpenSelectTablePrint,
  isOpenSelectTablePrint,
  state: stateMetalloworkinTable,
  unmountCloseSelectTablePrint,
  unmountSelectColumn,
  unmountSearch,
  unmountUpdateByDetalId,
  handlePrint: unmountPrint,
  callPagination: unmountScroll,
  selectColumns,
  fetchOrderPagination
} = useMetalloworkinScladTable({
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
    }
  }
});

const hasAcess = computed(() =>
  authStore.hasRoleAccess(
    'sclad',
    'changeEverything',
    'stockOrderMetalworking',
    true
  )
);

const selectedColumns = computed(() =>
  selectColumns.value.map(column => column.value)
);

const isCanToArchive = computed(
  () => hasAcess.value && stateNew.selectedMetalloworkingIds.length > 0
);

const stateNew = reactive<{
  isShowExecuter: boolean;
  selectExecuter: ModelUser | null;
  selectedMetalloworkingIds: number[];
}>({
  isShowExecuter: false,
  selectExecuter: null,
  selectedMetalloworkingIds: []
});

const unmountUser = async (user: ModelUser | null): Promise<void> => {
  stateNew.selectExecuter = user;

  if (user?.id) {
    state.loader = true;
    // clearPaginationData();
    // await updateData();
    state.loader = false;
  }
  state.showUserModal = true;
};

const unmountSelectMetalloworking = (ids: number[]): void => {
  stateNew.selectedMetalloworkingIds = ids;
};

// const unmountClickExecuterFilter = (): void => {
//   stateNew.isShowExecuter = true;
// };

// ////////////////////////////////////

const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const state = reactive({
  itemFiles: [],
  productionTaskModalKey: null,
  keyWhenModalGenerateFileOpen: random(1, 999),
  childrenByProductionTaskIds: [],
  selectProductionTasks: [],
  shipmentKey: null,

  metaloworking_props: null,

  loader: false,
  showZagParam: false,

  statusWorkings: statusWorkings,

  span: null,
  selectMetalloworking: null,
  idForSchipment: null,
  typeForShipment: null,

  detalModalKey: random(1, 999),
  parametrs_detal: false,

  WorkersForIzdKey: 0,
  WorkersForIzdArr: [],
  WorkersForIzdIzd: null,

  seleciton_tr: [],
  promtKeys: 0,

  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  currentPage: 0,
  showUserModal: false,
  isScrolling: false,
  isArchive: false,
  detalIds: [],
  shipmentId: null,
  searchString: '',
  starting_print: false,
  parentData: {
    parentType: null,
    parentId: null
  },
  keyModalUser: 0,
  responsibleUserId: null,
  hide_ths_print: ['th7', 'th11', 'th13', 'th14'],
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'stockOrderMetalworking',
      true
    )
  ),
  isShowShipments: false
});
const { showOrHiddenTh, thToggleShow } = usePrintTable(state.hide_ths_print);
const unmount_operation_path_metal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const selectObjectRef = ref(null);
const shipmentListRef = ref(null);

const selectUser = () => {
  state.keyModalUser = random(1, 999);
};

const returnUrgencyDate = metall =>
  dateToFormat(metall?.shipment?.date_by_urgency);

const unmountSelectObject = async data => {
  if (!data?.entity?.id || data?.select_type === IzdType.detal) {
    await clearAllMetallworking();

    return null;
  }
  const { select_type, entity } = data;

  state.loader = true;
  shipmentListRef.value?.clearFilter();
  clearPaginationData();
  metalWorkingStore.clearAllMetallworkingData();
  state.childrenByProductionTaskIds = [];
  state.selectProductionTasks = [];
  state.parentData.parentType = select_type;
  state.parentData.parentId = entity.id;
  await updateData();
  state.loader = false;
};

const unmount_promt = async isOk => {
  state.promtKeys = 0;

  if (isOk) {
    state.loader = true;

    for (const item of state.seleciton_tr) {
      await metalWorkingStore.fetchMetalloworkingDelete(item.id);
      if (item?.childrens?.length) {
        for (const child of item.childrens) {
          await metalWorkingStore.fetchMetalloworkingDelete(child.id);
        }
      }
    }
  }

  state.seleciton_tr = [];
  setAllItemTr();
  state.loader = false;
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
  state.shipmentId = null;
  state.childrenByProductionTaskIds = [productionTask?.id];
  state.selectProductionTasks = [productionTask];
  state.productionTaskModalKey = null;
  clearPaginationData();
  await updateData();
};

const openProductionTaslModal = (): void => {
  state.productionTaskModalKey = random(1, 999);
};

const selectAllObject = actions => {
  const items_td = document.querySelectorAll('#tablebody .checkbox_block');

  if (actions === 'add') state.seleciton_tr = state.getMetaloworkings;
  else state.seleciton_tr = [];

  items_td.forEach(el => {
    if (actions === 'add') el.classList.add('checkbox_block_select');
    else el.classList.remove('checkbox_block_select');
  });
};

const setAllItemTr = () => {
  const items = document.getElementsByClassName('checkbox_block_select');
  for (const item of items) {
    item?.classList?.remove('checkbox_block_select');
  }
};

const returnDificits = detal => {
  if (!detal) return 0;
  const kol = detal?.quantity;
  return returnDificit(detal, kol);
};

const moreMinNull = num => {
  return moreMinusNum(num);
};

const keySearch = async str => {
  state.responsibleUserId = null;
  state.loader = true;

  if (state.detalIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  if (state.parentData.parentType) {
    selectObjectRef.value.clear();
  }

  metalWorkingStore.clearAllMetallworkingData();
  state.detalIds = [];
  state.shipmentId = null;
  clearPaginationData();
  state.searchString = str;
  state.parentData = {
    parentType: null,
    parentId: null
  };

  await updateData();
  state.loader = false;
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const setObject = (entity, e) => {
  state.span = eSelectSpan(state.span, e);
  state.selectMetalloworking = entity;
};

const printPage = () => {
  state.showZagParam = true;

  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Металлообработка',
    ignoreElements: [...state.hide_ths_print, 'search_th', 'checbox_th'],
    font_size: '10pt'
  });

  state.starting_print = false;
};

const exportToExcel = async () => {
  const blob = await metalWorkingStore.fetchExportExcelMetalloworking();
  if (!blob) return showMessage('', 'Не удалось сформировать таблицу', 'e');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);

  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  link.download = `Металлообработка_${dt}.xlsx`;
  link.click();

  URL.revokeObjectURL(link.href);
  link.remove();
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

const returnShipmentsDateModal = izd => {
  state.shipmentKey = random(1, 999);
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = izd.id;
};

const OpenWorkersForIzd = metal => {
  state.WorkersForIzdArr = metal;
  state.WorkersForIzdKey = random(1, 999);
  state.WorkersForIzdIzd = metal?.detal;
};

const selectItem = (el, entity) => {
  el.classList.toggle('checkbox_block_select');

  state.seleciton_tr = state.seleciton_tr.filter(el => el.id !== entity);

  let find = false;
  for (const item of state.seleciton_tr) {
    if (item.id === entity.id) find = true;
  }

  if (find)
    state.seleciton_tr = state.seleciton_tr.filter(el => el.id !== entity);
  else if (!find || !state.seleciton_tr.length) state.seleciton_tr.push(entity);
};

const toArchive = () => {
  state.promtKeys = random(1, 999);
};

const showOperationLength = entity => {
  return entity?.tech_process?.operations?.length || 0;
};

const openOperationPath = metalowork => {
  if (!metalowork.tech_process || !metalowork.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');
  state.metaloworking_props = metalowork;
  state.keyOperationPathModal = random(1, 999);
  state.showOperationPathModal = true;
};
const updateData = async () => {
  state.loader = true;
  await metalWorkingStore.fetchMetaloworkingPagination({
    page: state.currentPage,
    isBan: state.isArchive,
    shipmentId: state.shipmentId,
    parentData: state.parentData,
    childrenByProductionTaskIds: state.childrenByProductionTaskIds,
    detalIds: state.detalIds,
    searchString: state.searchString,
    responsibleUserId: state.responsibleUserId
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.searchString = '';
};

const clearAllMetallworking = async (data?) => {
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.responsibleUserId = null;
  state.shipmentId = data?.shipmentId ? data.shipmentId : null;
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  state.childrenByProductionTaskIds = [];
  state.selectProductionTasks = [];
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
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  clearPaginationData();
  // await updateData();
  await fetchOrderPagination();
  state.loader = false;
});
</script>
<style scoped>
.table_block {
  display: flex;
  gap: 5px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.block {
  padding: 5px;
  display: flex;
  align-items: center;
}
.block .btn {
  margin: 0px;
}

td {
  width: 100px;
  word-break: break-word;
}

.sort_span {
  margin-left: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
}
.sort_span > label {
  color: black;
  margin: 0px;
}
.params_td {
  padding: 0px;
}
.scroll-table {
  user-select: none;
  width: 100%;
  height: 67vh !important;
  overflow-y: scroll;
}

.fixed_table_85 {
  top: 0;
}

/* /////////////////////// */

.metalloworking-sclad {
}

.metalloworking-sclad {
}
.metalloworking-sclad__main,
.metalloworking-sclad__content {
  display: flex;
  flex-direction: column;
}

.metalloworking-sclad__main {
  gap: 15px;
}

.metalloworking-sclad__content {
  gap: 10px;
}

.metalloworking-sclad__row {
}

.metalloworking-sclad__button {
}

.metalloworking-sclad__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 10px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto;
  grid-template-rows: 44px auto auto;
  grid-template-areas:
    'order filter filter'
    'table table table'
    'footer footer footer';
}

.metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter filter'
    'order table table'
    'order footer footer';
}

.metalloworking-sclad__with-filters:has(.metalloworking-sclad__select-print) {
  grid-template-areas:
    'order filter select'
    'table table select'
    'footer footer select';
}

.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas:
    'order filter select'
    'order table select'
    'order footer select';
}

.metalloworking-sclad__select-print {
  grid-area: select;
  height: calc(100vh - 211px);
  width: 312px;
}

.metalloworking-sclad__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.metalloworking-sclad__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  width: var(--order-filter-width, 380px);
}

.metalloworking-sclad__objects {
}

.metalloworking-sclad__type {
}

.metalloworking-sclad__executor {
}

.metalloworking-sclad__table-wrapper {
  width: 100%;
  grid-area: table;
  height: calc(100vh - 320px);
  padding: 10px;
  background-color: var(--white);
  border-radius: 10px;
  scrollbar-width: none;
}

.metalloworking-sclad__table-wrapper::-webkit-scrollbar {
  display: none;
}

.metalloworking-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open)
  .metalloworking-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px;
}

.metalloworking-sclad__table {
  max-height: calc(100vh - 350px);
}

.metalloworking-sclad__buttons {
  grid-area: footer;
  margin-top: 5px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
