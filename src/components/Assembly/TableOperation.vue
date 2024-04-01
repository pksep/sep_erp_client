<template>
  <div>
    <div class="block header_block">
      <p class="p_select_header">
        <label for="statusOperation">Сортировать по Статусу</label>
        <select id="" class="select-small" v-model="selectStatusOperation">
          <option v-for="stat of statusOperation" :key="stat">
            {{ stat }}
          </option>
        </select>
      </p>
    </div>

    <h4>Сортировка по родителю по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class="body_container">
      <div class="shipments_block">
        <ShipmentList
          @unmount_set="toSetOrders"
          @unmount_set_work="filterWorks"
          @unmount_get_all="unmount_get_all"
          :getShipments="getShipments"
          :workings="assemblyWorkings"
        />
      </div>

      <div>
        <table id="tablebody">
          <tbody :class="css.tbody_header">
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
                Артикул
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th3')"
                  @change="thToggleShow('th3')"
                />
              </th>
              <th id="th4">
                Наименование
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />
              </th>
              <th id="th5" class="tooltip">
                Кол-во, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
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
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th6')"
                  @change="thToggleShow('th6')"
                />
              </th>
              <th id="th7">
                Заказ
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th7')"
                  @change="thToggleShow('th7')"
                />
              </th>
              <th id="th8">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th id="th9">
                Статус
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />
              </th>
              <th id="th10">
                Сделано, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />
              </th>
              <th id="th11">
                Осталось, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                />
              </th>

              <th
                id="th12"
                class="th_showZagParam"
                v-if="!showNormTime"
                @click="showNormTime = !showNormTime"
              >
                <p class="showZagParam tooltip">
                  <span class="tooltiptext">Показать Норма времени</span>
                </p>

                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />
              </th>

              <th
                id="th13"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (подготовительное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th
                id="th14"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (вспомогательное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                />
              </th>
              <th
                id="th15"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (основное), шт

                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
                />
              </th>
              <th id="th16">
                Дата исполнения
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />
              </th>
              <th id="th17">
                Кол-во сделано
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th17')"
                  @change="thToggleShow('th17')"
                />
              </th>
              <th id="th18">
                Исполнитель
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th18')"
                  @change="thToggleShow('th18')"
                />
              </th>
              <th id="th19">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th19')"
                  @change="thToggleShow('th19')"
                />
              </th>
              <th id="th20">
                Отметка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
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
          <tbody v-for="(ass, inx) of getAssembles" :key="ass">
            <tr
              :class="
                ass.cbed.ban || ass.ban === true ? 'delete_operation' : ''
              "
              @click="setObject(ass)"
            >
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th1"
                class="center"
              >
                {{ inx + 1 }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th2"
                class="center"
              >
                <img
                  v-if="ass?.cbed?.ava_path"
                  width="100"
                  height="100"
                  :src="pathCDN + ass?.cbed?.ava_path"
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
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th3"
              >
                {{ ass.cbed ? ass.cbed.articl : 'Нет детали' }}
              </td>
              <td
                id="th4"
                class="td-row"
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                @click="openObject(ass.cbed, ass.type_izd)"
              >
                {{ ass.cbed ? ass.cbed.name : 'Нет детали' }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th5"
                class="center"
              >
                {{ variablesKit(ass) }}
              </td>
              <!-- Кол-во, шт -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th6"
                class="center"
              >
                {{ returnDateShipments(ass) }}
              </td>
              <!-- Актуальная дата -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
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
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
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
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th9"
                v-if="ass.kolvo_shipments - returnKolvoCreate(ass) <= 0"
                class="success_operation center"
              >
                {{ returnStatus(ass) }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th9"
                v-else-if="returnKolvoCreate(ass) > 0"
                class="process_operation center"
              >
                {{ returnStatus(ass) }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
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
                {{ returnKolvoCreate(ass) }}
              </td>
              <!-- Сделано шт. -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th11"
                class="center"
              >
                {{ returnFloor(ass.kolvo_shipments - returnKolvoCreate(ass)) }}
              </td>
              <!-- Осталось шт. -->
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th12"
                v-if="!showNormTime"
              ></td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th13"
                class="center"
                v-if="showNormTime"
              >
                {{ getTime(ass).pt }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th14"
                class="center"
                v-if="showNormTime"
              >
                {{ getTime(ass).ht }}
              </td>
              <td
                :rowspan="ass?.marks?.length ? ass?.marks?.length + 2 : 1"
                id="th15"
                class="center"
                v-if="showNormTime"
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
            @click="shapeBid"
            v-if="hasRoleAcess('baseBuyer', 'changeEverything')"
          >
            Сформировать заявку
          </button>
          <button
            class="btn-small"
            v-if="!starting_print"
            @click="starting_print = true"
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

    <div v-if="getAssembles.length == 0" style="margin-top: 20px">
      Операций не найдено
    </div>
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles.length"
      :key="keyWhenModalGenerateFileOpen"
    />
    <DescriptionModal
      v-if="description"
      :key="descriptionKey"
      :parametrs="description"
    />
    <CreateMark
      v-if="mark_data"
      :key="mark_key"
      :parametrs="mark_data"
      :type_izd="'cb'"
      @unmount="unmount_marks"
    />
    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <ProductModalInfo
      :id="parametrs_obj"
      :key="modal_product_key"
      v-if="modal_product_key"
    />
    <CbedModalInfo
      :id="parametrs_obj"
      :key="modal_cbed_key"
      v-if="modal_cbed_key"
    />
    <OperationPathModal
      :assemble="assemble_props"
      v-if="keyOperationPathModal"
      :key="keyOperationPathModal"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script>
import random from 'lodash';
import print from 'print-js';
import * as XLSX from 'xlsx';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { moreMinusNum } from '@/js/methods';
import MixPrintTable from '@/mixins/print_table';
import {
  afterAndBeforeOperation,
  OperationTime,
  returnKolvoCreate,
  workingForMarks,
} from '@/js/operation';
import SelectObject from '@/UI/SelectObject';
import CreateMark from '@/components/Sclad/MarkModal';
import OpensFile from '@/components/FileBase/OpenFile';
import { showMessage, dateIncrementHors } from '@/js/';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/UI/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Assembly/OperationPathModal';

export default {
  props: {
    type_operation_id: Number,
    name_operaiton: String,
  },
  data() {
    return {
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

      statusOperation: ['Все', 'В работе', 'Выполняется', 'Готово'],
      selectStatusOperation: 'Все',
      assemblyWorkings: [],
      assembly_set: null,

      modal_cbed_key: null,
      modal_product_key: null,
      parametrs_obj: null,

      assemble_props: null,
      keyOperationPathModal: null,

      hide_ths_print: ['th7', 'th8', 'th16'],
      starting_print: false,

      css: {
        tbody_header: 'fixed_table_85',
      },
    };
  },
  mixins: [MixPrintTable],
  computed: {
    ...mapGetters([
      'getAssembles',
      'getUsers',
      'getShipments',
      'getWorkings',
      'hasRoleAcess',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },
  components: {
    OpensFile,
    DescriptionModal,
    CreateMark,
    ShipmentsModal,
    ShipmentList,
    ProductModalInfo,
    CbedModalInfo,
    SelectObject,
    OperationPathModal,
  },
  watch: {
    selectStatusOperation: function (val) {
      this.sortMaterialStatus(val);
    },
  },
  methods: {
    ...mapActions([
      'fetchAllAssembleTypeOperation',
      'fetchOneOperationById',
      'getAllUsers',
      'fetchMetalloworkShapeBid',
      'fetchMarksByOperation',
      'fetchAllShipmentsAssemble',
      'fetchAllWorkings',

      'getAllChildrensListProduct',
      'getAllChildrensListCbed',
    ]),
    ...mapMutations([
      'sortMaterialStatus',
      'filterAssemblByShipments',
      'sortAssemply',
      'breackFIlterAssembl',
      'addMarksForAssembly',
    ]),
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
    unmount_marks(res) {
      if (res === 'closed') return false;
      if (res) {
        if (this.assembly_set && this.assembly_set.marks)
          this.assembly_set.marks.push(res);

        console.log(res);
        this.addMarksForAssembly(res);
        showMessage('', 'Отметка о выполнении успешно создана', 's');
      } else showMessage('', 'Произошла ошибка при обработки запроса', 'e');
    },
    async unmount_get_all() {
      console.log('unmount_get_all');
    },
    setObject(ass) {
      console.log(ass);
      this.assembly_set = ass;
    },
    filterWorks(work) {
      if (!work.ass || !work.ass.length) return false;
      const arr = [];
      for (const item of work.ass) {
        if (item.cbed) arr.push(item.cbed);
      }
      this.filterAssemblByShipments(arr);
    },
    keySearch(str) {
      this.sortAssemply(str);
    },
    returnDateShipments(ass) {
      const shipments = ass?.cbed?.shipments;

      if (!shipments?.length) return '-';
      return shipments[0]?.date_shipments;
    },
    toSetOrders(shipments) {
      this.filterAssemblByShipments(shipments.detals);
    },
    // Формируем заявку в архиве
    async shapeBid() {
      const data = this.getAssembles.map((el) => {
        return {
          name: el?.cbed?.name || null,
          id: el?.cbed?.id || null,
          kilvo: el.kolvo_shipments || 0,
        };
      });

      showMessage('', 'Обработка началась, дождитесь результата...', '');

      const res = await this.fetchMetalloworkShapeBid(data);
      if (!res || !res.pathZip)
        return showMessage('', 'Не удалось сформировать заявку', 'w');
      showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');
      window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');
    },
    async printPage() {
      this.showNormTime = true;
      this.css.tbody_header = '';

      await this.$nextTick();

      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Операция: ' + this.$props.name_operaiton,
        ignoreElements: [...this.hide_ths_print, 'checbox_th', 'search_th'],
        font_size: '10pt',
        maxWidth: '10%',
        onLoadingEnd: () => {
          this.css.tbody_header = 'fixed_table_85';
          this.starting_print = false;
        },
      });
    },
    uploadToExcel() {
      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');

      const tablebody = document.getElementById('tablebody');
      let formatName = `Операция "${this.name_operaiton}" от ${dt}`;

      const workbook = XLSX.utils.table_to_book(tablebody, {
        sheet: 'sheet',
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
        type: 'base64',
      };
      const wbout = XLSX.write(workbook, wopts);
      const mediaType =
        'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
        wbout;
      window.location.href = mediaType;
    },
    openObject(cbed, type) {
      if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

      this.parametrs_obj = cbed.id;
      if (type === 'cbed') this.modal_cbed_key = random(1, 999);
      else this.modal_product_key = random(1, 999);
    },
    showOperation(ass, type) {
      if (!ass.tech_process || !ass.operation_id) return 'Нет операций';
      return afterAndBeforeOperation(ass.tech_process, ass.operation_id, type)
        .full_name;
    },
    openOperation(ass, type) {
      if (!type) return false;
      if (!ass.tech_process || !ass.operation_id)
        return showMessage('', 'Нет операций', 'w');
      const operation = afterAndBeforeOperation(
        ass.tech_process,
        ass.operation_id,
        type,
      );
      if (operation.full_name == 'Нет' || !operation.tOperationId)
        return showMessage('', 'Нет операций', 'w');
      window.open(
        `${window.location.origin}/assembly/operation-assemble/${operation.tOperationId}/${operation.full_name}`,
      );
    },
    openDocuments(id) {
      if (!id) return false;
      this.fetchOneOperationById(id).then((res) => {
        if (res.documents && res.documents.length) {
          this.keyWhenModalGenerateFileOpen = random(1, 999);
          this.itemFiles = res.documents;
        } else showMessage('', 'Документов нет', 'w');
      });
    },
    openDescription(description) {
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    getTime(operation) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      const ot = new OperationTime(operation);
      return ot;
    },
    manyIzdTime(operation, kol_create_detal) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      const ot = new OperationTime(operation, kol_create_detal);
      return ot.count;
    },
    dateIncrementHors(date = new Date().toLocaleDateString('ru-RU'), hrs) {
      const dat = dateIncrementHors(date, hrs);
      return `${dat.day}.${dat.mount}.${dat.year}`;
    },
    returnStatus(ass) {
      const count_shipments = ass.kolvo_shipments;
      const count_create = this.returnKolvoCreate(ass);

      if (count_shipments - count_create <= 0) return 'Готово';
      if (count_create) return 'Выполняется';
      else return 'В работе';
    },
    workingForMarks(operation, marks) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      return workingForMarks(operation, marks);
    },
    returnKolvoCreate(operation, brak = false) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      return returnKolvoCreate(operation, brak);
    },
    returnFloor(number) {
      return number < 0 ? 0 : number;
    },
    async returnShipmentsDateModal(ass) {
      if (!ass?.cbed?.id) return showMessage('', 'Ошибка', 'e');

      this.shipmentKey = random(1, 999);
      this.izdForSchipment = { izd: ass.cbed, type: ass.type_izd };
    },
    responsible(metal) {
      if (!metal.marks || !metal.marks.length) return '-';
      const mark = this.findMarks(metal.operation_id, metal.marks);
      if (!mark) return '-';

      const user_login = this.getUserById(mark.user_id);
      return user;
    },
    findMarks(operation_id, marks) {
      let find = null;
      for (const mark of marks) {
        if (operation_id == mark.oper_id) find = mark;
      }
      return find;
    },
    returnDateExist(metal) {
      if (!metal.marks || !metal.marks.length) return '-';
      const mark = this.findMarks(metal.operation_id, metal.marks);
      if (!mark) return '-';

      return mark.date_build;
    },
    addMark(ass) {
      this.mark_key = random(1, 999);
      this.mark_data = ass;
    },
    // return 1 из 13
    beforeOperationCount(ass) {
      const its = this.beforesOperations.filter((item) => item.id == ass.id);
      if (!its[0]) return false;

      const str = `${its[0].beforeCreateCount} из ${ass.kolvo_shipments}`;
      return str;
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    openOperationPath(assemble) {
      if (!assemble?.tech_process?.operations)
        return showMessage('', 'Нет Технологической операции! ', 'w');

      this.assemble_props = assemble;
      this.keyOperationPathModal = random(1, 999);
    },
    // return true || false
    statusBeforeOperation(ass, before_name) {
      const its = this.beforesOperations.filter((item) => item.id == ass.id);
      if (!its[0] || its[0].beforeName != before_name) return false;

      if (its[0].beforeCreateCount >= ass.kolvo_shipments) return true;
      return false;
    },
    variablesKit({ KOLVO_COLLECTED, KOLVO_SUBMITTED, kolvo_shipments }) {
      const left_collect = moreMinusNum(kolvo_shipments - KOLVO_COLLECTED);
      const left_sub = moreMinusNum(kolvo_shipments - KOLVO_SUBMITTED);

      return `${kolvo_shipments} | ${KOLVO_COLLECTED} | ${left_collect} | ${KOLVO_SUBMITTED} | ${left_sub}`;
    },
    getUserById(user_Id) {
      for (const user of this.getUsers) {
        if (user.id == user_Id) return user.login;
      }
      return '-';
    },
  },
  async mounted() {
    if (!this.type_operation_id) return this.$router.back();

    this.loader = true;
    await this.fetchAllAssembleTypeOperation(this.type_operation_id);
    await this.getAllUsers({ light: true, checked_caсhе: false });
    await this.fetchAllWorkings();
    await this.fetchAllShipmentsAssemble({ light: true });

    for (const item of this.getAssembles) {
      const newItem = { id: item.id, beforeCreateCount: 0, beforeName: '' };
      const beforeOperation = afterAndBeforeOperation(
        item.tech_process,
        item.operation_id,
        'before',
      );
      if (!beforeOperation || !beforeOperation.id) continue;
      // Получаем все марки для текузей операции
      const marks = await this.fetchMarksByOperation(beforeOperation.id);

      if (marks && marks.length) {
        for (const mark of marks) {
          newItem.beforeName = beforeOperation.full_name;
          newItem.beforeCreateCount += Number(mark.kol);
        }
      }

      this.beforesOperations.push(newItem);
    }

    this.assemblyWorkings = this.getWorkings.filter((el) => el.type == 'ass');
    this.loader = false;
  },
};
</script>

<style scoped>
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
</style>
