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
      <p
        class="select-responsible"
        v-if="props.setResponsibleUsers && state.getUsers.length"
      >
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
          @unmount_set_work="toSetOrdersMetal"
          @update_data="clearAllMetallworking"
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
                Артикул Детали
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
                Кол-во, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />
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
                  @change="thToggleShow('th17')"
                />
              </th>
              <th id="th8">
                Принадлежность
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
                class="th_showZagParam"
                @click="state.showZagParam = !state.showZagParam"
              >
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />

                <p v-if="state.showZagParam">Парам. Заготовки</p>
                <p v-else class="showZagParam tooltip">
                  <span class="tooltiptext">Показать Норма времени</span>
                </p>
              </th>
              <th id="th10">
                Заготовка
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
              <th id="th12" class="work_operation">
                Предыдущая операция
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />
              </th>
              <th id="th13">
                Статус
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th id="th14">
                Сделано, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                />
              </th>
              <th id="th15">
                Осталось, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
                />
              </th>
              <th
                id="th16"
                class="th_showZagParam"
                v-if="!state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />

                <p class="showZagParam tooltip">
                  <span class="tooltiptext">Показать Норма времени </span>
                </p>
              </th>
              <th
                id="th17"
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (подготовительное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th17')"
                  @change="thToggleShow('th17')"
                />
              </th>
              <th
                id="th18"
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (вспомогательное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th18')"
                  @change="thToggleShow('th18')"
                />
              </th>
              <th
                id="th19"
                v-if="state.showNormTime"
                @click="state.showNormTime = !state.showNormTime"
              >
                Норма времени (основное), шт

                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th19')"
                  @change="thToggleShow('th19')"
                />
              </th>
              <th id="th20">
                Норма времени (общее на парт.), ч
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th20')"
                  @change="thToggleShow('th20')"
                />
              </th>
              <th id="th21">
                Дата исполнения
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th21')"
                  @change="thToggleShow('th21')"
                />
              </th>
              <th id="th22">
                Исполнитель
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th22')"
                  @change="thToggleShow('th22')"
                />
              </th>
              <th id="th23">
                Отработано, н. ч.
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th23')"
                  @change="thToggleShow('th23')"
                />
              </th>
              <th id="th24" class="success_operation">
                Следующая операция
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th24')"
                  @change="thToggleShow('th24')"
                />
              </th>
              <th id="th25">
                Документы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th25')"
                  @change="thToggleShow('th25')"
                />
              </th>
              <th id="th26">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th26')"
                  @change="thToggleShow('th26')"
                />
              </th>
              <th id="th27">
                Отметка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.starting_print"
                  :checked="showOrHiddenTh('th27')"
                  @change="thToggleShow('th27')"
                />
              </th>
            </tr>
            <tr id="search_th">
              <th colspan="7">
                <Search
                  :placeholder="'Поиск по Артиклу, Наименованию и Заготовки'"
                  @unmount="keySearch"
                />
              </th>
              <th colspan="20"></th>
            </tr>
          </tbody>
          <tbody v-if="state.getMetaloworkings.length">
            <tr
              v-for="(metal, inx) of state.getMetaloworkings"
              :key="metal"
              :class="metal.detal.ban === true ? 'delete_operation' : ''"
              @click="setMetalloworking(metal)"
            >
              <td class="center" id="th1">{{ inx + 1 }}</td>
              <!--  Изображение  -->
              <td class="center" id="th2">
                <img
                  v-if="metal?.detal?.ava_path"
                  width="100"
                  height="100"
                  :src="state.pathCDN + metal?.detal?.ava_path"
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
              <!--  Артикул Детали  -->
              <td id="th3">
                {{ metal.detal ? metal.detal.articl : 'Нет детали' }}
              </td>
              <!--  Наименование Детали  -->
              <td id="th4" class="td-row" @click="openDetal(metal.detal)">
                {{ metal.detal ? metal.detal.name : 'Нет детали' }}
              </td>
              <!--  Кол-во, шт  -->
              <td id="th5" class="center">{{ actualShipments(metal) }}</td>
              <!--  Срок отгрузки  -->
              <td id="th6" class="center">
                {{ returnDateShipments(metal) }}
              </td>
              <!-- Актуальная дата -->
              <td id="th7" class="center">
                <img
                  src="@/assets/img/link.jpg"
                  v-if="metal.detal"
                  @click="returnShipmentsDateModal(metal)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказ -->
              <td class="center" id="th8">
                <img
                  src="@/assets/img/link.jpg"
                  v-if="metal.detal"
                  @click="showParents(metal.detal)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Принадлежность -->
              <td id="th9" class="params_td" v-if="state.showZagParam">
                <TableZag
                  :characteristics="metal?.detal?.workpiece_characterization"
                />
              </td>
              <!-- Заготовка -->
              <td id="th9" v-else></td>
              <td id="th10">
                {{ metal?.detal?.mat_za_obj?.name || 'Нет заготовки' }}
              </td>
              <!-- Заготовка -->

              <td class="center" id="th11">
                <p>{{ showOperationLength(metal) }}</p>
                <img
                  src="@/assets/img/link.jpg"
                  @click="openOperationPath(metal)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!--  Предыдущая операция  -->

              <td
                id="th12"
                :class="
                  statusBeforeOperation(metal, showOperation(metal, 'before'))
                    ? 'center hover success_operation'
                    : 'center hover work_operation'
                "
              >
                <p class="last_column" @click="openOperation(metal, 'before')">
                  <span>{{ showOperation(metal, 'before') }}</span>
                  <span v-if="showOperation(metal, 'before') != 'Нет'"
                    >Готово: {{ beforeOperationCount(metal) || 0 }}</span
                  >
                </p>
              </td>
              <td
                id="th13"
                v-if="
                  metal.kolvo_shipments -
                    returnKolvoCreateHandle(metal.current) <=
                  0
                "
                class="success_operation center"
              >
                {{ returnStatus(metal) }}
              </td>
              <td
                id="th13"
                v-else-if="returnKolvoCreateHandle(metal.current) > 0"
                class="process_operation center"
              >
                {{ returnStatus(metal) }}
              </td>
              <td id="th13" v-else class="work_operation center">
                {{ returnStatus(metal) }}
              </td>
              <!-- Статус -->
              <td id="th14" class="center">
                {{ returnKolvoCreateHandle(metal.current) }}
              </td>
              <!-- Сделано шт. -->
              <td id="th15" class="center">
                {{
                  returnFloor(
                    metal.kolvo_shipments -
                      returnKolvoCreateHandle(metal.current)
                  )
                }}
              </td>
              <!-- Осталось шт. -->
              <td id="th16" v-if="!state.showNormTime"></td>
              <!-- Норма времени (подготовительное), шт -->
              <td id="th17" class="center" v-if="state.showNormTime">
                {{ Number(getTime(metal.before)?.pt) || 0 }}
              </td>
              <td id="th18" class="center" v-if="state.showNormTime">
                {{ Number(getTime(metal.before)?.ht) || 0 }}
              </td>
              <td id="th19" class="center" v-if="state.showNormTime">
                {{ Number(getTime(metal.before)?.mt) || 0 }}
              </td>
              <!-- Норма времени (общее на парт.), ч -->
              <td id="th20" class="center">
                {{ manyIzdTime(metal.before, metal.kolvo_shipments) || 0 }}
              </td>
              <td id="th21" class="center">{{ returnDateExist(metal) }}</td>
              <!-- Дата исполнения -->
              <td id="th22" class="center">{{ responsible(metal) }}</td>
              <!-- Исполнитель -->
              <td id="th23" class="center">
                {{ workingForMarksHandle(metal, metal.marks) }}
              </td>
              <td
                id="th24"
                class="center hover success_operation"
                @click="openOperation(metal, 'after')"
              >
                {{ showOperation(metal, 'after') }}
              </td>
              <td class="center" id="th25">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDocuments(metal.operation_id)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td class="center" id="th26">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(metal.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td class="center hover" @click="addMark(metal)" id="th27">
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
          <button v-if="state.hasAcess" class="btn-small" @click="shapeBid">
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

    <div v-if="state.getMetaloworkings.length == 0" style="margin-top: 20px">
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
      :type_izd="'det'"
      @unmount="unmount_marks"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :izd="state.izdForSchipment"
    />
    <ModalProductList
      v-if="state.selectDetal"
      :key="state.keyParentsModal"
      :cbeds="state.selectDetal.cbed"
      :products="state.selectDetal.products"
      :typeInSpetifications="'det'"
      :childId="state.selectDetal.id"
    />
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <ModalOperationPathMetaloworking
      @unmount="unmount_operation_path_metal"
      :metaloworkingId="state.metaloworking_props.id"
      v-if="state.keyOperationPathModal"
      :key="state.keyOperationPathModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /complectmetall
 * [DiscoveryConditions]:
 *
 */
import { random } from 'lodash';
import * as XLSX from 'xlsx';
import print from 'print-js';
import TableZag from './TableZag';
import { PATH_TO_FILE_CDN } from '@/js/path';
import {
  OperationTime,
  returnKolvoCreate,
  workingForMarks
} from '@/js/operation';
import SelectObject from '@/UI/SelectObject';
import ModalMark from '@/components/Sclad/ModalMark';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { showMessage } from '@/js/';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProductList from '@/components/BaseProduct/ModalProductList';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { moreMinusNum } from '@/js/methods';
import { useRouter } from 'vue-router';
import { computed, nextTick, onBeforeMount, reactive, ref, watch } from 'vue';
import { usePrintTable } from '@/extensions/use-print-table';
import { useAuthStore } from '@/stores/auth.ts';
import { useMetalworkingStore } from '@/stores/metaloworking.ts';
import { useDetalStore } from '@/stores/detal';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import { dateToFormat } from '@/js';
import { ModuleInclude } from '@/lib/enum';
import { handleScroll } from '@/js/pagination';
import { MetalloworkingStatus } from '@/lib/metaloworking/metaloworkong.enum';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const detalStore = useDetalStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();

const emits = defineEmits(['unmountResponsibleUsers']);

const props = defineProps({
  type_operation_id: {
    type: String
  },
  name_operaiton: {
    type: String
  },
  filterByIds: {
    type: Array,
    default: () => [] // number[]
  },
  setResponsibleUsers: {
    type: Boolean,
    default: false
  }
});
const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th7',
  'th8',
  'th11',
  'th25',
  'th26',
  'th27'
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
  keyParentsModal: random(1, 999),

  detalModalKey: random(1, 999),
  parametrs_detal: false,

  showZagParam: false,
  showNormTime: false,

  izdForSchipment: null,
  beforesOperations: [],

  statusOperation: [
    MetalloworkingStatus.all,
    MetalloworkingStatus.calculating,
    MetalloworkingStatus.ready
  ],
  selectStatusOperation: MetalloworkingStatus.all,
  metalloworkingsWorkings: [],
  metallowokingSet: null,
  selectDetal: null,

  keyOperationPathModal: null,
  metaloworking_props: null,

  starting_print: false,

  isScrolling: false,
  currentPage: 0,
  parentData: {
    parentType: null,
    parentId: null
  },
  detalIds: [],
  searchString: '',

  css: {
    tbody_header: 'fixed_table_85'
  },
  hasAcess: computed(() =>
    authStore.hasRoleAccess('metalloworking', 'changeEverything')
  ),
  getMetaloworkings: computed(() => metalWorkingStore.getMetaloworkings),
  getMetaloworkingsCount: computed(
    () => metalWorkingStore.getMetaloworkingsCount
  ),
  getUsers: computed(() => usersStore.getUsers),
  getUsersForMultiselect: computed(() =>
    usersStore.getUsers.map(user => user.login)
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
    await fetchMetallworking();
  }
);

const unmount_operation_path_metal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const unmount_marks = res => {
  if (res == 'closed') return false;
  if (!res)
    return showMessage('', 'Произошла ошибка при обработки запроса', 'e');

  if (state.metallowokingSet && state.metallowokingSet.marks)
    state.metallowokingSet.marks.push(res);

  showMessage('', 'Отметка о выполнении успешно создана', 's');
};

const unmountSelectObject = async data => {
  if (!data?.obj?.id || data?.select_type === 'detal') {
    await clearAllMetallworking();
    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;
  shipmentListRef.value.clearFilter();
  clearPaginationData();
  metalWorkingStore.clearAllMetallworkingData();

  state.parentData.parentType = select_type;
  state.parentData.parentId = obj.id;
  await fetchMetallworking();
  state.loader = false;
};
const clearAllMetallworking = async (data?: { detalIds?: number[] }) => {
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
};

const clearPaginationData = () => {
  state.selectStatusOperation = MetalloworkingStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};

const setMetalloworking = metall => {
  state.metallowokingSet = metall;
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
const keySearch = async (str: string) => {
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  if (state.detalIds.length) {
    shipmentListRef.value.clearFilter();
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
  await fetchMetallworking();
  state.loader = false;
};

const returnDateShipments = metall => {
  const shipments = metall?.detal?.shipments;

  if (!shipments?.length) return '-';
  return dateToFormat(shipments[0]?.date_shipments);
};

// Формируем заявку в архиве
const shapeBid = async () => {
  const data = state.getMetaloworkings.map(el => {
    return {
      name: el?.detal?.name || null,
      id: el?.detal?.id || null,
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
  state.showZagParam = true;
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
  const dt = new Date().toLocaleString('ru-RU').split(', ');
  const dtArr = dt.join('_');

  const tablebody = document.getElementById('tablebody');
  const formatName = `Операция "${props.name_operaiton}" от ${dtArr}`;

  const workbook = XLSX.utils.table_to_book(tablebody, {
    sheet: 'sheet'
  });

  const wscols = Array.from({ length: 16 }, (_, inx) => {
    if (inx === 0) return { wch: 5 };
    return { wch: 20 };
  });

  const sheet = workbook.Sheets['sheet'];

  sheet['!cols'] = wscols;
  sheet['!cols'][6] = { hidden: true };
  sheet['!cols'][7] = { hidden: true };
  sheet['!cols'][8] = { hidden: true };
  sheet['!cols'][14] = { hidden: true };
  sheet['!cols'][20] = { hidden: true };
  sheet['!cols'][21] = { hidden: true };
  sheet['!cols'][22] = { hidden: true };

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

const openDetal = detal => {
  if (!detal?.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const showOperation = (metal, type) => {
  return metal[type].full_name;
};

const openOperation = (metal, type) => {
  if (!type) return false;
  const operation = metal[type];
  if (operation.full_name == 'Нет' || !operation.tOperationId)
    return showMessage('', 'Нет операций', 'w');
  window.open(
    `${window.location.origin}/metalloworking/operation-metall/${operation.tOperationId}/${operation.full_name}`
  );
};

const openDocuments = id => {
  if (!id) return false;
  operationStore.fetchOneOperationById(id).then(res => {
    if (res.documents && res.documents.length) {
      state.keyWhenModalGenerateFileOpen = random(1, 999);
      state.itemFiles = res.documents;
    } else showMessage('', 'Документов нет', 'w');
  });
};

const openDescription = description => {
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const getTime = metal => {
  if (!metal) {
    showMessage('', 'Нет операций', 'w');
    return null;
  }

  const ot = new OperationTime(metal);
  return ot;
};

const manyIzdTime = (operation, kol_create_detal) => {
  if (!operation) return showMessage('', 'Нет операций', 'w');
  const ot = new OperationTime(operation, kol_create_detal);
  return ot.count;
};

const returnKolvoCreateHandle = (operation, brak = false) => {
  if (!operation) {
    showMessage('', 'Нет операций', 'w');
    return 0;
  }
  return returnKolvoCreate(operation, brak);
};

const returnStatus = metal => {
  const count_shipment = metal.kolvo_shipments;

  const count_create = returnKolvoCreateHandle(metal.current);

  if (count_shipment - count_create <= 0) return 'Готово';
  if (count_create) return 'Выполняется';
  else return 'В работе';
};

const workingForMarksHandle = (operation, marks) => {
  if (!operation) return showMessage('', 'Нет операций', 'w');
  return workingForMarks(operation, marks);
};

const showParents = async ({ id }) => {
  if (!id) return showMessage('', 'Произошла ошибка', 'w');

  state.selectDetal = await detalStore.getOneDetal({
    id: id,
    modelsInclude: [ModuleInclude.cbed, ModuleInclude.product]
  });
  state.keyParentsModal = random(1, 999);
};

const returnFloor = number => {
  return number < 0 ? 0 : number;
};

const returnShipmentsDateModal = async metal => {
  if (!metal?.detal?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);
  state.izdForSchipment = { izd: metal.detal, type: 'detal' };
};

const findMarks = (operation_id, marks) => {
  let find = null;
  for (const mark of marks) {
    if (operation_id == mark.oper_id) find = mark;
  }
  return find;
};

const returnDateExist = metal => {
  if (!metal.marks || !metal.marks.length) return '-';
  const mark = findMarks(metal.operation_id, metal.marks);
  if (!mark) return '-';

  return mark.date_build;
};

const responsible = metal => {
  if (!metal.marks || !metal.marks.length) return '-';
  const mark = findMarks(metal.operation_id, metal.marks);
  if (!mark) return '-';

  const user_id = mark.user_id;
  for (const user of state.getUsers) {
    if (user.id == user_id) return user.login;
  }
  return '-';
};

const addMark = metal => {
  state.mark_key = random(1, 999);
  state.mark_data = metal;
};

// return 1 из 13
const beforeOperationCount = metal => {
  const its = state.beforesOperations.filter(item => item.id == metal.id);
  if (!its[0]) return false;

  const str = `${its[0].beforeCreateCount} из ${metal.kolvo_shipments}`;
  return str;
};

const statusBeforeOperation = (metal, before_name): boolean => {
  const its = state.beforesOperations.filter(item => item.id == metal.id);
  if (!its[0] || its[0].beforeName != before_name) return false;

  if (its[0].beforeCreateCount >= metal.kolvo_shipments) return true;
  return false;
};

const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const openOperationPath = metalowork => {
  if (!metalowork.tech_process || !metalowork.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworking_props = metalowork;
  state.keyOperationPathModal = random(1, 999);
};

const fetchMetallworking = async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  await metalWorkingStore.fetchAllMetalloworkingOperationPagination({
    page: state.currentPage,
    parentData: state.parentData,
    detalIds: state.detalIds,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperation
  });

  for (const item of state.getMetaloworkings) {
    if (!item.before || !item.before?.id) continue;

    state.beforesOperations.push(item.beforesOperationsInfo);
  }
  state.loader = false;
};

const actualShipments = ({ kolvo_shipments, kolvo_create }) => {
  return moreMinusNum(kolvo_shipments - kolvo_create);
};
const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await fetchMetallworking();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    state.getMetaloworkingsCount,
    state.getMetaloworkings.length,
    changeScroll,
    state.isScrolling,
    '.scroll-table',
    document
  );
};
onBeforeMount(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  metalWorkingStore.clearAllMetallworkingData();
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
});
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
