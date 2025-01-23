<template>
  <div>
    <h3>Металлообработка склад</h3>

    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmountSelectObject" ref="selectObjectRef" />
    <div class="filter-resp">
      <strong style="margin-left: 20px">Фильтрация по сборщикам:</strong>
      <img
        src="@/assets/img/link.jpg"
        @click="selectUser()"
        class="link_img"
        atl="Показать"
      />
    </div>
    <div style="margin-top: 20px; display: flex; gap: 10px">
      <button
        style="width: 162px; font-size: 11px"
        @click="state.is_show_shipments = !state.is_show_shipments"
      >
        {{ state.is_show_shipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block">
      <div class="filters">
        <ShipmentList
          v-if="state.is_show_shipments"
          ref="shipmentListRef"
          :modelsInclude="[IzdType.detal]"
          @unmount_set="toSetOrders"
          @unmount_set_work="toSetOrdersMetal"
          @update_data="clearAllMetallworking"
        />
      </div>

      <div
        class="scroll-table"
        @scroll="callPagination"
        style="margin-left: 5px"
      >
        <table id="tablebody">
          <tbody class="fixed_table_85">
            <tr>
              <th id="th1">
                №
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th1')"
                  @change="thToggleShow('th1')"
                />
              </th>
              <th id="th2">
                Изображение
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th2')"
                  @change="thToggleShow('th2')"
                />
              </th>
              <th id="th3">
                Обозначение Детали
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                />
              </th>
              <th id="th4">
                Наименование Детали
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />
              </th>
              <th id="th5">
                Заказано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />
              </th>
              <th id="th16">
                Дата по срочности
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />
              </th>
              <th id="th6">
                Дата план. отгрузки
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                />
              </th>
              <th id="th7">
                Заказы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                />
              </th>
              <th id="th8">
                Потребность по заказам склада
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th id="th9">
                Дефицит с уч. мин. остатка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />
              </th>
              <th id="th10">
                Кол-во на складе
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />
              </th>
              <th id="th11">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                />
              </th>
              <th id="th12">
                Готовность в %
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />
              </th>
              <th id="th13">
                Редактировать
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th style="cursor: pointer" id="th14">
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
            <tr id="search_th">
              <th colspan="4">
                <Search
                  :placeholder="'Поиск по Артиклу, Наименованию и Заготовки'"
                  @unmount="keySearch"
                />
              </th>
              <th colspan="13"></th>
            </tr>
          </tbody>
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
            >
              <td id="th1">{{ inx + 1 }}</td>
              <td id="th2">
                <AvaTable :document-path="metalowork?.detal?.ava_path" />
              </td>
              <td npo-copy npo-copy-contentid="th3">
                {{ metalowork?.detal?.designation || 'Нет детали' }}
              </td>
              <!-- Обозначение Детали -->
              <td
                id="th4"
                @dblclick="showInformIzdel(metalowork?.detal.id)"
                npo-copy
                npo-copy-content
              >
                {{ metalowork?.detal?.name || 'Нет детали' }}
              </td>
              <!-- Наименование Детали -->
              <td id="th5" class="center tooltip">
                {{
                  moreMinNull(
                    metalowork.kolvo_shipments - metalowork.kolvo_create
                  )
                }}
              </td>
              <!-- Заказано -->
              <td id="th16" class="center">
                {{ returnUrgencyDate(metalowork) }}
              </td>
              <!-- Дата по срочности -->
              <td id="th6" class="center">
                {{ compareShipmentWorkingDate(metalowork) }}
              </td>
              <!-- Дата план отгрузки -->
              <td id="th7" class="center">
                <img
                  src="@/assets/img/link.jpg"
                  @click="returnShipmentsDateModal(metalowork?.detal)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td id="th8" class="center">
                {{ metalowork?.detal?.deficit_by_sclad }}
              </td>
              <!-- Потребность по заказам покупателя -->
              <td id="th9" class="center">
                {{ returnDificits(metalowork?.detal) }}
              </td>
              <!-- Дефицит с уч. мин. остатка -->
              <td id="th10" class="center">
                {{ metalowork?.detal?.quantity }}
              </td>
              <!-- Кол-во на складе -->
              <td id="th11" class="center">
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
                v-if="metalowork.precentCreated >= 100"
                :class="'success_operation tooltip center'"
              >
                <span>{{ metalowork.precentCreated }}%</span>
              </td>
              <td id="th12" v-else :class="'work_operation tooltip center'">
                <span>{{ metalowork.precentCreated }}%</span>
              </td>
              <!-- Готовность -->
              <td id="th13" class="center">
                <!-- Здесь открывается модальное окно со всеми металлообработками -->
                <img
                  src="@/assets/img/link.jpg"
                  @click="OpenWorkersForIzd(metalowork)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td id="th14" class="center">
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

          <tbody></tbody>
        </table>
      </div>
    </div>
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button
          class="btn-small"
          v-if="!state.starting_print"
          @click="state.starting_print = true"
        >
          Выбрать столбцы для печати
        </button>
        <button class="btn-small" v-else @click="printPage">Печать</button>
        <button class="btn-small" @click="exportToExcel">
          Экспорт в EXCEL
        </button>
        <button
          v-if="state.hasAcess"
          class="btn-small btn-del"
          @click="toArchive"
        >
          Переместить в архив
        </button>
      </div>
    </div>
    <ModalDescription
      v-if="state.description"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <ModalWorkersForIzd
      v-if="state.WorkersForIzdKey && state.WorkersForIzdIzd && state.hasAcess"
      :metall="state.WorkersForIzdArr"
      :key="state.WorkersForIzdKey"
      :izd="state.WorkersForIzdIzd"
    />

    <ModalPromptMini
      v-if="state.promtKeys"
      :text="'Перенести ' + state.seleciton_tr.length + ' в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmount_operation_path_metal"
      :metaloworkingId="state.metaloworking_props.id"
      v-if="state.showOperationPathModal"
      :key="state.keyOperationPathModal"
      :acess="state.hasAcess"
    />

    <Loader v-if="state.loader" />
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
  moreMinusNum,
  returnDificit
} from '@sep-erp-server/zod-shared';
import ModalWorkersForIzd from '@/components/Sclad/ModalWorkersForIzd';
import SelectObject from '@/UI/SelectObject';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useAuthStore } from '@/stores/auth';
import { reactive, onMounted, computed, ref } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import ModalUsersList from '@/components/Users/ModalListUser';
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

