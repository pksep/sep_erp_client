<template>
  <div>
    <div class="block header_block">
      <p class="p_select_header">
        <label for="statusOperation">Сортировать по Статусу</label>
        <select
          id=""
          class="select-small"
          v-model="state.selectStatusOperation"
        >
          <option v-for="stat of state.statusOperation" :key="stat">
            {{ stat }}
          </option>
        </select>
      </p>
      <p class="select-responsible" v-if="props.setResponsibleUsers">
        <multiselect
          v-model="state.selectedUsers"
          :options="state.getUsersForMultiselect"
          mode="multiple"
          :close-on-select="false"
          placeholder="Выбрать исполнителей"
          :searchable="true"
        />
      </p>
    </div>

    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmountSelectObject" ref="selectObjectRef" />

    <div class="body_container">
      <div class="shipments_block">
        <ShipmentList
          ref="shipmentListRef"
          :modelsInclude="['detal']"
          @unmount_set="toSetOrders"
          @unmount_set_work="toSetOrdersWork"
          @update_data="clearAllAssembly"
        />
      </div>

      <div @scroll="callPagination" class="scroll-table">
        <table id="tablebody">
          <tbody :class="state.css.tbody_header">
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
                Артикул
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                />
              </th>
              <th id="th4">
                Наименование
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />
              </th>
              <th id="th5" class="tooltip">
                Кол-во, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />
                <p class="tooltiptext">
                  Нужно собрать | Собрано | Осталось | Передано | Осталось
                </p>
              </th>
              <th id="th6">
                Срок отгрузки
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                />
              </th>
              <th id="th7">
                Заказ
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                />
              </th>
              <th id="th8">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th id="th9">
                Статус
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />
              </th>
              <th id="th10">
                Сделано, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />
              </th>
              <th id="th11">
                Осталось, шт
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
                class="th_showZagParam"
                v-if="!state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                <p class="showZagParam tooltip">
                  <span class="tooltiptext">Показать Норма времени</span>
                </p>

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
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (подготовительное), шт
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
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (вспомогательное), шт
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
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (основное), шт

                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
                />
              </th>
              <th id="th16">
                Дата исполнения
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />
              </th>
              <th id="th17">
                Кол-во сделано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th17')"
                  @change="thToggleShow('th17')"
                />
              </th>
              <th id="th18">
                Исполнитель
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th18')"
                  @change="thToggleShow('th18')"
                />
              </th>
              <th id="th19">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th19')"
                  @change="thToggleShow('th19')"
                />
              </th>
              <th id="th20">
                Отметка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th20')"
                  @change="thToggleShow('th20')"
                />
              </th>
            </tr>
            <tr id="search_th">
              <th colspan="7">
                <Search
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </th>
              <th colspan="20"></th>
            </tr>
          </tbody>
          <tbody v-for="(ass, inx) of state.getAssembles" :key="ass">
            <tr
              :class="
                ass.cbed.ban || ass.ban === true ? 'delete_operation' : ''
              "
              @click="setObject(ass)"
            >
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th1"
                class="center"
              >
                {{ inx + 1 }}
              </td>
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th2"
                class="center"
              >
                <img
                  v-if="ass?.cbed?.ava_path"
                  width="100"
                  height="100"
                  :src="state.pathCDN + ass?.cbed?.ava_path"
                  alt=""
                />
                <img
                  v-else
                  width="100"
                  height="100"
                  src="@/assets/img/not_fount_img.jpg"
                  alt=""
                />
              </td>
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th3"
              >
                {{ ass.cbed ? ass.cbed.articl : 'Нет детали' }}
              </td>
              <td
                id="th4"
                class="td-row"
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                @click="openObject(ass.cbed, ass.type_izd)"
              >
                {{ ass.cbed ? ass.cbed.name : 'Нет детали' }}
              </td>
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.marks?.current.length + 2
                    : 1
                "
                id="th5"
                class="center"
              >
                {{ actualShipments(ass) }}
              </td>
              <!-- Кол-во, шт -->
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th6"
                class="center"
              >
                {{ returnDateShipments(ass) }}
              </td>
              <!-- Актуальная дата -->
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th7"
                class="center"
              >
                <img
                  src="@/assets/img/link.jpg"
                  v-if="ass.cbed"
                  @click="returnShipmentsDateModal(ass)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказ -->
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th8"
                class="center"
              >
                <p>{{ showOperationLength(ass) }}</p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(ass)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Операции -->
              <td
                :rowspan="
                  ass?.current?.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th9"
                v-if="ass.kolvo_shipments - returnKolvoCreates(ass) <= 0"
                class="success_operation center"
              >
                {{ returnStatus(ass) }}
              </td>
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th9"
                v-else-if="returnKolvoCreates(ass) > 0"
                class="process_operation center"
              >
                {{ returnStatus(ass) }}
              </td>
              <td
                :rowspan="
                  ass?.current.marks?.length
                    ? ass?.current.marks?.length + 2
                    : 1
                "
                id="th9"
                v-else
                class="work_operation center"
              >
                {{ returnStatus(ass) }}
              </td>
              <!-- Статус -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th10"
                class="center"
              >
                {{ returnKolvoCreates(ass) }}
              </td>
              <!-- Сделано шт. -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th11"
                class="center"
              >
                {{ returnFloor(ass.kolvo_shipments - returnKolvoCreates(ass)) }}
              </td>
              <!-- Осталось шт. -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th12"
                v-if="!state.showNormTime"
              ></td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th13"
                class="center"
                v-if="state.showNormTime"
              >
                {{ getTime(ass).pt }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th14"
                class="center"
                v-if="state.showNormTime"
              >
                {{ getTime(ass).ht }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th15"
                class="center"
                v-if="state.showNormTime"
              >
                {{ getTime(ass).mt }}
              </td>
              <td
                v-if="!ass?.marks?.length"
                :colspan="5"
                id="th16"
                class="center hover"
                @click="addMark(ass)"
              >
                <unicon name="pen" fill="black" width="20" />
              </td>
            </tr>
            <tr v-for="mark of ass?.marks" :key="mark.id">
              <td class="center" id="th17">{{ mark.date_build }}</td>
              <!-- Дата исполнения -->
              <td class="center" id="th18">{{ mark.kol }}</td>
              <!-- Дата исполнения -->
              <td class="center" id="th19">{{ getUserById(mark.user_id) }}</td>
              <!-- Дата исполнения -->
              <td class="center" id="th20">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(ass.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Дата исполнения -->
              <td id="th16" class="center hover" @click="addMark(ass)">
                <unicon name="pen" fill="black" width="20" />
              </td>
            </tr>
          </tbody>
        </table>

        <div class="btn-control">
          <button
            class="btn-small"
            v-if="props.setResponsibleUsers"
            @click="emits('unmountResponsibleUsers', state.selectedUsers)"
          >
            Выбрать исполнителей
          </button>
          <button class="btn-small" @click="shapeBid" v-if="state.hasAcess">
            Сформировать заявку
          </button>
          <button
            class="btn-small"
            v-if="!state.starting_print"
            @click="state.starting_print = true"
          >
            Выбрать столбцы для печати
          </button>
          <button class="btn-small" v-else @click="printPage">Печать</button>
          <button class="btn-small" @click="uploadToExcel">
            Экспорт в EXCEL
          </button>
        </div>
      </div>
    </div>

    <div v-if="state.getAssembles.length == 0" style="margin-top: 20px">
      Операций не найдено
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalDescription
      v-if="state.description"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalMark
      v-if="state.mark_data"
      :key="state.mark_key"
      :parametrs="state.mark_data"
      :type_izd="'cb'"
      @unmount="unmount_marks"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :izd="state.izdForSchipment"
    />
    <ModalProduct
      :id="state.parametrs_obj"
      :key="state.modal_product_key"
      v-if="state.modal_product_key"
    />
    <ModalCbed
      :id="state.parametrs_obj"
      :key="state.modal_cbed_key"
      v-if="state.modal_cbed_key"
    />
    <ModalOperationPath
      @unmount="unmount_operation_path"
      :assembleId="state.assemble_props.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import random from 'lodash';
import print from 'print-js';
import * as XLSX from 'xlsx';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { moreMinusNum } from '@/js/methods';
import { OperationTime, returnKolvoCreate } from '@/js/operation';
import SelectObject from '@/UI/SelectObject';
import ModalMark from '@/components/Sclad/ModalMark';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { showMessage } from '@/js/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { AssembleStatus } from '@/lib/assembly/assembly.enum';
import { usePrintTable } from '@/extensions/use-print-table';
import { onBeforeMount, reactive, computed, watch, nextTick, ref } from 'vue';
import { useRouter } from 'vue-router';
import { dateToFormat } from '@/js';
import { useAssembleStore } from '@/stores/assemble.ts';
import { useAuthStore } from '@/stores/auth.ts';
import { useMetalworkingStore } from '@/stores/metaloworking.ts';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/js/pagination';

const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();
const assembleStore = useAssembleStore();

const emits = defineEmits(['unmountResponsibleUsers']);

const props = defineProps({
  type_operation_id: { type: Number },
  name_operaiton: { type: String },
  /**
   * [{
   * typeIzd: 'cbed' | 'prod',
   * id: number
   * }]
   */
  filterByIds: {
    type: Array,
    default: () => []
  },
  setResponsibleUsers: {
    type: Boolean,
    default: false
  }
});

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const state = reactive({
  loader: true,

  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  descriptionKey: random(1, 999),
  description: '',

  mark_key: random(1, 999),
  mark_data: null,
  shipmentKey: null,

  showNormTime: false,

  izdForSchipment: null,
  beforesOperations: [],

  statusOperation: [
    AssembleStatus.all,
    AssembleStatus.calculating,
    AssembleStatus.ready
  ],
  selectStatusOperation: AssembleStatus.all,
  isScrolling: false,
  currentPage: 0,
  parentData: {
    parentType: null,
    parentId: null
  },
  cbedIds: [],
  searchString: '',

  assemblyWorkings: [],
  assembly_set: null,

  modal_cbed_key: null,
  modal_product_key: null,
  parametrs_obj: null,

  assemble_props: null,
  keyOperationPathModal: null,
  starting_print: false,

  css: {
    tbody_header: 'fixed_table_85'
  },
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getUsers: computed(() => usersStore.getUsers),
  getUsersForMultiselect: computed(() =>
    usersStore.getUsers.map(user => user.login)
  ),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  selectedUsers: []
});

const selectObjectRef = ref(null);
const shipmentListRef = ref(null);
watch(
  () => state.selectStatusOperation,
  async () => {
    metalWorkingStore.clearAllMetallworkingData();
    state.currentPage = 0;
    state.searchString = '';
    await initialAssembleTypeOperation();
  }
);
const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};
const unmountSelectObject = async data => {
  if (!data?.obj?.id || data?.select_type === 'detal') {
    await clearAllAssembly();
    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;
  shipmentListRef.value.clearFilter();
  clearPaginationData();
  assembleStore.clearAssemble();
  // metalWorkingStore.clearAllMetallworkingData();

  state.parentData.parentType = select_type;
  state.parentData.parentId = obj.id;
  await initialAssembleTypeOperation();
  state.loader = false;
};
// const unmount_select_object = async data => {
//   if (!data) {
//     state.loader = true;
//     assembleStore.breackFIlterAssembl();
//     state.loader = false;
//     return null;
//   }
//   const { select_type, obj } = data;

//   state.loader = true;

//   let children_cbeds = null;
//   // Получить всех детей по выбранному объекту
//   if (select_type == 'prod') {
//     const { cbeds } = await productStore.getAllChildrensListProduct({
//       product_id: obj.id
//     });
//     if (cbeds) children_cbeds = cbeds;
//   } else if (select_type == 'cbed') {
//     const { cbeds } = await cbedStore.getAllChildrensListCbed({
//       cbed_id: obj.id
//     });
//     if (cbeds) children_cbeds = cbeds;
//   }
//   state.loader = false;

//   if (children_cbeds) assembleStore.filterAssemblByShipments(children_cbeds);
//   else
//     return showMessage(
//       '',
//       'Не удалось получить детали для выбранного объекта',
//       'e'
//     );
// };

const unmount_marks = res => {
  if (res === 'closed') return false;
  if (res) {
    if (state.assembly_set && state.assembly_set.marks)
      state.assembly_set.marks.push(res);

    console.log(res);
    assembleStore.addMarksForAssembly(res);
    showMessage('', 'Отметка о выполнении успешно создана', 's');
  } else showMessage('', 'Произошла ошибка при обработки запроса', 'e');
};

const setObject = ass => {
  console.log(ass);
  state.assembly_set = ass;
};

const keySearch = str => {
  assembleStore.sortAssemply(str);
};

const returnDateShipments = ass => {
  const shipments = ass?.cbed?.shipments;

  if (!shipments?.length) return '-';
  return dateToFormat(shipments[0]?.date_shipments);
};

// const toSetOrders = shipments => {
//   assembleStore.filterAssemblByShipments(shipments.cbed_ids);
// };
const toSetOrders = async shipments => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await clearAllAssembly({ cbedIds: shipments.cbed_ids });
  state.loader = false;
};

const toSetOrdersWork = async work => {
  state.loader = true;
  await selectObjectRef.value.clearObject();
  await clearAllAssembly({ cbedIds: work.cbed_ids });
  state.loader = false;
};

// Формируем заявку в архиве
const shapeBid = async () => {
  const data = state.getAssembles.map(el => {
    return {
      name: el?.cbed?.name || null,
      id: el?.cbed?.id || null,
      kilvo: el.kolvo_shipments || 0
    };
  });

  showMessage('', 'Обработка началась, дождитесь результата...', '');

  const res = await metalWorkingStore.fetchMetalloworkShapeBid(data);
  if (!res || !res.pathZip)
    return showMessage('', 'Не удалось сформировать заявку', 'w');
  showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');
  window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');
};

const printPage = async () => {
  state.showNormTime = true;
  state.css.tbody_header = '';

  await nextTick();

  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Операция: ' + props.name_operaiton,
    ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
    font_size: '10pt',
    maxWidth: '10%',
    onLoadingEnd: () => {
      state.css.tbody_header = 'fixed_table_85';
      state.starting_print = false;
    }
  });
};

