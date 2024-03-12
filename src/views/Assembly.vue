<template>
  <div>
    <h3>Сборка</h3>
    <p class="hover active" style="text-align: end" @click="showArchive">
      {{ isArchive ? 'все сборки' : 'сборки в архиве' }}
    </p>
    <div class="block">
      <button class="btn" @click="openOperation">Сборка по операциям</button>

      <strong style="margin-left: 20px">Сортировка по типу:</strong>
      <select class="btn-small select-small" v-model="sort_type">
        <option value="all">Все</option>
        <option value="cbed">Сборки</option>
        <option value="prod">Изделия</option>
      </select>

      <strong style="margin-left: 20px">Готовность к сборке:</strong>
      <select class="btn-small select-small" v-model="sort_readiness">
        <option value="any">Любая</option>
        <option value="yes">Да</option>
        <option value="no">Нет</option>
      </select>
    </div>

    <div class="table_block">
      <div>
        <ShipmentList
          @unmount_set="toSetOrders"
          @unmount_get_all="unmount_get_all"
          @unmount_set_work="toSetOrdersAss"
          :getShipments="getShipments"
          :workings="assemblyWorkings"
        />
      </div>
      <div class="table-scroll" style="margin-left: 5px">
        <table id="tablebody">
          <tr class="fixed_table">
            <th id="th1">
              №
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th1')"
                @change="thToggleShow('th1')"
              />
            </th>
            <th id="th2">
              Изображение
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th2')"
                @change="thToggleShow('th2')"
              />
            </th>
            <th id="th3">
              Тип
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th3')"
                @change="thToggleShow('th3')"
              />
            </th>
            <th id="th4">
              Артикул
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th4')"
                @change="thToggleShow('th4')"
              />
            </th>
            <th id="th5">
              Наименование
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th5')"
                @change="thToggleShow('th5')"
              />
            </th>
            <th id="th6">
              Заказано
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th6')"
                @change="thToggleShow('th6')"
              />
            </th>
            <th id="th7">
              Дата план. отгрузки
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th7')"
                @change="thToggleShow('th7')"
              />
            </th>
            <th id="th8">
              Заказы
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th8')"
                @change="thToggleShow('th8')"
              />
            </th>
            <th id="th9">
              Операции
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th9')"
                @change="thToggleShow('th9')"
              />
            </th>
            <th id="th10">
              Готовность
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th10')"
                @change="thToggleShow('th10')"
              />
            </th>
            <th id="th11">
              Готовность к сборке
              <span style="font-size: 10px; font-weight: normal"
                >Кол-во на складе | Кол-во на сборке
              </span>
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th11')"
                @change="thToggleShow('th11')"
              />
            </th>
            <th id="th12">
              Документы
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th12')"
                @change="thToggleShow('th12')"
              />
            </th>
            <th id="th13">
              Время на сборку, ч
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th13')"
                @change="thToggleShow('th13')"
              />
            </th>
            <th id="th14">
              Примечание
              <input
                type="checkbox"
                id="checbox_th"
                v-if="starting_print"
                :checked="showOrHiddenTh('th14')"
                @change="thToggleShow('th14')"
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
            v-for="(assemble, inx) of getAssembles"
            :key="assemble"
            @click="(e) => setObject(assemble, e.target.parentElement)"
            @dblclick="openIzd(assemble)"
            class="td-row"
          >
            <td class="center" id="th1">{{ inx + 1 }}</td>
            <td class="center" id="th2">
              <img
                v-if="assemble?.cbed?.ava_path"
                width="100"
                height="100"
                :src="pathCDN + assemble?.cbed?.ava_path"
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
              {{ assemble.kolvo_shipments }}
            </td>
            <!-- Заказано  -->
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
              id="th10"
              v-if="assemble.status !== 'Проведено'"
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
              :class="returnStatus(assemble.status) + ' tooltip center'"
              id="th10"
            >
              <span class="tooltiptext">{{ assemble.status }}</span>
              <unicon name="check" fill="black" />
            </td>
            <!-- Готовность -->
            <td class="center" id="th11">
              {{ assemble?.KOLVO_COLLECTED > 0 ? 'Да' : 'Нет' }} <br />
              <span style="font-size: 12px; font-weight: normal"
                >{{ assemble.KOLVO_COLLECTED }} |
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
        </table>
      </div>
    </div>
    <div class="btn-control">
      <button class="btn-small btn-del"  v-if="
          (getRoleAccesses.accesses.assembly.changeEverything ||
            getRoleAccesses.accesses.assembly.changeYour) &&
          !isArchive
        " @click="removeObject">
        Переместить в архив
      </button>

      <button
        class="btn-small btn-add"
        v-if="
          (getRoleAccesses.accesses.assembly.changeEverything ||
            getRoleAccesses.accesses.assembly.changeYour) &&
          isArchive
        "
        @click="combackArchive"
      >
        Вернуть из Архива
      </button>
      <button
        class="btn-small btn-del"
        v-if="
          (getRoleAccesses.accesses.assembly.changeEverything ||
            getRoleAccesses.accesses.assembly.changeYour) &&
          isArchive
        "
        @click="removeObject"
      >
        Удалить безвозвратно
      </button>

      <button class="btn-small" @click="exportToExcel">Экспорт в EXCEL</button>

      <button
        class="btn-small"
        v-if="!starting_print"
        @click="starting_print = true"
      >
        Выбрать столбцы для печати
      </button>
      <button class="btn-small" v-else @click="printPage">Печать</button>
    </div>
    <DescriptionModal
      v-if="descriptionKey"
      :key="descriptionKey"
      :parametrs="description"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles.length"
      :key="keyWhenModalGenerateFileOpen"
    />
    <OperationPathModal
      :assemble="assemble_props"
      v-if="keyOperationPathModal"
      :key="keyOperationPathModal"
    />
    <OperationModal
      :key="key_operation_m"
      v-if="key_operation_m && arr_for_operations_modal.length"
      :working_arr="arr_for_operations_modal"
      :is_type="'cb'"
    />

    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />

    <CbedModalInfo :id="open_cbed" :key="cbedModalKey" v-if="open_cbed" />
    <ProductModalInfo
      :id="parametrs_product"
      :key="productModalKey"
      v-if="parametrs_product"
    />
    <KitsForPrint
      :typeSortKits="typeSortKits"
      :key="titleKitsPrintKey"
      v-if="titleKitsPrintKey"
      :assemblys="getAssembles"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script>
