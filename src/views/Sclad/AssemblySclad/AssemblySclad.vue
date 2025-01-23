<template>
  <div>
    <h3>Сборка Склад</h3>

    <h4>Сортировка по родителю:</h4>
    <SelectObject
      @unmount="unmountSelectObject"
      ref="selectObjectRef"
      :is-show-detal="false"
    />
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
      <ShipmentList
        v-if="state.is_show_shipments"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.cbed, IzdType.product]"
        @unmount_set="toSetOrders"
        @update_data="clearAllAssemble"
        @unmount_set_work="toSetOrdersAss"
      />
      <div
        class="scroll-table"
        style="margin-left: 5px"
        @scroll="callPagination"
      >
        <table id="tablebody">
          <thead>
            <tr class="fixed_table_85">
              <th id="th1">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th1')"
                  @change="thToggleShow('th1')"
                />№
              </th>
              <th id="th2">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th2')"
                  @change="thToggleShow('th2')"
                />Изображение
              </th>
              <th id="th3">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                />Тип
              </th>
              <th id="th4">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />Обозначение
              </th>
              <th id="th5">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />Наименование
              </th>
              <th id="th6">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                />Заказано
              </th>
              <th id="th16">
                Дата по срочности
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />
              </th>
              <th id="th7">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                />Дата план. отгрузки
              </th>
              <th id="th8">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />Заказы
              </th>
              <th id="th9">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />Потребность по заказам покупателя/склада
              </th>
              <th id="th10">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />Дефицит с уч. мин. остатка
              </th>
              <th id="th11">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                />Кол-во на складе
              </th>
              <th id="th12">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />Операции
              </th>
              <th id="th13">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />Готовность в %
              </th>
              <th id="th14">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                />Редактировать
              </th>
              <th style="cursor: pointer" id="th15">
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="state.startingPrint"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
                />
                <unicon
                  name="check"
                  fill="royalblue"
                  v-if="!state.selecitonTr.length"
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
          </thead>
          <tbody>
            <tr
              v-for="(assemble, inx) of state.getAssembles"
              :key="assemble"
              @click="
                e =>
                  setObject(assemble, (e.target as HTMLElement).parentElement)
              "
              @dblclick="openIzd(assemble)"
              class="td-row"
            >
              <td class="center" id="th1">
                {{ inx + 1 }}
              </td>
              <td class="center" id="th2">
                <AvaTable :document-path="assemble?.cbed?.ava_path" />
              </td>
              <td class="center" id="th3">
                <strong>{{
                  assemble.type_izd === ActionObjectTypes.product
                    ? 'Изд.'
                    : 'СБ'
                }}</strong>
              </td>
              <td npo-copy npo-copy-content id="th4">
                {{ assemble?.cbed?.designation || 'Нет Обозначения' }}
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
              <td id="th16" class="center">
                {{ returnUrgencyDate(assemble) }}
              </td>
              <!-- Дата по срочности -->
              <td class="center" id="th7">
                {{ compareShipmentWorkingDate(assemble) }}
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
                {{
                  assemble.type_izd === ActionObjectTypes.product
                    ? assemble?.cbed?.shipments_kolvo
                    : assemble?.cbed?.deficit_by_sclad
                }}
              </td>
              <!-- Потребность по заказам покупателя -->
              <td class="center" id="th10">
                {{ getNeeds(assemble) }}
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
                v-if="assemble.precentCreated >= 100"
                id="th13"
                :class="'success_operation   center'"
              >
                <span>{{ assemble.precentCreated }}%</span>
              </td>
              <td v-else id="th13" :class="'work_operation   center'">
                <span>{{ assemble.precentCreated }}%</span>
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
          </tbody>
        </table>
      </div>
    </div>
    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button
          class="btn-small"
          v-if="!state.startingPrint"
          @click="state.startingPrint = true"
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

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
    />

    <ModalCbed
      :id="state.openCbed"
      :key="state.cbedModalKey"
      v-if="state.openCbed"
    />

    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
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
      :text="'Перенести ' + state.selecitonTr.length + ' в архив?'"
      :key="state.promtKeys"
      @unmount="unmountPromt"
    />

    <ModalOperationPath
      @unmount="unmountOperationPath"
      :assembleId="state.assembleProps.id"
      v-if="state.showOperationPathModal && state.hasAcess"
      :key="state.keyOperationPathModal"
    />

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalWorkersForIzd from '@/components/Sclad/ModalWorkersForIzd';
import SelectObject from '@/UI/SelectObject';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble';
import { onMounted, reactive, computed, onBeforeUnmount, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { AssembleFilterTypeIzd } from '@/views/Assembly/interface/assembly';
import {
  compareShipmentWorkingDate,
  dateToFormat,
  EntityTypes,
  eSelectSpan,
  IzdType,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import { usePrintTable } from '@/extensions/use-print-table';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import AvaTable from '@/UI/AvaTable';

const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const state = reactive({
  currentPage: 0,
  searchString: '',
  cbedIds: [],
  productIds: [],
  parentData: {
    parentType: null,
    parentId: null
  },

  descriptionKey: null,
  description: '',

  idForSchipment: null,
  typeForShipment: null,

  shipmentKey: null,

  loader: false,

  span: null,
  selectAssembly: null,

  openCbed: null,
  cbedModalKey: null,

  parametrsProduct: null,
  productModalKey: null,

  WorkersForIzdArr: [],
  WorkersForIzdKey: 0,
  WorkersForIzdIzd: null,

  selecitonTr: [],
  promtKeys: 0,

  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  assembleProps: null,

  startingPrint: false,
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'stockOrderAssembly',
      true
    )
  ),
  is_show_shipments: false
});

const shipmentListRef = ref(null);
const selectObjectRef = ref(null);

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

