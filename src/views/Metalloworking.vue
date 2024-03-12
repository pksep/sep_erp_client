<template>
  <div>
    <h3>Металлообработка</h3>
    <p class="hover active" style="text-align: end" @click="showArchive">
      {{ isArchive ? 'все металлообработки' : 'металлообработки в архиве' }}
    </p>
    <div class="block open_operations">
      <button class="btn" @click="openOperation">Детали по операциям</button>

      <span class="sort_span"> </span>
    </div>

    <h4>Сортировка по родителю по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class="table_block">
      <div>
        <ShipmentList
          @unmount_set="toSetOrders"
          @unmount_set_work="toSetOrdersMetal"
          @unmount_get_all="unmount_get_all"
          :getShipments="getShipments"
          :workings="metalloworkingsWorkings"
        />
      </div>
      <div class="table-scroll" style="margin-left: 5px">
        <table id="tablebody">
          <tbody class="fixed_table">
            <tr>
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
                Артикул Детали
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                />
              </th>
              <th id="th4">
                Нимаенование Деталь
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />
              </th>
              <th id="th5">
                Заказано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />
              </th>
              <th id="th6">
                Дата план. отгрузки
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                />
              </th>
              <th id="th7">
                Заказы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                />
              </th>
              <th
                id="th8"
                class="th_showZagParam"
                @click="showZagParam = !showZagParam"
              >
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
                <p v-if="showZagParam">Параметры Заготовки</p>
                <p v-else class="showZagParam tooltip">
                  <span class="tooltiptext">Показать параметры Заготовки</span>
                </p>
              </th>
              <th id="th9">
                Материал
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />
              </th>
              <th id="th10">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />
              </th>
              <th id="th11">
                Готовность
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
                Время на изг-е, ч
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th id="th14">
                Отходы (стружка), кг
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                />
              </th>
              <th id="th15">
                Прим.
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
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
          <tr
            v-for="(metalowork, inx) of getMetaloworkings"
            :key="metalowork"
            @click="(e) => setObject(metalowork, e.target.parentElement)"
            :class="
              metalowork?.detal.ban === true
                ? 'delete_operation td-row'
                : 'td-row'
            "
          >
            <th id="th1">{{ inx + 1 }}</th>
            <td class="center" id="th2">
              <img
                v-if="metalowork?.detal?.ava_path"
                width="100"
                height="100"
                :src="pathCDN + metalowork?.detal?.ava_path"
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
            <td id="th3" npo-copy npo-copy-content>
              {{ metalowork?.detal?.articl || 'Нет детали' }}
            </td>
            <!-- Артикл Детали -->
            <td
              id="th4"
              @dblclick="showInformIzdel(metalowork?.detal.id)"
              npo-copy
              npo-copy-content
            >
              {{ metalowork?.detal?.name || 'Нет детали' }}
            </td>
            <!-- Наименование Детали -->
            <td id="th5" class="center">
              {{ metalowork.kolvo_shipments }}
            </td>
            <!-- Заказано -->
            <td id="th6" class="center">
              {{ returnFirstDate(metalowork) }}
            </td>
            <!-- Дата план отгрузки -->
            <td id="th7" class="center">
              <img
                src="@/assets/img/link.jpg"
                @click="returnShipmentsDateModal(metalowork?.detal, metalowork)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказы -->
            <td id="th8" class="params_td" v-if="showZagParam">
              <TbodyZag :detal="metalowork.detal" />
            </td>
            <td id="th8" v-else></td>
            <td id="th9">
              {{
                metalowork.detal && metalowork.detal.mat_za_obj
                  ? metalowork.detal.mat_za_obj.name
                  : 'Нет заготовки'
              }}
            </td>
            <td class="center" id="th10">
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
              id="th11"
              v-if="metalowork.status !== 'Проведено'"
              :class="
                returnStatus(metalowork.status, precentWorks(metalowork)) +
                ' tooltip center'
              "
            >
              <span>{{ precentWorks(metalowork) }}</span>
              <span class="tooltiptext">{{ metalowork.status }}</span>
            </td>
            <td
              id="th11"
              v-else
              :class="returnStatus(metalowork.status) + ' tooltip center'"
            >
              <span class="tooltiptext">{{ metalowork.status }}</span>
              <unicon name="check" fill="black" />
            </td>
            <!-- Готовность -->
            <td class="center" id="th12">
              <img
                src="@/assets/img/link.jpg"
                v-if="metalowork.detal"
                @click="openDocuments(metalowork.detal)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Документы -->
            <td id="th13" class="hover center">
              {{ metalowork?.timeComplite }}
            </td>
            <!-- Время на изготовление -->
            <td id="th14" class="center">
              {{
                metalowork.detal?.trash
                  ? Number(metalowork.detal.trash)?.toFixed(3)
                  : 'Нет детали'
              }}
            </td>
            <td id="th15" class="center">
              <img
                src="@/assets/img/link.jpg"
                @click="openDescription(metalowork.description)"
                class="link_img"
                atl="Показать"
              />
            </td>
          </tr>
        </table>
      </div>
    </div>
    <div class="btn-control">
      <button
        v-if="
          (getRoleAccesses.accesses.metalloworking.changeEverything ||
            getRoleAccesses.accesses.metalloworking.changeYour) &&
          !isArchive
        "
        class="btn-small btn-del"
        @click="removeObject"
      >
        Переместить в архив
      </button>
      <button
        class="btn-small btn-add"
        v-if="
          (getRoleAccesses.accesses.metalloworking.changeEverything ||
            getRoleAccesses.accesses.metalloworking.changeYour) &&
          isArchive
        "
        @click="combackArchive"
      >
        Вернуть из Архива
      </button>
      <button
        class="btn-small btn-del"
        v-if="
          (getRoleAccesses.accesses.metalloworking.changeEverything ||
            getRoleAccesses.accesses.metalloworking.changeYour) &&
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
      v-if="description"
      :key="descriptionKey"
      :parametrs="description"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles.length"
      :key="keyWhenModalGenerateFileOpen"
    />
    <OperationPathModal
      :metaloworking="metaloworking_props"
      v-if="keyOperationPathModal"
      :key="keyOperationPathModal"
    />
    <OperationModal
      :key="key_operation_m"
      v-if="key_operation_m && arr_for_operations_modal.length"
      :working_arr="arr_for_operations_modal"
      :is_type="'det'"
    />
    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <DetalModal
      :key="detalModalKey"
      v-if="parametrs_detal"
      :id="parametrs_detal"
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
import MixPrintTable from '@/mixins/print_table';
import SelectObject from '@/UI/SelectObject';
import OpensFile from '@/components/FileBase/OpenFile';
import { statusWorkings, returnStatus } from '../js/operation';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import TbodyZag from '@/components/Metalloworking/TableZag';
import DescriptionModal from '@/UI/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import OperationModal from '@/components/Sclad/WorkingsOperations';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Metalloworking/OperationPathMetaloworking';