import * as XLSX from 'xlsx';
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { moreMinusNum } from '../js/methods';
import SelectObject from '@/UI/SelectObject';
import MixPrintTable from '@/mixins/print_table';
import { statusWorkings } from '../js/operation';
import DescriptionModal from '@/UI/DescriptionModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { precentWorksAsOperation } from '@/js/operation';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import KitsForPrint from '@/components/Assembly/KitsForPrint';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import OperationModal from '@/components/Sclad/WorkingsOperations';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Assembly/OperationPathModal';

export default {
  data() {
    return {
      assembles: [],
      descriptionKey: null,
      description: '',
      itemFiles: [],
      keyWhenModalGenerateFileOpen: random(1, 999),

      operation_stack: [],

      keyOperationPathModal: null,
      key_operation_m: false,
      arr_for_operations_modal: [],

      izdForSchipment: null,
      shipmentKey: null,

      assemblyWorkings: [],

      assemble_props: null,

      loader: false,

      statusWorkings: statusWorkings,

      span: null,
      selectAssembly: null,
      isArchive: false,

      open_cbed: null,
      cbedModalKey: null,

      parametrs_product: null,
      productModalKey: null,

      sort_type: 'all',
      sort_readiness: 'any',

      hide_ths_print: ['th8', 'th9', 'th12', 'th14'],
      starting_print: false,
      typeSortKits: '',
      titleKitsPrintKey: null,
    };
  },
  mixins: [MixPrintTable],
  computed: {
    ...mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings',
      'getRoleAccesses',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },
  components: {
    OperationModal,
    DescriptionModal,
    OpensFile,
    OperationPathModal,
    ShipmentsModal,
    ShipmentList,
    CbedModalInfo,
    ProductModalInfo,
    SelectObject,
    KitsForPrint,
  },
  watch: {
    sort_type: function (val) {
      this.sortAssemblyType(val);
    },
    sort_readiness: function (val) {
      this.sortAssemblyReadiness(val);
    },
  },
  methods: {
    ...mapActions([
      'fetchAllShipmentsAssemble',
      'fetchAssemble',
      'getOneCbEdField',
      'fetchAssemblyDelete',
      'fetchCombackAssemble',
      'fetchAllWorkings',

      'getAllChildrensListCbed',
      'getAllChildrensListProduct',

      'fetchExportExcelAssembly',
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'breackFIlterAssembl',
      'sortAssemply',
      'sortAssemblyType',
      'sortAssemblyReadiness',
    ]),
    async combackArchive() {
      if (!this.selectAssembly)
        return showMessage('', 'Выберите объект для изменения', 'w');
      const res = await this.fetchCombackAssemble(this.selectAssembly.id);
      if (res) return showMessage('', 'Сборка возвращена из архива', 's');
      else return showMessage('', 'Сборку не удалось вернуть из архива', 's');
    },
    async unmount_select_object(data) {
      if (!data) {
        this.loader = true;
        this.breackFIlterAssembl();
        this.loader = false;
        return null;
      }
      const { select_type, obj } = data;

      this.loader = true;

      let children_cbeds = null;
      // Получить всех детей по выбранному объекту
      if (select_type == 'prod') {
        const { cbeds } = await this.getAllChildrensListProduct({
          product_id: obj.id,
        });
        if (cbeds) children_cbeds = cbeds;
      } else if (select_type == 'cbed') {
        const { cbeds } = await this.getAllChildrensListCbed({
          cbed_id: obj.id,
        });
        if (cbeds) children_cbeds = cbeds;
      }
      this.loader = false;

      if (children_cbeds) this.filterAssemblByShipments(children_cbeds);
      else
        return showMessage(
          '',
          'Не удалось получить детали для выбранного объекта',
          'e',
        );
    },
    keySearch(str) {
      this.sortAssemply(str);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsAssemble({ light: true });
      this.loader = false;
    },
    showArchive() {
      this.isArchive = !this.isArchive;
      this.fetchAssemble(this.isArchive);
    },
    setObject(obj, e) {
      console.log(obj);
      this.span = eSelectSpan(this.span, e);
      this.selectAssembly = obj;
    },
    async removeObject() {
      if (!this.selectAssembly)
        return showMessage('', 'Выберите объект для удаления', 'w');
      await this.fetchAssemblyDelete(this.selectAssembly.id);

      return showMessage('', 'Статус Сборки изменен', 's');
    },
    printPage() {
      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Сборка',
        ignoreElements: [...this.hide_ths_print, 'checbox_th', 'search_th'],
        font_size: '10pt',
      });

      this.starting_print = false;
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    precentWorks(sclad_issue) {
      return precentWorksAsOperation(sclad_issue);
    },
    returnStatus(status, precent = null) {
      if (
        status == this.statusWorkings[1] ||
        status == this.statusWorkings[4] ||
        precent == '100%'
      )
        return 'success_operation';
      if (status == this.statusWorkings[0]) return 'work_operation';
      return 'delete_operation';
    },
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
    },
    openIzd(ass) {
      const id = ass.cbed.id;
      if (!id) return false;
      if (ass.type_izd == 'cbed') {
        this.open_cbed = id;
        this.cbedModalKey = random(1, 999);
      } else {
        this.parametrs_product = id;
        this.productModalKey = random(1, 999);
      }
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    async openDocuments(id, type_izd) {
      this.loader = true;
      let obj =
        type_izd == 'cbed'
          ? await this.getOneCbEdField({ fields: 'documents', id })
          : await this.fetchIncludesProduct({ includes: ['documents'], id });
      this.loader = false;

      if (!obj?.documents && !obj?.documents?.length)
        return showMessage('', 'Документов нет', 'w', this);

      this.keyWhenModalGenerateFileOpen = random(1, 999);
      this.itemFiles = obj.documents;
    },
    openOperationPath(assemble) {
      if (!assemble?.tech_process?.operations)
        return showMessage('', 'Нет Технологической операции! ', 'w');

      this.assemble_props = assemble;
      this.keyOperationPathModal = random(1, 999);
    },
    openOperation() {
      this.key_operation_m = random(1, 999);
    },
    returnFirstDate(ass) {
      const { shipments } = ass?.cbed;

      return shipments && shipments.length ? shipments[0].date_shipments : '-';
    },
    toSetOrdersAss(work) {
      if (!work.assemble || !work.assemble.length) return false;
      const arr = [];
      for (const item of work.assemble) {
        if (item.cbed) arr.push(item.cbed);
      }
      this.filterAssemblByShipments(arr);
    },
    async returnShipmentsDateModal(izd, type) {
      this.izdForSchipment = { izd, type: type };
      this.shipmentKey = random(1, 999);
    },
    async exportToExcel() {
      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');

      const tablebody = document.getElementById('tablebody');
      let formatName = `Сборка от ${dt}`;

      const workbook = XLSX.utils.table_to_book(tablebody, {
        sheet: 'sheet',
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
        type: 'base64',
      };
      const wbout = XLSX.write(workbook, wopts);
      const mediaType =
        'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
        wbout;
      window.location.href = mediaType;
    },
    openKitsPrint(type) {
      this.typeSortKits = type;
      this.titleKitsPrintKey = random(1, 999);
    },
    transmittedMinusAccepted({ KOLVO_SUBMITTED, kolvo_create }) {
      return moreMinusNum(KOLVO_SUBMITTED - kolvo_create);
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemble({ light: true });
    await this.fetchAssemble();
    this.arr_for_operations_modal = this.getAssembles;

    await this.fetchAllWorkings();
    this.assemblyWorkings = this.getWorkings.filter((el) => el.type == 'ass');
    this.loader = false;
  },
};
</script>
<style scoped>
.table_block > div:first-child {
  display: flex;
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
</style>