const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const state = reactive({
  descriptionKey: random(1, 999),
  description: '',
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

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
  isScrolling: false,
  isArchive: false,
  detalIds: [],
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
  is_show_shipments: false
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

const unmount_user = async user => {
  if (user?.id) {
    state.loader = true;
    state.responsibleUserId = user.id;
    clearPaginationData();
    await updateData();
    state.loader = false;
  }
};

const unmountSelectObject = async data => {
  if (!data?.obj?.id || data?.select_type === IzdType.detal) {
    await clearAllMetallworking();

    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;
  shipmentListRef.value?.clearFilter();
  clearPaginationData();
  metalWorkingStore.clearAllMetallworkingData();

  state.parentData.parentType = select_type;
  state.parentData.parentId = obj.id;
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
  clearPaginationData();
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const setObject = (obj, e) => {
  state.span = eSelectSpan(state.span, e);
  state.selectMetalloworking = obj;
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

const toSetOrders = async shipments => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await clearAllMetallworking({ detalIds: shipments.detal_ids });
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

const selectItem = (el, obj) => {
  el.classList.toggle('checkbox_block_select');

  state.seleciton_tr = state.seleciton_tr.filter(el => el.id !== obj);

  let find = false;
  for (const item of state.seleciton_tr) {
    if (item.id === obj.id) find = true;
  }

  if (find) state.seleciton_tr = state.seleciton_tr.filter(el => el.id !== obj);
  else if (!find || !state.seleciton_tr.length) state.seleciton_tr.push(obj);
};

const toArchive = () => {
  state.promtKeys = random(1, 999);
};

const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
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
    parentData: state.parentData,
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
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await updateData();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getMetaloworkingsCount,
    allFilesLength: state.getMetaloworkings.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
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
  await updateData();
  state.loader = false;
});
</script>
<style scoped>
.filters {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.table_block {
  display: flex;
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
  word-break: break-all;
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
  height: 90vh !important;
  overflow-y: scroll;
}

.fixed_table_85 {
  top: 0;
}
</style>