export default {
  data() {
    return {
      metaloworking: [],

      descriptionKey: random(1, 999),
      description: '',
      itemFiles: [],
      keyWhenModalGenerateFileOpen: random(1, 999),
      key_operation_m: null,

      shipmentKey: null,

      keyOperationPathModal: null,
      metaloworking_props: null,

      loader: false,
      showZagParam: false,

      statusWorkings: statusWorkings,

      span: null,
      selectMetalloworking: null,
      isArchive: false,
      izdForSchipment: null,

      detalModalKey: random(1, 999),
      parametrs_detal: false,
      metalloworkingsWorkings: [],

      arr_for_operations_modal: [],

      hide_ths_print: ['th7', 'th10', 'th12', 'th15'],
      starting_print: false,
    };
  },
  computed: {
    ...mapGetters([
      'getShipments',
      'getMetaloworkings',
      'ShipmentList',
      'getWorkings',
      'getRoleAccesses',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },
  mixins: [MixPrintTable],
  components: {
    DescriptionModal,
    OpensFile,
    TbodyZag,
    OperationPathModal,
    OperationModal,
    ShipmentsModal,
    ShipmentList,
    DetalModal,
    SelectObject,
  },
  methods: {
    ...mapActions([
      'fetchAllShipmentsMetaloworking',
      'fetchMetaloworking',
      'fetchMetalloworkingDelete',
      'fetchCombackMetallowork',
      'fetchAllWorkings',
      'fetchIncludesDetal',
      'getAllChildrensListCbed',
      'getAllChildrensListProduct',
      'fetchExportExcelMetalloworking',
    ]),
    ...mapMutations([
      'filterMetaloworkingByShipments',
      'breackFIlterMetal',
      'sortMetallZag',
    ]),
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsMetaloworking({ light: true });
      this.loader = false;
    },
    async unmount_select_object(data) {
      if (!data) {
        this.loader = true;
        this.breackFIlterMetal();
        this.loader = false;
        return null;
      }
      const { select_type, obj } = data;

      this.loader = true;
      // Получить всех детей по выбранному объекту
      const { detals } =
        select_type == 'prod'
          ? await this.getAllChildrensListProduct({
              product_id: obj.id,
            })
          : await this.getAllChildrensListCbed({
              cbed_id: obj.id,
            });

      this.loader = false;

      if (detals) this.filterMetaloworkingByShipments(detals);
      else
        return showMessage(
          '',
          'Не удалось получить детали для выбранного объекта',
          'e',
        );
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    keySearch(str) {
      this.sortMetallZag(str);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    showInformIzdel(id) {
      if (!id) return false;
      this.parametrs_detal = id;
      this.detalModalKey = random(1, 999);
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    precentWorks(metal) {
      return metal.precentCreated + '%';
    },
    returnFirstDate(metall) {
      const { shipments } = metall?.detal;
      return shipments && shipments.length ? shipments[0].date_shipments : '-';
    },
    combackArchive() {
      if (!this.selectMetalloworking)
        return showMessage('', 'Выберите объект для изменения', 'w');

      this.fetchCombackMetallowork(this.selectMetalloworking.id)
        .then(() => {
          return showMessage('', 'Металлообработка возвращена из архива', 's');
        })
        .catch(() => {
          return showMessage(
            '',
            'Металлообработку не удалось вернуть из архива',
            's',
          );
        });
    },
    showArchive() {
      this.isArchive = !this.isArchive;
      this.fetchMetaloworking(this.isArchive);
    },
    setObject(obj, e) {
      console.log(obj);
      this.span = eSelectSpan(this.span, e);
      this.selectMetalloworking = obj;
    },
    async removeObject() {
      if (!this.selectMetalloworking)
        return showMessage('', 'Выберите объект для удаления', 'w');
      await this.fetchMetalloworkingDelete(this.selectMetalloworking.id);
      return showMessage('', 'Статус Металлообработки изменен', 's');
    },
    printPage() {
      this.showZagParam = true;

      this.$nextTick(() => {
        print({
          printable: 'tablebody',
          type: 'html',
          targetStyles: ['*'],
          documentTitle: 'Металлообработка',
          ignoreElements: [...this.hide_ths_print, 'checbox_th', 'search_th'],
          font_size: '10pt',
        });
        this.starting_print = false;
      });
    },
    toSetOrders(shipments) {
      this.filterMetaloworkingByShipments(shipments.detals);
    },
    toSetOrdersMetal(work) {
      if (!work.metall || !work.metall.length) return false;
      const arr = [];
      for (const item of work.metall) {
        if (item.detal) arr.push(item.detal);
      }
      this.filterMetaloworkingByShipments(arr);
    },
    openOperationPath(metalowork) {
      if (!metalowork.tech_process || !metalowork.tech_process.operations)
        return showMessage('', 'Нет Технологической операции!', 'w');

      this.metaloworking_props = metalowork;
      this.keyOperationPathModal = random(1, 999);
    },
    async openDocuments(detal) {
      // Получить документы
      this.loader = true;
      const res = await this.fetchIncludesDetal({
        id: detal.id,
        includes: ['documents'],
      });
      if (!res || !res.documents) return showMessage('', 'Нет документов', 'w');
      this.loader = false;

      this.keyWhenModalGenerateFileOpen = random(1, 999);
      this.itemFiles = res.documents;
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    openOperation() {
      this.key_operation_m = random(1, 999);
    },
    async returnShipmentsDateModal(izd) {
      this.shipmentKey = random(1, 999);
      this.izdForSchipment = { izd, type: 'detal' };
    },
    async exportToExcel() {
      // const blob = await this.fetchExportExcelMetalloworking();
      // if (!blob) return showMessage('', "Не удалось сформировать таблицу", 'e');

      // const link = document.createElement("a");
      // link.href = URL.createObjectURL(blob);

      // let dt = new Date().toLocaleString('ru-RU').split(', ');
      // dt = dt.join('_');

      // link.download = `Металлообработка_${dt}.xlsx`;
      // link.click();

      // URL.revokeObjectURL(link.href);
      // link.remove();

      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');

      const tablebody = document.getElementById('tablebody');
      let formatName = `Металлообработка от ${dt}`;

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
  },
  async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsMetaloworking({ light: true });
    await this.fetchMetaloworking();

    this.arr_for_operations_modal = this.getMetaloworkings;

    await this.fetchAllWorkings();
    this.metalloworkingsWorkings = this.getWorkings.filter(
      (el) => el.type == 'metall',
    );
    this.loader = false;
  },
};
</script>
<style scoped>
.table_block {
  display: flex;
  overflow: auto;
  height: 800px;
}
.table_block > div:first-child {
  display: flex;
  margin-top: 10px;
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
</style>