const unmountOperationPath = async (assemble: any): Promise<void> => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const returnUrgencyDate = metall =>
  dateToFormat(metall?.shipment?.date_by_urgency);

const unmountSelectObject = async (data: any): Promise<void> => {
  state.cbedIds = [];
  state.productIds = [];
  assembleStore.clearAssemble();
  clearPaginationData();

  if (!data?.obj?.id || data?.select_type === IzdType.detal) {
    state.parentData = {
      parentType: null,
      parentId: null
    };
    await updateData();
    return null;
  }

  const { select_type, obj } = data;
  state.loader = true;
  shipmentListRef.value?.clearFilter();
  state.parentData = {
    parentType: select_type,
    parentId: obj.id
  };
  await updateData();
  state.loader = false;
};

const unmountPromt = async (isOk: boolean): Promise<void> => {
  state.promtKeys = 0;

  if (isOk) {
    state.loader = true;
    for (const item of state.selecitonTr) {
      await assembleStore.fetchAssemblyDelete(item.id);
    }
  }

  state.selecitonTr = [];
  setAllItemTr();
  state.loader = false;
};

const selectAllObject = (actions: string): void => {
  const items_td = document.querySelectorAll('#tablebody .checkbox_block');

  if (actions === 'add') state.selecitonTr = state.getAssembles;
  else state.selecitonTr = [];

  items_td.forEach(el => {
    if (actions === 'add') el.classList.add('checkbox_block_select');
    else el.classList.remove('checkbox_block_select');
  });
};

const setAllItemTr = (): void => {
  const items = document.getElementsByClassName('checkbox_block_select');
  for (const item of items) {
    item?.classList?.remove('checkbox_block_select');
  }
};

const OpenWorkersForIzd = (ass: any): void => {
  state.WorkersForIzdArr = ass;
  state.WorkersForIzdKey = random(1, 999);
  state.WorkersForIzdIzd = ass?.cbed;
};

const getNeeds = (assembly: any): number => {
  const cbed = assembly.cbed;
  if (!cbed) return 0;

  return assembly.type_izd === ActionObjectTypes.cbed
    ? cbed.deficit_by_sclad
    : cbed.shipments_kolvo;
};

const keySearch = async str => {
  state.loader = true;
  assembleStore.clearAssemble();
  if (state.cbedIds.length || state.productIds.length) {
    shipmentListRef.value?.clearFilter();
  }

  state.cbedIds = [];
  state.productIds = [];
  clearPaginationData();
  state.searchString = str || '';
  await updateData();
  state.loader = false;
};

const showOperationLength = (obj: any): void =>
  obj?.tech_process?.operations?.length || 0;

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
    ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
    font_size: '10pt'
  });

  state.startingPrint = false;
};

const exportToExcel = async (): Promise<void> => {
  const blob = await assembleStore.fetchExportExcelAssembly();
  if (!blob) return showMessage('', 'Не удалось сформировать таблицу', 'e');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);

  let dt: any = new Date().toLocaleString('ru-RU').split(', ');
  dt = dt.join('_');

  link.download = `Сборка_${dt}.xlsx`;
  link.click();

  URL.revokeObjectURL(link.href);
  link.remove();
};

const moreMinNull = (num: number): number => moreMinusNum(num);

const toSetOrders = async (shipments: any): Promise<void> => {
  state.loader = true;
  if (state.parentData.parentId) {
    state.parentData = {
      parentType: null,
      parentId: null
    };
    await selectObjectRef.value.clearObject();
  }

  await clearAllAssemble({
    cbed_ids: shipments.cbed_ids,
    product_ids: [shipments.product_id]
  });
  state.loader = false;
};

const toSetOrdersAss = async (work: any): Promise<void> => {
  state.loader = true;
  if (state.parentData.parentId) {
    state.parentData = {
      parentType: null,
      parentId: null
    };
    await selectObjectRef.value.clearObject();
  }
  await clearAllAssemble({
    cbed_ids: work.cbed_ids,
    product_ids: work.product_ids
  });
  state.loader = false;
};

const openIzd = (ass: any): boolean => {
  const id = ass.cbed.id;
  if (!id) return false;
  if (ass.type_izd === ActionObjectTypes.cbed) {
    state.openCbed = id;
    state.cbedModalKey = random(1, 999);
  } else {
    state.parametrsProduct = id;
    state.productModalKey = random(1, 999);
  }
};

const returnShipmentsDateModal = (
  izd: any,
  type: AssembleFilterTypeIzd
): void => {
  state.typeForShipment =
    type === AssembleFilterTypeIzd.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
};

const selectItem = (el, obj): void => {
  el.classList.toggle('checkbox_block_select');

  state.selecitonTr = state.selecitonTr.filter(el => el.id !== obj);

  let find = false;
  for (const item of state.selecitonTr) {
    if (item.id === obj.id) find = true;
  }

  if (find) state.selecitonTr = state.selecitonTr.filter(el => el.id !== obj);
  else if (!find || !state.selecitonTr.length) state.selecitonTr.push(obj);
};

const toArchive = () => {
  state.promtKeys = random(1, 999);
};

const openOperationPath = (assemble: any): void => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции или операций! ', 'w');
  state.assembleProps = assemble;
  state.keyOperationPathModal = random(1, 999);
  state.showOperationPathModal = true;
};

const updateData = async () => {
  state.loader = true;
  await assembleStore.fetchAssembleScladPagination({
    page: state.currentPage,
    parentData: state.parentData,
    productIds: state.productIds,
    cbedIds: state.cbedIds,
    searchString: state.searchString
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.currentPage = 0;
  state.searchString = '';
};

const clearAllAssemble = async (data?: any): Promise<void> => {
  state.loader = true;
  assembleStore.clearAssemble();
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

.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