const uploadToExcel = () => {
  let dt = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Операция "${props.name_operaiton}" от ${dt}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!cols'] = wscols;
  sheet['!cols'][5] = { hidden: true };
  sheet['!cols'][10] = { hidden: true };
  sheet['!cols'][16] = { hidden: true };
  sheet['!cols'][17] = { hidden: true };
  sheet['!cols'][18] = { hidden: true };

  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };
  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };

  sheet['A2'] = { t: 's', v: formatName };

  const wopts = {
    bookType: 'xlsx',
    bookSST: false,
    type: 'base64'
  };
  const wbout = XLSX.write(workbook, wopts);
  const mediaType =
    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
    wbout;
  window.location.href = mediaType;
};

const openObject = (cbed, type) => {
  if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrs_obj = cbed.id;
  if (type === 'cbed') state.modal_cbed_key = random(1, 999);
  else state.modal_product_key = random(1, 999);
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const getTime = operation => {
  if (!operation) return showMessage('', 'Нет оп =>ераций', 'w');
  const ot = new OperationTime(operation);
  return ot;
};

const returnStatus = ass => {
  const count_shipments = ass.kolvo_shipments;
  const count_create = returnKolvoCreates(ass.current);

  if (count_shipments - count_create <= 0) return 'Готово';
  if (count_create) return 'Выполняется';
  else return 'В работе';
};

const returnKolvoCreates = (operation, brak = false) => {
  if (!operation) return showMessage('', 'Нет операций', 'w');
  return returnKolvoCreate(operation, brak);
};

const returnFloor = number => {
  return number < 0 ? 0 : number;
};

const returnShipmentsDateModal = ass => {
  if (!ass?.cbed?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);
  state.izdForSchipment = { izd: ass.cbed, type: ass.type_izd };
};

const addMark = ass => {
  state.mark_key = random(1, 999);
  state.mark_data = ass;
};

// return 1 из 13
const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assemble_props = assemble;
  state.keyOperationPathModal = random(1, 999);
};

