<template>
  <div data-testid="Assembly-Container">
    <h3 data-testid="Assembly-Title">Сборка</h3>

    <div class="block" data-testid="Assembly-Block">
      <button
        class="btn"
        @click="openOperation"
        data-testid="Assembly-Button-AssemblyByOperations"
      >
        Сборка по операциям
      </button>
      <strong style="margin-left: 20px" data-testid="Assembly-Label-SortByType"
        >Сортировка по типу:</strong
      >
      <select
        class="btn-small select-small"
        v-model="state.sort_type"
        data-testid="Assembly-Select-SortByType"
      >
        <option :value="AssembleFilterTypeIzd.all">Все</option>
        <option :value="AssembleFilterTypeIzd.cbed">Сборки</option>
        <option :value="AssembleFilterTypeIzd.product">Изделия</option>
      </select>
      <strong
        style="margin-left: 20px"
        data-testid="Assembly-Label-ReadinessForAssembly"
        >Готовность к сборке:</strong
      >
      <select
        class="btn-small select-small"
        v-model="state.sort_readiness"
        data-testid="Assembly-Select-ReadinessForAssembly"
      >
        <option value="any">Любой</option>
        <option value="yes">Да</option>
        <option value="no">Нет</option>
      </select>
      <div class="filter-resp" data-testid="Assembly-Filter-Response">
        <strong
          style="margin-left: 20px"
          data-testid="Assembly-Label-FilterByAssemblers"
          >Фильтрация по сборщикам:</strong
        >
        <img
          src="@/assets/img/link.jpg"
          @click="selectUser()"
          class="link_img"
          alt="Show"
          data-testid="Assembly-Image-FilterByAssemblers"
        />
      </div>
    </div>
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="Assembly-TableBlock-Div"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="Assembly-TableBlock-ButtonHide"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="Assembly-TableBlock-ButtonClear"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block" data-testid="Assembly-TableBlock">
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.product, IzdType.cbed]"
        @unmount_set="toSetOrders"
        @update_data="clearAllAssemble"
        @unmount_set_work="toSetOrdersAss"
        data-testid="Assembly-ShipmentList"
      />
      <div
        class="scroll-table"
        @scroll="callPagination"
        data-testid="Assembly-ScrollTable"
      >
        <table id="tablebody" data-testid="Assembly-Table">
          <thead data-testid="Assembly-Table-Head">
            <tr class="fixed_table" data-testid="AssemblyTableHeadFixedTable">
              <th id="th1" data-testid="Assembly-TableHeadFixedTableTh1">
                №
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th1')"
                  @change="thToggleShow('th1')"
                  data-testid="Assembly-TableHeadFixedTableTh1Checkbox"
                />
              </th>
              <th id="th2" data-testid="Assembly-TableHeadFixedTableTh2">
                Изображение
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th2')"
                  @change="thToggleShow('th2')"
                  data-testid="Assembly-TableHeadFixedTableTh2Checkbox"
                />
              </th>
              <th id="th3" data-testid="Assembly-TableHeadFixedTableTh3">
                Тип
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                  data-testid="Assembly-TableHeadFixedTableTh3Checkbox"
                />
              </th>
              <th id="th4" data-testid="Assembly-TableHeadFixedTableTh4">
                Обозначение
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                  data-testid="Assembly-TableHeadFixedTableTh4Checkbox"
                />
              </th>
              <th id="th5" data-testid="Assembly-TableHeadFixedTableTh5">
                Наименование
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                  data-testid="Assembly-TableHeadFixedTableTh5Checkbox"
                />
              </th>
              <th id="th6" data-testid="Assembly-TableHeadFixedTableTh6">
                Заказано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                  data-testid="Assembly-TableHeadFixedTableTh6Checkbox"
                />
              </th>
              <th id="th16" data-testid="Assembly-TableHeadFixedTableTh16">
                Дата по срочности
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                  data-testid="Assembly-TableHeadFixedTableTh16Checkbox"
                />
              </th>
              <th id="th7" data-testid="Assembly-TableHeadFixedTableTh7">
                Дата план. отгрузки
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                  data-testid="Assembly-TableHeadFixedTableTh7Checkbox"
                />
              </th>
              <th id="th8" data-testid="Assembly-TableHeadFixedTableTh8">
                Заказы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                  data-testid="Assembly-TableHeadFixedTableTh8Checkbox"
                />
              </th>
              <th id="th9" data-testid="Assembly-TableHeadFixedTableTh9">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                  data-testid="Assembly-TableHeadFixedTableTh9Checkbox"
                />
              </th>
              <th id="th10" data-testid="Assembly-TableHeadFixedTableTh10">
                Готовность
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                  data-testid="Assembly-TableHeadFixedTableTh10Checkbox"
                />
              </th>
              <th id="th11" data-testid="Assembly-TableHeadFixedTableTh11">
                Готовность к сборке
                <span
                  style="font-size: 10px; font-weight: normal"
                  data-testid="Assembly-TableHeadFixedTableTh11Span"
                >
                  Кол-во на складе | Кол-во на сборке
                </span>
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                  data-testid="Assembly-TableHeadFixedTableTh11Checkbox"
                />
              </th>
              <th id="th12" data-testid="Assembly-TableHeadFixedTableTh12">
                Документы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                  data-testid="Assembly-TableHeadFixedTableTh12Checkbox"
                />
              </th>
              <th id="th13" data-testid="Assembly-TableHeadFixedTableTh13">
                Время на сборку, ч
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                  data-testid="Assembly-TableHeadFixedTableTh13Checkbox"
                />
              </th>
              <th id="th14" data-testid="Assembly-TableHeadFixedTableTh14">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                  data-testid="Assembly-TableHeadFixedTableTh14Checkbox"
                />
              </th>
            </tr>
            <tr id="search_th" data-testid="AssemblyTableHeadSearchTh">
              <th colspan="5" data-testid="Assembly-TableHeadSearchThTh">
                <Search
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                  data-testid="Assembly-TableHeadSearchThThSearch"
                />
              </th>
              <th
                colspan="13"
                data-testid="Assembly-TableHeadSearchThThColspan"
              ></th>
            </tr>
          </thead>
          <tbody data-testid="Assembly-Table-Body">
            <tr
              v-for="(assemble, inx) of state.getAssembles"
              :key="assemble"
              @click="
                e =>
                  setObject(assemble, (e.target as HTMLElement).parentElement)
              "
              @dblclick="openIzd(assemble)"
              class="td-row"
              data-testid="AssemblyTableBodyTr"
            >
              <td class="center" id="th1" data-testid="Assembly-TableBodyTrTd1">
                {{ inx + 1 }}
              </td>
              <td class="center" id="th2" data-testid="Assembly-TableBodyTrTd2">
                <AvaTable
                  :document-path="assemble?.cbed?.ava_path"
                  data-testid="Assembly-TableBodyTrTd2AvaTable"
                />
              </td>
              <td class="center" id="th3" data-testid="Assembly-TableBodyTrTd3">
                <strong data-testid="Assembly-TableBodyTrTd3Strong">{{
                  assemble.type_izd == IzdType.product ? 'Изд.' : 'СБ'
                }}</strong>
              </td>
              <td
                npo-copy
                npo-copy-content
                id="th4"
                data-testid="Assembly-TableBodyTrTd4"
              >
                <span data-testid="Assembly-TableBodyTrTd4Span">{{
                  assemble?.cbed?.designation || 'Нет Обозначения'
                }}</span>
              </td>
              <td
                npo-copy
                npo-copy-content
                id="th5"
                data-testid="Assembly-TableBodyTrTd5"
              >
                <span data-testid="Assembly-TableBodyTrTd5Span">{{
                  assemble?.cbed?.name || 'Нет наименования'
                }}</span>
              </td>
              <td
                class="center tooltip"
                id="th6"
                data-testid="Assembly-TableBodyTrTd6"
              >
                <span data-testid="Assembly-TableBodyTrTd6Span">{{
                  moreMinNull(assemble.kolvo_shipments - assemble.kolvo_create)
                }}</span>
              </td>
              <td
                id="th16"
                class="center"
                data-testid="Assembly-TableBodyTrTd16"
              >
                <span data-testid="Assembly-TableBodyTrTd16Span">{{
                  returnUrgencyDate(assemble)
                }}</span>
              </td>
              <td class="center" id="th7" data-testid="Assembly-TableBodyTrTd7">
                <span data-testid="Assembly-TableBodyTrTd7Span">{{
                  returnFirstDate(assemble)
                }}</span>
              </td>
              <td class="center" id="th8" data-testid="Assembly-TableBodyTrTd8">
                <img
                  src="@/assets/img/link.jpg"
                  @click="
                    returnShipmentsDateModal(assemble?.cbed, assemble.type_izd)
                  "
                  class="link_img"
                  atl="Показать"
                  data-testid="Assembly-TableBodyTrTd8Image"
                />
              </td>
              <td class="center" id="th9" data-testid="Assembly-TableBodyTrTd9">
                <p data-testid="Assembly-TableBodyTrTd9Paragraph">
                  {{ showOperationLength(assemble) }}
                </p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(assemble)"
                  class="link_img"
                  atl="Показать"
                  data-testid="Assembly-TableBodyTrTd9Image"
                />
              </td>
              <td
                id="th10"
                v-if="assemble.precentCreated >= 100"
                :class="'success_operation tooltip center'"
                data-testid="Assembly-TableBodyTrTd10"
              >
                <span data-testid="Assembly-TableBodyTrTd10Span"
                  >{{ assemble.precentCreated }}%</span
                >
              </td>
              <td v-else id="th13" :class="'work_operation tooltip center'">
                <span>{{ assemble.precentCreated }}%</span>
              </td>
              <!-- Готовность -->
              <td class="center" id="th11">
                {{ assemble?.collected > 0 ? 'Да' : 'Нет' }} <br />
                <span style="font-size: 12px; font-weight: normal"
                  >{{ assemble.collected }} |
                  {{ transmittedMinusAccepted(assemble) }}</span
                >
              </td>
              <!-- Готовность к сборке -->
              <td class="center" id="th12">
                <img
                  src="@/assets/img/link.jpg"
                  v-if="assemble.cbed"
                  @click="openDocuments(assemble.cbed.id, assemble.type_izd)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td class="hover center" id="th13">
                {{ assemble?.timeComplite || 0 }}
              </td>
              <!-- Время на изготовление -->
              <td class="center" id="th14">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(assemble.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="btn-control">
      <div v-if="state.hasAcess">
        <button
          class="btn-small btn-del"
          v-if="!state.isArchive"
          @click="removeObject"
        >
          Переместить в архив
        </button>

        <button
          class="btn-small btn-add"
          v-if="state.isArchive"
          @click="combackArchive"
        >
          Вернуть из Архива
        </button>
        <button
          class="btn-small btn-del"
          v-if="state.isArchive"
          @click="removeObject"
        >
          Удалить безвозвратно
        </button>
      </div>
      <button class="btn-small" @click="exportToExcel">Экспорт в EXCEL</button>
      <button
        class="btn-small"
        v-if="!state.starting_print"
        @click="state.starting_print = true"
      >
        Выбрать столбцы для печати
      </button>
      <button class="btn-small" v-else @click="printPage">Печать</button>
    </div>
    <ModalDescription
      v-if="state.descriptionKey"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalOperationPath
      @unmount="unmount_operation_path"
      :assembleId="state.assemble_props.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
    />
    <ModalWorkingsOperations
      :key="state.key_operation_m"
      v-if="state.key_operation_m"
      :is_type="'ass'"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
    />

    <ModalCbed
      :id="state.open_cbed"
      :key="state.cbedModalKey"
      v-if="state.open_cbed"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmountUser"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import * as XLSX from 'xlsx';
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import {
  dateToFormat,
  moreMinusNum,
  statusWorkings
} from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch
} from 'vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import { usePrintTable } from '@/extensions/use-print-table';
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import ModalUsersList from '@/components/Users/ModalListUser';
import { AssembleFilterTypeIzd } from './interface/assembly';
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { IzdType } from '@sep-erp-server/zod-shared';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  eSelectSpan
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import AvaTable from '@/UI/AvaTable';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const authStore = useAuthStore();
const assembleStore = useAssembleStore();

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const state = reactive({
  descriptionKey: null,
  description: '',
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  keyOperationPathModal: null,
  key_operation_m: 0,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,

  assemble_props: null,

  loader: false,

  statusWorkings: statusWorkings,

  span: null,
  selectAssembly: null,

  open_cbed: null,
  cbedModalKey: null,

  parametrs_product: null,
  productModalKey: null,

  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  cbedIds: [],
  productIds: [],
  selectShipmentId: null,
  searchString: '',

  sort_type: AssembleFilterTypeIzd.all,
  sortTypeValue: AssembleFilterTypeIzd.all,
  sort_readiness: 'any',
  sortReadinessValue: 'any',
  starting_print: false,
  keyModalUser: 0,
  responsibleUserId: null,

  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('assembly', 'changeEverything')
  ),
  isShowShipments: false
});
const shipmentListRef = ref(null);

