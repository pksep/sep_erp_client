<template>
  <div>
    <h3>Сборка Склад</h3>

    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" ref="selectObjectRef" />

    <div class="table_block">
      <div>
        <div class="filter-resp">
          <strong style="margin-left: 20px">Фильтрация по сборщикам:</strong>
          <img
            src="@/assets/img/link.jpg"
            @click="selectUser('filter_responsible')"
            class="link_img"
            atl="Показать"
          />
        </div>
        <ShipmentList
          ref="shipmentListRef"
          :modelsInclude="['cbed', 'product']"
          @unmount_set="toSetOrders"
          @update_data="clearAllAssemble"
          @unmount_set_work="toSetOrdersAss"
        />
      </div>

      <div
        class="scroll-table"
        @scroll="callPagination"
        style="margin-left: 5px"
      >
        <table id="tablebody">
          <tr class="fixed_table_85">
            <th id="th1">№</th>
            <th id="th2">Изображение</th>
            <th id="th3">Тип</th>
            <th id="th4">Артикул</th>
            <th id="th5">Наименование</th>
            <th id="th6">Заказано</th>
            <th id="th7">Дата план. отгрузки</th>
            <th id="th8">Заказы</th>
            <th id="th9">Потребность по заказам покупателя</th>
            <th id="th10">Дефицит с уч. мин. остатка</th>
            <th id="th11">Кол-во на складе</th>
            <th id="th12">Операции</th>
            <th id="th13">Готовность в %</th>
            <th id="th14">Редактировать</th>
            <th style="cursor: pointer" id="th15">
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
            <th colspan="5">
              <Search
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount="keySearch"
              />
            </th>
            <th colspan="13"></th>
          </tr>
          <tr
            v-for="(assemble, inx) of state.getAssembles"
            :key="assemble"
            @click="e => setObject(assemble, e.target.parentElement)"
            @dblclick="openIzd(assemble)"
            class="td-row"
          >
            <td class="center" id="th1">{{ inx + 1 }}</td>
            <td class="center" id="th2">
              <img
                v-if="assemble?.cbed?.ava_path"
                width="100"
                height="100"
                :src="state.pathCDN + assemble?.cbed?.ava_path"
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
            <td class="center" id="th3">
              <strong>{{ assemble.type_izd == 'prod' ? 'Изд.' : 'СБ' }}</strong>
            </td>
            <td npo-copy npo-copy-content id="th4">
              {{ assemble?.cbed?.articl || 'Нет артикла' }}
            </td>
            <td npo-copy npo-copy-content id="th5">
              {{ assemble?.cbed?.name || 'Нет наименования' }}
            </td>
            <td class="center tooltip" id="th6">
              {{
                moreMinNull(assemble.kolvo_shipments - assemble.kolvo_create)
              }}
            </td>
            <!-- Заказано -->
            <td class="center" id="th7">
              {{ returnFirstDate(assemble) }}
            </td>
            <!-- Дата план. отгрузки -->
            <td class="center" id="th8">
              <img
                src="@/assets/img/link.jpg"
                @click="
                  returnShipmentsDateModal(assemble?.cbed, assemble.type_izd)
                "
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказы -->
            <td class="center" id="th9">
              {{ assemble?.cbed?.shipments_kolvo }}
            </td>
            <!-- Потребность по заказам покупателя -->
            <td class="center" id="th10">
              {{ returnDificits(assemble?.cbed, assemble.type_izd) }}
            </td>
            <!-- Дефицит с уч. мин. остатка -->
            <td class="center" id="th11">
              {{ assemble.cbed?.quantity }}
            </td>
            <!-- Кол-во на складе -->
            <td class="center" id="th12">
              <p>{{ showOperationLength(assemble) }}</p>
              <img
                src="@/assets/img/link.jpg"
                @click="openOperationPath(assemble)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Операции -->
            <td
              v-if="assemble.status !== 'Проведено'"
              id="th13"
              :class="
                returnStatus(assemble.status, precentWorks(assemble)) +
                ' tooltip center'
              "
            >
              <span>{{ precentWorks(assemble) }}</span>
              <span class="tooltiptext">{{ assemble.status }}</span>
            </td>
            <td
              v-else
              id="th13"
              :class="returnStatus(assemble.status) + ' tooltip center'"
            >
              <span class="tooltiptext">{{ assemble.status }}</span>
              <unicon name="check" fill="black" />
            </td>
            <!-- Готовность -->
            <td class="center" id="th14">
              <!-- Здесь открывается модальное окно со всеми Запусками в производство -->
              <img
                src="@/assets/img/link.jpg"
                @click="OpenWorkersForIzd(assemble)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Редактировать -->
            <td class="center" id="th15">
              <div
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p
                  class="checkbox_block"
                  @click="e => selectItem(e.currentTarget, assemble)"
                ></p>
              </div>
            </td>
          </tr>
        </table>
      </div>
    </div>
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button
          class="btn-small"
          v-if="!state.starting_print"
          @click="starting_print = true"
        >
          Выбрать столбцы для печати
        </button>
        <button class="btn-small" v-else @click="printPage">Печать</button>
        <button class="btn-small" @click="exportToExcel">
          Экспорт в EXCEL
        </button>
        <button
          class="btn-small btn-del"
          v-if="state.hasAcess"
          @click="toArchive"
        >
          Переместить в архив
        </button>
      </div>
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
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :izd="state.izdForSchipment"
      :acess="state.hasAcess"
    />

    <ModalCbed
      :id="state.open_cbed"
      :key="cbedModalKey"
      v-if="state.open_cbed"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
    <ModalWorkersForIzd
      v-if="state.WorkersForIzdKey && state.WorkersForIzdIzd && state.hasAcess"
      :acess="state.hasAcess"
      :ass="state.WorkersForIzdArr"
      :key="state.WorkersForIzdKey"
      :izd="state.WorkersForIzdIzd"
    />
    <ModalPromptMini
      v-if="state.promtKeys && state.hasAcess"
      :text="'Перенести ' + state.seleciton_tr.length + ' в архив?'"
      :key="state.promtKeys"
      @unmount="unmount_promt"
    />
    <ModalOperationPath
      @unmount="unmount_operation_path"
      :assembleId="state.assemble_props.id"
      v-if="state.showOperationPathModal && state.hasAcess"
      :key="state.keyOperationPathModal"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <Loader v-if="state.loader" />
  </div>