const actualShipments = ({ kolvo_shipments, kolvo_create }) => {
  return moreMinusNum(kolvo_shipments - kolvo_create);
};

const getUserById = user_Id => {
  for (const user of state.getUsers) {
    if (user.id == user_Id) return user.login;
  }
  return '-';
};

const clearAllAssembly = async (data?: { cbedIds?: number[] }) => {
  // state.loader = true;
  assembleStore.clearAssemble();
  // await initialAssembleTypeOperation();
  // state.loader = false;
  state.loader = true;
  // metalWorkingStore.clearAllMetallworkingData();
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.cbedIds = data?.cbedIds?.length ? data.cbedIds : [];
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
};

const initialAssembleTypeOperation = async () => {
  state.loader = true;
  await assembleStore.fetchAllAssembleTypeOperationPagination({
    page: state.currentPage,
    parentData: state.parentData,
    cbedIds: state.cbedIds,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperation
  });
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  for (const item of state.getAssembles) {
    // const newItem = { id: item.id, beforeCreateCount: 0, beforeName: '' };
    // const beforeOperation = afterAndBeforeOperation(
    //   item.tech_process,
    //   item.operation_id,
    //   'before'
    // );
    // if (!beforeOperation || !beforeOperation.id) continue;
    // // Получаем все марки для текузей операции
    // const marks = await scladStore.fetchMarksByOperation(beforeOperation.id);

    // if (marks && marks.length) {
    //   for (const mark of marks) {
    //     newItem.beforeName = beforeOperation.full_name;
    //     newItem.beforeCreateCount += Number(mark.kol);
    //   }
    // }

    state.beforesOperations.push(item.beforesOperationsInfo);
  }
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};
const clearPaginationData = () => {
  state.selectStatusOperation = AssembleStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};
const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    state.getAssemblesCount,
    state.getAssembles.length,
    changeScroll,
    state.isScrolling,
    '.scroll-table',
    document
  );
};
onBeforeMount(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
});
// onMounted(async () => {
//   if (!props.type_operation_id) return router.back();
//   await initialAssembleTypeOperation();
// });
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}
th {
  word-break: break-all;
}
.params_td {
  padding: 0px;
}
.header_block > p {
  margin: 5px;
}
.header_block label {
  margin: 0px;
  cursor: pointer;
  user-select: none;
}
.last_column {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
.last_column > span:last-child {
  font-size: 12px;
  margin-top: 5px;
}
.last_column > span:first-child {
  font-size: 14px;
  font-weight: bold;
}
.p_select_header {
  display: flex;
  width: 400px;
  align-items: center;
}
.p_select_header > select {
  width: 100px;
}
.shipments_block {
  width: min-content;
  margin-right: 21px;
}
.body_container {
  display: flex;
}
.select-responsible {
  width: 200px;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