watch(
  () => state.sort_type,
  async (newVal, oldVal) => {
    if (newVal !== oldVal) {
      state.loader = true;
      assembleStore.clearAssemble();
      clearPaginationData();
      state.sortTypeValue = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => state.sort_readiness,
  async (newVal, oldVal) => {
    if (newVal !== oldVal) {
      state.loader = true;
      clearPaginationData();
      assembleStore.clearAssemble();
      state.sortReadinessValue = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

const unmountUser = async (user: any): Promise<void> => {
  if (!user?.id) return;
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  state.responsibleUserId = user.id;
  await updateData();
  state.loader = false;
};

const selectUser = () => (state.keyModalUser = random(1, 999));

const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const combackArchive = async () => {
  if (!state.selectAssembly)
    return showMessage('', 'Выберите объект для изменения', 'w');
  const res = await assembleStore.fetchCombackAssemble(state.selectAssembly.id);
  if (res) return showMessage('', 'Сборка возвращена из архива', 's');
  else return showMessage('', 'Сборку не удалось вернуть из архива', 's');
};

const keySearch = async str => {
  state.loader = true;
  state.responsibleUserId = null;
  assembleStore.clearAssemble();
  if (state.cbedIds.length || state.productIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  state.cbedIds = [];
  state.productIds = [];
  state.selectShipmentId = null;
  clearPaginationData();
  state.searchString = str || '';
  await updateData();
  state.loader = false;
};

const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const setObject = (obj, e) => {
  state.span = eSelectSpan(state.span, e);
  state.selectAssembly = obj;
};

const removeObject = async () => {
  if (!state.selectAssembly)
    return showMessage('', 'Выберите объект для удаления', 'w');
  await assembleStore.fetchAssemblyDelete(state.selectAssembly.id);

  return showMessage('', 'Статус Сборки изменен', 's');
};

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
    font_size: '10pt'
  });

  state.starting_print = false;
};

const moreMinNull = num => {
  return moreMinusNum(num);
};

const openIzd = ass => {
  const id = ass.cbed.id;
  if (!id) return false;
  if (ass.type_izd === AssemblyTypeIzdEnum.cbed) {
    state.open_cbed = id;
    state.cbedModalKey = random(1, 999);
  } else {
    state.parametrs_product = id;
    state.productModalKey = random(1, 999);
  }
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const openDocuments = async (id, type_izd) => {
  state.loader = true;
  const obj =
    type_izd === AssemblyTypeIzdEnum.cbed
      ? await cbedStore.fetchIncludesCbed({
          includes: ['documents'],
          id
        })
      : await productStore.fetchIncludesProduct({
          includes: ['documents'],
          id
        });
  state.loader = false;

  if (!obj?.documents?.length) return showMessage('', 'Документов нет', 'w');

  state.keyWhenModalGenerateFileOpen = random(1, 999);
  state.itemFiles = obj.documents;
};

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assemble_props = assemble;
  state.keyOperationPathModal = random(1, 999);
};

const openOperation = () => {
  state.key_operation_m = random(1, 999);
};

const returnFirstDate = ass => {
  return compareShipmentWorkingDate(ass);
};

const returnShipmentsDateModal = (izd, type) => {
  state.typeForShipment =
    type === AssembleFilterTypeIzd.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const exportToExcel = async () => {
  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Сборка от ${dt}`;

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

const transmittedMinusAccepted = ({ submitted, kolvo_create }) => {
  return moreMinusNum(submitted - kolvo_create);
};

const returnUrgencyDate = (assembly): string =>
  dateToFormat(assembly?.shipment?.date_by_urgency);

const toSetOrders = async shipments => {
  state.loader = true;

  await clearAllAssemble({
    shipmentId: shipments.id,
    cbed_ids: shipments.cbed_ids,
    product_ids: [shipments.product_id]
  });
  state.loader = false;
};

const toSetOrdersAss = async work => {
  state.loader = true;
  await clearAllAssemble({
    cbed_ids: work.cbed_ids,
    product_ids: work.product_ids
  });
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await assembleStore.fetchAssemblePagination({
    page: state.currentPage,
    isBan: state.isArchive,
    productIds: state.productIds,
    cbedIds: state.cbedIds,
    shipmentId: state.selectShipmentId,
    searchString: state.searchString,
    type_izd: state.sortTypeValue,
    sortReadines: state.sortReadinessValue,
    responsibleUserId: state.responsibleUserId
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.isArchive = false;
  state.searchString = '';
};

const clearAllAssemble = async (data?: any): Promise<void> => {
  state.loader = true;
  assembleStore.clearAssemble();
  state.responsibleUserId = null;
  state.sortTypeValue = AssembleFilterTypeIzd.all;
  state.sortReadinessValue = 'any';
  state.selectShipmentId = data?.shipmentId ? data.shipmentId : null;
  state.cbedIds = data?.cbed_ids?.length ? data.cbed_ids : [];
  state.productIds = data?.product_ids?.length ? data.product_ids : [];
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.getAssembles.length) {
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
    filesCount: state.getAssemblesCount,
    allFilesLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllAssemble();
};

onMounted(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  await updateData();
  state.loader = false;
});

onBeforeUnmount(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  state.loader = false;
});
</script>
<style scoped>
.table_block {
  gap: 5px;
}
.table_block > div:first-child {
  margin-top: 10px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

.table-scroll {
  max-height: 800px;
}
.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

td {
  width: 100px;
  word-break: break-all;
}

.panel2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-control {
  margin-top: 10px;
}

.table-scroll {
  max-height: 800px;
  overflow-y: auto;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 67vh !important;
  overflow-y: scroll;
}
</style>
