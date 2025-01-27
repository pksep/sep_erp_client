<template>
  <div :style="{ width: '100%' }" data-testid="TableOperation-main-container">
    <div
      @scroll="callPagination"
      class="scroll-table"
      :style="{
        height: 100 + state.getMetaloworkings.length * 100 + 'px',
        minHeight: 500 + 'px'
      }"
      data-testid="TableOperation-scroll-table"
    >
      <table id="tablebody" data-testid="TableOperation-tablebody">
        <tbody
          :class="state.css.tbody_header"
          data-testid="TableOperation-tbody-header"
        >
          <tr>
            <th id="th1">
              №
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th1')"
                @change="thToggleShow('th1')"
              />
            </th>
            <th id="th2">
              Изображение
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />
            </th>
            <th id="th3">
              Обозначение Детали
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />
            </th>
            <th id="th4">
              Наименование Детали
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />
            </th>
            <th id="th5">
              Кол-во, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />
            </th>
            <th id="th28">
              Дата по срочности
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th28')"
                @change="thToggleShow('th28')"
              />
            </th>
            <th id="th6">
              Дата план. отгрузки
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />
            </th>
            <th id="th7">
              Заказ
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th17')"
              />
            </th>
            <th id="th8">
              Принадлежность
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />
            </th>
            <th id="th9" class="th_showZagParam" @click="changeShowParametrs">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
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
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />
            </th>
            <th id="th11">
              Операции
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />
            </th>
            <th id="th12" class="work_operation">
              Предыдущая операция
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />
            </th>
            <th id="th13">
              Статус
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />
            </th>
            <th id="th14">
              Сделано, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
              />
            </th>
            <th id="th15">
              Осталось, шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
              />
            </th>
            <th
              id="th16"
              class="th_showZagParam"
              v-if="!state.showNormTime"
              @click="changeShowNormTime"
            >
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th16')"
                @change="thToggleShow('th16')"
              />

              <p class="showZagParam tooltip">
                <span class="tooltiptext">Показать Норма времени </span>
              </p>
            </th>
            <th id="th17" v-if="state.showNormTime" @click="changeShowNormTime">
              Норма времени (подготовительное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th17')"
                @change="thToggleShow('th17')"
              />
            </th>
            <th id="th18" v-if="state.showNormTime" @click="changeShowNormTime">
              Норма времени (вспомогательное), шт
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th18')"
                @change="thToggleShow('th18')"
              />
            </th>
            <th id="th19" v-if="state.showNormTime" @click="changeShowNormTime">
              Норма времени (основное), шт

              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th19')"
                @change="thToggleShow('th19')"
              />
            </th>
            <th id="th20">
              Норма времени (общее на парт.), ч
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th20')"
                @change="thToggleShow('th20')"
              />
            </th>
            <th id="th21">
              Дата исполнения
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th21')"
                @change="thToggleShow('th21')"
              />
            </th>
            <th id="th22">
              Исполнитель
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th22')"
                @change="thToggleShow('th22')"
              />
            </th>
            <th id="th23">
              Отработано, н. ч.
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th23')"
                @change="thToggleShow('th23')"
              />
            </th>
            <th id="th24" class="success_operation">
              Следующая операция
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th24')"
                @change="thToggleShow('th24')"
              />
            </th>
            <th id="th25">
              Документы
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th25')"
                @change="thToggleShow('th25')"
              />
            </th>
            <th id="th26">
              Примечание
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th26')"
                @change="thToggleShow('th26')"
              />
            </th>
            <th id="th27">
              Отметка
              <input
                type="checkbox"
                id="checbox_th"
                v-if="props.starting_print"
                :checked="showOrHiddenTh('th27')"
                @change="thToggleShow('th27')"
              />
            </th>
          </tr>
          <tr id="search_th">
            <th colspan="7">
              <Search
                :placeholder="'Поиск по Обозначению, Наименованию и Заготовки'"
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
            :class="metal.entity.ban === true ? 'delete_operation' : ''"
            @click="setMetalloworking(metal)"
          >
            <td class="center" id="th1">{{ inx + 1 }}</td>
            <!--  Изображение  -->
            <td class="center" id="th2">
              <img
                v-if="metal?.entity?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + metal?.entity?.ava_path"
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
            <!--  Обозначение Детали  -->
            <td id="th3" npo-copy npo-copy-content>
              {{ metal.entity ? metal.entity.designation : 'Нет детали' }}
            </td>
            <!--  Наименование Детали  -->
            <td id="th4" class="td-row" @click="openDetal(metal.entity)">
              {{ metal.entity ? metal.entity.name : 'Нет детали' }}
            </td>
            <!--  Кол-во, шт  -->
            <td id="th5" class="center">
              {{ moreMinusNum(metal.kolvo_shipments - metal.kolvo_create) }}
            </td>
            <!--  Дата по срочности  -->
            <td id="th28" class="center">
              {{ returnDateByUrgency(metal) }}
            </td>
            <!--  Дата план. отгрузки  -->
            <td id="th6" class="center">
              {{ returnDateShipments(metal) }}
            </td>
            <!-- Актуальная дата -->
            <td id="th7" class="center">
              <img
                src="@/assets/img/link.jpg"
                v-if="metal.entity"
                @click="returnShipmentsDateModal(metal)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказ -->
            <td class="center" id="th8">
              <img
                src="@/assets/img/link.jpg"
                v-if="metal.entity"
                @click="showParents(metal.entity)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Принадлежность -->
            <td id="th9" class="params_td" v-if="state.showZagParam">
              <TableZag
                :characteristics="metal?.entity?.workpiece_characterization"
              />
            </td>
            <!-- Заготовка -->
            <td id="th9" v-else></td>
            <td id="th10">
              {{ metal?.entity?.mat_za_obj?.name || 'Нет заготовки' }}
            </td>
            <!-- Операции -->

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
                metal.before?.createCount >= metal.kolvo_shipments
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
                  metal.kolvo_create -
                  metal.current.createCount <=
                0
              "
              class="success_operation center"
            >
              {{ returnStatus(metal) }}
            </td>
            <td
              id="th13"
              v-else-if="metal.current.createCount > 0"
              class="process_operation center"
            >
              {{ returnStatus(metal) }}
            </td>
            <td id="th13" v-else class="work_operation center">
              {{ returnStatus(metal) }}
            </td>
            <!-- Статус -->
            <td id="th14" class="center">{{ metal.current.createCount }}</td>
            <!-- Сделано шт. -->
            <td id="th15" class="center">
              {{ leftToDoByMarks(metal.current, metal) }}
            </td>
            <!-- Осталось шт. -->
            <td id="th16" v-if="!state.showNormTime"></td>
            <!-- Норма времени (подготовительное), шт -->
            <td id="th17" class="center" v-if="state.showNormTime">
              {{ Number(metal.current?.preTime) || 0 }}
            </td>
            <td id="th18" class="center" v-if="state.showNormTime">
              {{ Number(metal.current?.helperTime) || 0 }}
            </td>
            <td id="th19" class="center" v-if="state.showNormTime">
              {{ Number(metal.current?.mainTime) || 0 }}
            </td>
            <!-- Норма времени (общее на парт.), ч -->
            <td id="th20" class="center">
              {{ manyIzdTime(metal.current, metal.kolvo_shipments) || 0 }}
            </td>
            <td id="th21" class="center">{{ returnDateExist(metal) }}</td>
            <!-- Дата исполнения -->
            <td id="th22" class="center">{{ responsible(metal) }}</td>
            <!-- Исполнитель -->
            <td id="th23" class="center">
              {{ workingForMarksHandle(metal, metal.marks) }}
            </td>
            <!-- Отработано, н. ч. -->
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
                @click="openDocuments(metal.id)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- документы -->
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
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalDescription
      v-if="state.descriptionKey"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalMark
      v-if="state.metalId"
      :id="state.metalId"
      :operation-id="state.operationId"
      :tOperationId="state.metalTOperationId"
      :key="state.markKey"
      :typeIzd="ProductionOperationType.metalworking"
      @unmount="unmountMarks"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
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
      @unmount="unmountOperationPathMetal"
      :metaloworkingId="state.metaloworkingProps.id"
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
import TableZag from '@/components/Metalloworking/TableZag';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import {
  dateToFormat,
  moreMinusNum,
  OperationTime,
  workingForMarks
} from '@sep-erp-server/zod-shared';
import ModalMark from '@/components/Sclad/ModalMark';
import { handleScroll } from '@/utils/pagination';
import {
  EntityTypes,
  MetalloworkingStatus,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import { showMessage } from '@/utils/';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProductList from '@/components/BaseProduct/ModalProductList';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import { useRouter } from 'vue-router';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import { usePrintTable } from '@/extensions/use-print-table';
import { useAuthStore } from '@/stores/auth';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useDetalStore } from '@/stores/detal';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import {
  ModuleInclude,
  compareShipmentWorkingDate,
  leftToDoByMarks
} from '@sep-erp-server/zod-shared';
import { ITableOperationProps } from '@/components/Metalloworking/interfaces/interfaces';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const detalStore = useDetalStore();
const router = useRouter();
const authStore = useAuthStore();
const metalWorkingStore = useMetalworkingStore();

const props = withDefaults(defineProps<ITableOperationProps>(), {
  selectStatusOperation: MetalloworkingStatus.all,
  filterByIds: () => []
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
  loader: false,
  operationId: null,
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  descriptionKey: null,
  description: '',

  markKey: random(1, 999),
  shipmentKey: null,
  keyParentsModal: random(1, 999),

  detalModalKey: random(1, 999),
  parametrs_detal: null,

  showZagParam: false,
  showNormTime: false,
  idForSchipment: null,
  typeForShipment: null,

  selectStatusOperationFromProps: null,
  metallowokingSet: null,
  selectDetal: null,

  keyOperationPathModal: null,
  metaloworkingProps: null,

  isScrolling: false,
  currentPage: 0,
  parentDataFromProps: {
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
  pathCDN: computed(() => PATH_TO_FILE_CDN),

  metalId: null,
  metalTOperationId: null
});

watch(
  () => props.selectStatusOperation,
  async newVal => {
    state.selectStatusOperationFromProps = newVal;
    metalWorkingStore.clearMetallworking();
    state.currentPage = 0;
    state.searchString = '';
    await fetchMetallworking();
  }
);

watch(
  () => props.parentData,
  async newVal => {
    state.loader = true;
    clearPaginationData();
    metalWorkingStore.clearMetallworking();
    state.parentDataFromProps = newVal;
    await fetchMetallworking();
    state.loader = false;
  }
);
const unmountOperationPathMetal = async metall => {
  if (metall?.id) {
    metalWorkingStore.updateProcessMetallworking(metall);
  }
};

const unmountMarks = res => {
  if (res == 'closed') return false;
  if (!res)
    return showMessage('', 'Произошла ошибка при обработки запроса', 'e');
  if (res?.metaloworking_id)
    metalWorkingStore.updateMetalloWorkingMark({
      mark: res
    });
  showMessage('', 'Отметка о выполнении успешно создана', 's');
};

const changeShowZag = parametr => {
  state.showZagParam = parametr;
};
const changeNormTime = parametr => {
  state.showNormTime = parametr;
};

const changeCss = parametr => {
  state.css.tbody_header = parametr;
};

const returnHidesTh = () => {
  return [...hide_ths_print.value];
};
const clearAllMetallworking = async (data?: { detalIds?: number[] }) => {
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.detalIds = data?.detalIds?.length ? data.detalIds : [];
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
};

const clearPaginationData = () => {
  state.selectStatusOperationFromProps = MetalloworkingStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};

const setMetalloworking = metall => {
  state.metallowokingSet = metall;
};

const keySearch = async (str: string) => {
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.detalIds = [];
  clearPaginationData();
  state.searchString = str;
  await fetchMetallworking();
  state.loader = false;
};

const changeShowNormTime = () => {
  if (!props.starting_print) state.showNormTime = !state.showNormTime;
};

const changeShowParametrs = () => {
  if (!props.starting_print) state.showZagParam = !state.showZagParam;
};

const returnDateShipments = metall => {
  return compareShipmentWorkingDate(metall);
};

const returnDateByUrgency = (metall): string =>
  dateToFormat(metall.shipment.date_by_urgency);

const openDetal = detal => {
  if (!detal?.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrs_detal = detal.id;
  state.detalModalKey = random(1, 999);
};

const showOperation = (metal, type) => {
  return metal[type]?.full_name || 'Нет';
};

const openOperation = (metal, type) => {
  if (!type) return false;
  const operation = metal[type];
  if (!operation) return showMessage('', 'Нет операций', 'w');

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

const manyIzdTime = (operation, kol_create_detal) => {
  if (!operation) return;

  const ot = new OperationTime(operation, kol_create_detal);
  return ot.count;
};

const returnStatus = metal => {
  const countShipment = metal.kolvo_shipments - metal.kolvo_create;

  const countCreate = metal.current.createCount;

  if (countShipment - countCreate <= 0) return 'Готово';
  else if (countCreate) return 'Выполняется';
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

const returnShipmentsDateModal = async metal => {
  if (!metal?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);
  state.typeForShipment = EntityTypes.detal;
  state.idForSchipment = metal.entity.id;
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
  state.markKey = random(1, 999);
  state.metalId = metal.id;
  state.operationId = metal.current.id;
  state.metalTOperationId = metal.current.tOperationId;
};

/**
 * @return { "1 из 13" }
 * */
const beforeOperationCount = (productionOperation): number | string => {
  if (!productionOperation.before?.createCount) return 0;
  const { before, kolvo_shipments, kolvo_create } = productionOperation;
  return `${before.createCount} из ${moreMinusNum(kolvo_shipments - kolvo_create)}`;
};

const showOperationLength = obj => {
  return obj?.tech_process?.operations?.length || 0;
};

const openOperationPath = metalowork => {
  if (!metalowork.tech_process || !metalowork.tech_process.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');

  state.metaloworkingProps = metalowork;
  state.keyOperationPathModal = random(1, 999);
};

const fetchMetallworking = async () => {
  state.loader = true;

  await metalWorkingStore.fetchAllMetalloworkingOperationPagination({
    page: state.currentPage,
    parentData: state.parentDataFromProps,
    detalIds: state.detalIds,
    searchString: state.searchString,
    operationId: Number(props.type_operation_id),
    status: state.selectStatusOperationFromProps
  });

  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await fetchMetallworking();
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

onMounted(async () => {
  if (!props.type_operation_id) return router.back();
  state.loader = true;
  metalWorkingStore.clearMetallworking();
  clearPaginationData();
  await fetchMetallworking();
  state.loader = false;
});

onUnmounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({
    light: true,
    checked_caсhе: false,
    includeRole: false
  });
  metalWorkingStore.clearMetallworking();
  state.loader = false;
});

defineExpose({
  clearAllMetallworking,
  changeShowZag,
  changeNormTime,
  changeCss,
  returnHidesTh
});
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 80%;
  max-height: 95vh;
  overflow: scroll;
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