</template>

<script setup>
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { statusWorkings } from '@/js/operation';
import { PATH_TO_FILE_CDN } from '@/js/path';
import ModalWorkersForIzd from '../ModalWorkersForIzd';
import SelectObject from '@/UI/SelectObject';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import { precentWorksAsOperation } from '@/js/operation';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { moreMinusNum, returnDificit } from '@/js/methods';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble.ts';
import { onMounted, reactive, computed, ref } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';
import { dateToFormat } from '@/js';
import { handleScroll } from '@/js/pagination';
import ModalUsersList from '@/components/Users/ModalListUser';

const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const state = reactive({
  descriptionKey: null,
  description: '',
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  izdForSchipment: null,
  shipmentKey: null,

  loader: false,

  statusWorkings: statusWorkings,

  span: null,
  selectAssembly: null,

  open_cbed: null,
  cbedModalKey: null,

  parametrs_product: null,
  productModalKey: null,

  WorkersForIzdArr: [],
  WorkersForIzdKey: 0,
  WorkersForIzdIzd: null,

  seleciton_tr: [],
  promtKeys: 0,
  currentPage: 0,
  isScrolling: false,
  isArchive: false,
  cbedIds: [],
  searchString: '',
  parentData: {
    parentType: null,
    parentId: null
  },
  keyModalUser: 0,
  responsibleUserId: null,
  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  assemble_props: null,

  hide_ths_print: ['th8', 'th9', 'th12', 'th14'],
  starting_print: false,
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getAssembles: computed(() => assembleStore.getAssembles),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'stockOrderAssembly',
      true
    )
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN)
});
const selectObjectRef = ref(null);
const shipmentListRef = ref(null);

const selectUser = type_open => {
  state.type_open_user = type_open;
  state.keyModalUser = random(1, 999);
};

