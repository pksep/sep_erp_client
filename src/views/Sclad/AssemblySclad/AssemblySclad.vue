<template>
  <div>
    <h3>Сборка Склад</h3>

    <h4>Сортировка по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class="table_block">
      <ShipmentList
        :modelsInclude="['cbed', 'product']"
        @unmount_set="toSetOrders"
        @update_data="clearAllAssemble"
        @unmount_set_work="toSetOrdersAss"
      />
      <div class="table-scroll" style="margin-left: 5px">
        <table id="tablebody">
          <tr class="fixed_table_85">
            <th id="th1">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th1')"
                @change="thToggleShow('th1')"
              />№
            </th>
            <th id="th2">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />Изображение
            </th>
            <th id="th3">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />Тип
            </th>
            <th id="th4">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />Обозначение
            </th>
            <th id="th5">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />Наименование
            </th>
            <th id="th6">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />Заказано
            </th>
            <th id="th7">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th7')"
              />Дата план. отгрузки
            </th>
            <th id="th8">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />Заказы
            </th>
            <th id="th9">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
              />Потребность по заказам покупателя
            </th>
            <th id="th10">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />Дефицит с уч. мин. остатка
            </th>
            <th id="th11">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />Кол-во на складе
            </th>
            <th id="th12">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />Операции
            </th>
            <th id="th13">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />Готовность в %
            </th>
            <th id="th14">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
              />Редактировать
            </th>
            <th style="cursor: pointer" id="th15">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
              />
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
            @click="
              e => setObject(assemble, (e.target as HTMLElement).parentElement)
            "
            @dblclick="openIzd(assemble)"
            class="td-row"
          >
            <td class="center" id="th1">
              {{ inx + 1 }}
            </td>
            <td class="center" id="th2">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />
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
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />
              <strong>{{ assemble.type_izd == 'prod' ? 'Изд.' : 'СБ' }}</strong>
            </td>
            <td npo-copy npo-copy-content id="th4">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />
              {{ assemble?.cbed?.designation || 'Нет Обозначения' }}
            </td>
            <td npo-copy npo-copy-content id="th5">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />
              {{ assemble?.cbed?.name || 'Нет наименования' }}
            </td>
            <td class="center tooltip" id="th6">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />
              {{
                moreMinNull(assemble.kolvo_shipments - assemble.kolvo_create)
              }}
            </td>
            <!-- Заказано -->
            <td class="center" id="th7">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th7')"
              />
              {{ compareShipmentWorkingDate(assemble) }}
            </td>
            <!-- Дата план. отгрузки -->
            <td class="center" id="th8">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />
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
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
              />
              {{ assemble?.cbed?.shipments_kolvo }}
            </td>
            <!-- Потребность по заказам покупателя -->
            <td class="center" id="th10">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />
              {{ returnDificits(assemble?.cbed) }}
            </td>
            <!-- Дефицит с уч. мин. остатка -->
            <td class="center" id="th11">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />
              {{ assemble.cbed?.quantity }}
            </td>
            <!-- Кол-во на складе -->
            <td class="center" id="th12">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />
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
              :class="'success_operation tooltip center'"
            >
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />
              <span>{{ assemble.precentCreated }}%</span>
            </td>
            <td v-else id="th132" :class="'work_operation tooltip center'">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th132')"
                @change="thToggleShow('th132')"
              />
              <span>{{ assemble.precentCreated }}%</span>
            </td>
            <!-- Готовность -->
            <td class="center" id="th14">
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
              />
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
              <input
                type="checkbox"
                id="checbox_th"
                v-if="state.starting_print"
                :checked="showOrHiddenTh('th15')"
                @change="thToggleShow('th15')"
              />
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
          @click="state.starting_print = true"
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
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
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

    <Loader v-if="state.loader" />
  </div>
</template>

<script setup lang="ts">
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import { compareShipmentWorkingDate, eSelectSpan } from '@/utils/methods';
import { statusWorkings } from '@/utils/operation';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalWorkersForIzd from '@/components/Sclad/ModalWorkersForIzd';
import SelectObject from '@/UI/SelectObject';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalPromptMini from '@/UI/ModalPromptMini';
import { moreMinusNum, returnDificit } from '@/utils/methods';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath';
import { useAssembleStore } from '@/stores/assemble';
import { onMounted, reactive, watch, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { AssembleFilterTypeIzd } from '@/views/Assembly/interface/assembly';
import { EntityTypes } from '@/utils/enums/common';
import { usePrintTable } from '@/extensions/use-print-table';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const state = reactive({
  assembles: [],
  descriptionKey: null,
  description: '',
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),

  operation_stack: [],

  idForSchipment: null,
  typeForShipment: null,

  shipmentKey: null,
  assemblyWorkings: [],

  loader: false,

  statusWorkings: statusWorkings,

  span: null,
  selectAssembly: null,

  open_cbed: null,
  cbedModalKey: null,

  parametrs_product: null,
  productModalKey: null,

  sort_type: 'all',

  WorkersForIzdArr: [],
  WorkersForIzdKey: 0,
  WorkersForIzdIzd: null,

  seleciton_tr: [],
  promtKeys: 0,

  keyOperationPathModal: random(1, 999),
  showOperationPathModal: false,
  assemble_props: null,

  hide_ths_print: ['th8', 'th9', 'th12', 'th14'],
  starting_print: false,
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

const { hide_ths_print, showOrHiddenTh, thToggleShow } = usePrintTable([
  'th8',
  'th9',
  'th12',
  'th14'
]);

watch(
  () => state.sort_type,
  function (val) {
    assembleStore.sortAssemblyType(val);
  }
);

const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmount_select_object = async data => {
  if (!data) {
    state.loader = true;
    assembleStore.breackFIlterAssembl();
    state.loader = false;
    return null;
  }
  const { select_type, obj } = data;

  state.loader = true;

  let children_cbeds = null;
  // Получить всех детей по выбранному объекту
  if (select_type == 'prod') {
    const { cbeds } = await productStore.getAllChildrensListProduct({
      product_id: obj.id
    });
    if (cbeds) children_cbeds = cbeds;
  } else if (select_type == 'cbed') {
    const { cbeds } = await cbedStore.getAllChildrensListCbed({
      cbed_id: obj.id
    });
    if (cbeds) children_cbeds = cbeds;
  }
  state.loader = false;

  if (children_cbeds) assembleStore.filterAssemblByShipments(children_cbeds);
  else
    return showMessage(
      '',
      'Не удалось получить детали для выбранного объекта',
      'e'
    );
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

const keySearch = str => {
  assembleStore.sortAssemply(str);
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
    ignoreElements: [...hide_ths_print.value, 'checbox_th', 'search_th'],
    font_size: '10pt'
  });

  state.starting_print = false;
};

const exportToExcel = async () => {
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

const moreMinNull = num => {
  return moreMinusNum(num);
};

const toSetOrders = shipments => {
  assembleStore.filterAssemblByShipments(shipments.cbed_ids);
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

const toSetOrdersAss = work => {
  assembleStore.filterAssemblByShipments(work.cbed_ids);
};

const returnShipmentsDateModal = (izd, type) => {
  state.typeForShipment =
    type === AssembleFilterTypeIzd.cbed
      ? EntityTypes.cbed
      : EntityTypes.product;
  state.idForSchipment = izd.id;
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

const clearAllAssemble = async () => {
  state.loader = true;
  assembleStore.clearAssemble();
  await assembleStore.fetchAssemble();
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  await assembleStore.fetchAssemble();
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
</style>