const unmount_user = async user => {
  if (user?.id) {
    state.loader = true;
    state.responsibleUserId = user.id;
    clearPaginationData();
    await updateData();
    state.loader = false;
  }
};
const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmount_select_object = async data => {
  if (!data?.obj?.id || data?.select_type === 'detal') {
    state.loader = true;
    await clearAllAssemble();
    state.loader = false;
    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;
  shipmentListRef.value.clearFilter();
  clearPaginationData();
  assembleStore.clearAssemble();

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
      await assembleStore.fetchAssemblyDelete(item.id);
    }
  }

  state.seleciton_tr = [];
  setAllItemTr();
  state.loader = false;
};

const selectAllObject = actions => {
  const items_td = document.querySelectorAll('#tablebody .checkbox_block');

  if (actions === 'add') state.seleciton_tr = state.getAssembles;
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

const OpenWorkersForIzd = ass => {
  state.WorkersForIzdArr = ass;
  state.WorkersForIzdKey = random(1, 999);
  state.WorkersForIzdIzd = ass?.cbed;
};

const returnDificits = cbed => {
  if (!cbed) return 0;
  const kol = cbed?.quantity;
  return returnDificit(cbed, kol);
};

const keySearch = async str => {
  state.loader = true;
  state.responsibleUserId = null;
  assembleStore.clearAssemble();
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
  state.cbedIds = [];
  clearPaginationData();
  state.searchString = str;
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

const printPage = () => {
  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Сборка',
    ignoreElements: [...state.hide_ths_print, 'checbox_th', 'search_th'],
    font_size: '10pt'
  });

  state.starting_print = false;
};

const exportToExcel = async () => {
  const blob = await assembleStore.fetchExportExcelAssembly();
  if (!blob) return showMessage('', 'Не удалось сформировать таблицу', 'e');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);

  let dt = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  link.download = `Сборка_${dt}.xlsx`;
  link.click();

  URL.revokeObjectURL(link.href);
  link.remove();
};

const moreMinNull = num => {
  return moreMinusNum(num);
};

const precentWorks = ass => {
  return precentWorksAsOperation(ass);
};

const returnStatus = (status, precent = null) => {
  if (
    status == state.statusWorkings[1] ||
    status == state.statusWorkings[4] ||
    precent == '100%'
  )
    return 'success_operation';
  if (status == state.statusWorkings[0]) return 'work_operation';
  return 'delete_operation';
};

const openIzd = ass => {
  const id = ass.cbed.id;
  if (!id) return false;
  if (ass.type_izd == 'cbed') {
    state.open_cbed = id;
    state.cbedModalKey = random(1, 999);
  } else {
    state.parametrs_product = id;
    state.productModalKey = random(1, 999);
  }
};

const returnFirstDate = ass => {
  const { shipments } = ass?.cbed;

  return shipments && shipments.length
    ? dateToFormat(shipments[0].date_shipments)
    : '-';
};

const returnShipmentsDateModal = (izd, type) => {
  state.izdForSchipment = { izd, type: type };
  state.shipmentKey = random(1, 999);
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

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции или операций! ', 'w');
  state.assemble_props = assemble;
  state.keyOperationPathModal = random(1, 999);
  state.showOperationPathModal = true;
};

const toSetOrders = async shipments => {
  state.loader = true;
  await clearAllAssemble({ cbed_ids: shipments.cbed_ids });
  state.loader = false;
};

const toSetOrdersAss = async work => {
  state.loader = true;
  await clearAllAssemble({ cbed_ids: work.cbed_ids });
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await assembleStore.fetchAssemblePagination({
    page: state.currentPage,
    isBan: state.isArchive,
    parentData: state.parentData,
    cbedIds: state.cbedIds,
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

const clearAllAssemble = async data => {
  state.loader = true;
  assembleStore.clearAssemble();
  state.parentData = {
    parentType: null,
    parentId: null
  };
  state.sortTypeValue = 'all';
  state.sortReadinessValue = 'any';
  state.cbedIds = data?.cbed_ids?.length ? data.cbed_ids : [];
  clearPaginationData();
  await updateData();
  state.responsibleUserId = null;
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await updateData();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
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
onMounted(async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  clearPaginationData();
  await updateData();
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
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.table_block {
  display: flex;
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
.fixed_table_85 {
  top: 0;
}
</style>
