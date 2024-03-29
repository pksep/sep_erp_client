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
          @unmount_set_work="toSetOrdersMetal"
          @unmount_get_all="unmount_get_all"
          :getShipments="getShipments"
          :workings="metalloworkingsWorkings"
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
                Наименование Детали
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th4')"
                  @change="thToggleShow('th4')"
                />
              </th>
              <th id="th5">
                Кол-во, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th5')"
                  @change="thToggleShow('th5')"
                />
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
                  @change="thToggleShow('th17')"
                />
              </th>
              <th id="th8">
                Принадлежность
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th
                id="th9"
                class="th_showZagParam"
                @click="showZagParam = !showZagParam"
              >
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />

                <p v-if="showZagParam">Парам. Заготовки</p>
                <p v-else class="showZagParam tooltip">
                  >
                  <span class="tooltiptext">Показать Норма времени</span>
                </p>
              </th>
              <th id="th10">
                Заготовка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th10')"
                  @change="thToggleShow('th10')"
                />
              </th>
              <th id="th11">
                Операции
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th11')"
                  @change="thToggleShow('th11')"
                />
              </th>
              <th id="th12" class="work_operation">
                Предыдущая операция
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />
              </th>
              <th id="th13">
                Статус
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th id="th14">
                Сделано, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th14')"
                  @change="thToggleShow('th14')"
                />
              </th>
              <th id="th15">
                Осталось, шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th15')"
                  @change="thToggleShow('th15')"
                />
              </th>
              <th
                id="th16"
                class="th_showZagParam"
                v-if="!showNormTime"
                @click="showNormTime = !showNormTime"
              >
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th16')"
                  @change="thToggleShow('th16')"
                />

                <p class="showZagParam tooltip">
                  <span class="tooltiptext">Показать Норма времени</span>
                </p>
              </th>
              <th
                id="th17"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (подготовительное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th17')"
                  @change="thToggleShow('th17')"
                />
              </th>
              <th
                id="th18"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (вспомогательное), шт
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th18')"
                  @change="thToggleShow('th18')"
                />
              </th>
              <th
                id="th19"
                v-if="showNormTime"
                @click="showNormTime = !showNormTime"
              >
                Норма времени (основное), шт

                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th19')"
                  @change="thToggleShow('th19')"
                />
              </th>
              <th id="th20">
                Норма времени (общее на парт.), ч
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th20')"
                  @change="thToggleShow('th20')"
                />
              </th>
              <th id="th21">
                Дата исполнения
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th21')"
                  @change="thToggleShow('th21')"
                />
              </th>
              <th id="th22">
                Исполнитель
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th22')"
                  @change="thToggleShow('th22')"
                />
              </th>
              <th id="th23">
                Отработано, н. ч.
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th23')"
                  @change="thToggleShow('th23')"
                />
              </th>
              <th id="th24" class="success_operation">
                Следующая операция
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th24')"
                  @change="thToggleShow('th24')"
                />
              </th>
              <th id="th25">
                Документы
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th25')"
                  @change="thToggleShow('th25')"
                />
              </th>
              <th id="th26">
                Примечание
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th26')"
                  @change="thToggleShow('th26')"
                />
              </th>
              <th id="th27">
                Отметка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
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
          <tbody v-if="getMetaloworkings.length">
            <tr
              v-for="(metal, inx) of getMetaloworkings"
              :key="metal"
              :class="metal.detal.ban === true ? 'delete_operation' : ''"
              @click="setMetalloworking(metal)"
            >
              <td class="center" id="th1">{{ inx + 1 }}</td>
              <td class="center" id="th2">
                <img
                  v-if="metal?.detal?.ava_path"
                  width="100"
                  height="100"
                  :src="pathCDN + metal?.detal?.ava_path"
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
              <td id="th3">
                {{ metal.detal ? metal.detal.articl : 'Нет детали' }}
              </td>
              <td id="th4" class="td-row" @click="openDetal(metal.detal)">
                {{ metal.detal ? metal.detal.name : 'Нет детали' }}
              </td>
              <td id="th5" class="center">{{ metal.kolvo_shipments }}</td>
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
              <td id="th9" class="params_td" v-if="showZagParam">
                <TbodyZag :detal="metal.detal" />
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
              <!-- Операции -->

              <td
                id="th12"
                :class="
                  statusBeforeOperation(metal, showOperation(metal, 'before'))
                    ? 'center hover success_operation'
                    : 'center hover work_operation'
                "
              >
                <p class="last_column">
                  <span @click="openOperation(metal, 'before')">{{
                    showOperation(metal, 'before')
                  }}</span>
                  <span v-if="showOperation(metal, 'before') != 'Нет'"
                    >Готово: {{ beforeOperationCount(metal) || 0 }}</span
                  >
                </p>
              </td>
              <td
                id="th13"
                v-if="metal.kolvo_shipments - returnKolvoCreate(metal) <= 0"
                class="success_operation center"
              >
                {{ returnStatus(metal) }}
              </td>
              <td
                id="th13"
                v-else-if="returnKolvoCreate(metal) > 0"
                class="process_operation center"
              >
                {{ returnStatus(metal) }}
              </td>
              <td id="th13" v-else class="work_operation center">
                {{ returnStatus(metal) }}
              </td>
              <!-- Статус -->
              <td id="th14" class="center">{{ returnKolvoCreate(metal) }}</td>
              <!-- Сделано шт. -->
              <td id="th15" class="center">
                {{
                  returnFloor(metal.kolvo_shipments - returnKolvoCreate(metal))
                }}
              </td>
              <!-- Осталось шт. -->
              <td id="th16" v-if="!showNormTime"></td>
              <td id="th17" class="center" v-if="showNormTime">
                {{ getTime(metal).pt }}
              </td>
              <td id="th18" class="center" v-if="showNormTime">
                {{ getTime(metal).ht }}
              </td>
              <td id="th19" class="center" v-if="showNormTime">
                {{ getTime(metal).mt }}
              </td>
              <td id="th20" class="center">
                {{ manyIzdTime(metal, metal.kolvo_shipments) }}
              </td>
              <td id="th21" class="center">{{ returnDateExist(metal) }}</td>
              <!-- Дата исполнения -->
              <td id="th22" class="center">{{ responsible(metal) }}</td>
              <!-- Исполнитель -->
              <td id="th23" class="center">
                {{ workingForMarks(metal, metal.marks) }}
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
            v-if="hasRoleAcess('metalloworking', 'changeEverything')"
            class="btn-small"
            @click="shapeBid"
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

    <div v-if="getMetaloworkings.length == 0" style="margin-top: 20px">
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
      :type_izd="'det'"
      @unmount="unmount_marks"
    />
    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <ProductListModal
      v-if="productListForIzd"
      :key="keyParentsModal"
      :parametrs="productListForIzd"
    />
    <DetalModal
      :key="detalModalKey"
      v-if="parametrs_detal"
      :acess="hasRoleAcess('metalloworking', 'changeEverything')"
      :id="parametrs_detal"
    />
    <OperationPathModal
      :metaloworking="metaloworking_props"
      v-if="keyOperationPathModal"
      :key="keyOperationPathModal"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script>
import random from 'lodash';
import * as XLSX from 'xlsx';
import print from 'print-js';
import TbodyZag from './TableZag';
import { PATH_TO_FILE_CDN } from '@/js/path';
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
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DetalModal from '@/components/BaseDetal/DetalModal';
import DescriptionModal from '@/UI/DescriptionModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductListModal from '@/components/BaseProduct/ProductListModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Metalloworking/OperationPathMetaloworking';

export default {
  props: ['type_operation_id', 'name_operaiton'],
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
      productListForIzd: null,
      keyParentsModal: random(1, 999),

      detalModalKey: random(1, 999),
      parametrs_detal: false,

      showZagParam: false,
      showNormTime: false,

      izdForSchipment: null,
      beforesOperations: [],

      statusOperation: ['Все', 'В работе', 'Выполняется', 'Готово'],
      selectStatusOperation: 'Все',
      metalloworkingsWorkings: [],
      metallowokingSet: null,

      keyOperationPathModal: null,
      metaloworking_props: null,

      hide_ths_print: ['th7', 'th8', 'th11', 'th25', 'th26', 'th27'],
      starting_print: false,

      css: {
        tbody_header: 'fixed_table_85',
      },
    };
  },
  mixins: [MixPrintTable],
  computed: {
    ...mapGetters([
      'getMetaloworkings',
      'getUsers',
      'getShipments',
      'hasRoleAcess',
      'getWorkings',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },
  components: {
    OpensFile,
    TbodyZag,
    DescriptionModal,
    DetalModal,
    CreateMark,
    ShipmentsModal,
    ProductListModal,
    ShipmentList,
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
      'fetchAllMetalloworkingTypeOperation',
      'fetchOneOperationById',
      'getOneDetal',
      'getAllUsers',
      'fetchMetalloworkShapeBid',
      'fetchMarksByOperation',
      'fetchAllShipmentsMetaloworking',
      'fetchAllWorkings',

      'getAllChildrensListCbed',
      'getAllChildrensListProduct',
    ]),
    ...mapMutations([
      'sortMaterialStatus',
      'filterMetaloworkingByShipments',
      'sortMetallZag',
      'breackFIlterMetal',
    ]),
    unmount_marks(res) {
      if (res == 'closed') return false;
      if (!res)
        return showMessage('', 'Произошла ошибка при обработки запроса', 'e');

      if (this.metallowokingSet && this.metallowokingSet.marks)
        this.metallowokingSet.marks.push(res);

      showMessage('', 'Отметка о выполнении успешно создана', 's');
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
    async unmount_get_all() {
      this.loader = true;
      await this.fetchAllShipmentsMetaloworking({ light: true });
      this.loader = false;
    },
    setMetalloworking(metall) {
      this.metallowokingSet = metall;
    },
    toSetOrdersMetal(work) {
      if (!work.metall || !work.metall.length) return false;
      const arr = [];
      for (const item of work.metall) {
        if (item.detal) arr.push(item.detal);
      }
      this.filterMetaloworkingByShipments(arr);
    },
    keySearch(str) {
      this.sortMetallZag(str);
    },
    returnDateShipments(metall) {
      const shipments = metall?.detal?.shipments;

      if (!shipments?.length) return '-';
      return shipments[0]?.date_shipments;
    },
    toSetOrders(shipments) {
      this.filterMetaloworkingByShipments(shipments.detals);
    },
    // Формируем заявку в архиве
    async shapeBid() {
      const data = this.getMetaloworkings.map((el) => {
        return {
          name: el?.detal?.name || null,
          id: el?.detal?.id || null,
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
      this.showZagParam = true;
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
      const formatName = `Операция "${this.name_operaiton}" от ${dt}`;

      const workbook = XLSX.utils.table_to_book(tablebody, {
        sheet: 'sheet',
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
        type: 'base64',
      };
      const wbout = XLSX.write(workbook, wopts);
      const mediaType =
        'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +
        wbout;
      window.location.href = mediaType;
    },
    openDetal(detal) {
      if (!detal || !detal.id) return showMessage('', 'Нет детали!', 'w');
      this.parametrs_detal = detal.id;
      this.detalModalKey = random(1, 999);
    },
    showOperation(metal, type) {
      if (!metal.tech_process || !metal.operation_id) return 'Нет операций';
      return afterAndBeforeOperation(
        metal.tech_process,
        metal.operation_id,
        type,
      ).full_name;
    },
    openOperation(metal, type) {
      if (!type) return false;
      if (!metal.tech_process || !metal.operation_id)
        return showMessage('', 'Нет операций', 'w');
      const operation = afterAndBeforeOperation(
        metal.tech_process,
        metal.operation_id,
        type,
      );
      if (operation.full_name == 'Нет' || !operation.tOperationId)
        return showMessage('', 'Нет операций', 'w');
      window.open(
        `${window.location.origin}/metalloworking/operation-metall/${operation.tOperationId}/${operation.full_name}`,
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
    returnStatus(metal) {
      const count_shipment = metal.kolvo_shipments;
      const count_create = this.returnKolvoCreate(metal);

      if (count_shipment - count_create <= 0) return 'Готово';
      if (count_create) return 'Выполняется';
      else return 'В работе';
    },
    workingForMarks(operation, marks) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      return workingForMarks(operation, marks);
    },
    async showParents(izd, type) {
      const res = await this.getOneDetal(izd.id);
      this.productListForIzd = { products: res.products, type, id: izd.id };
      this.keyParentsModal = random(1, 999);
    },
    returnKolvoCreate(operation, brak = false) {
      if (!operation) return showMessage('', 'Нет операций', 'w');
      return returnKolvoCreate(operation, brak);
    },
    returnFloor(number) {
      return number < 0 ? 0 : number;
    },
    async returnShipmentsDateModal(metal) {
      if (!metal?.detal?.id) return showMessage('', 'Ошибка', 'e');

      this.shipmentKey = random(1, 999);
      this.izdForSchipment = { izd: metal.detal, type: 'detal' };
    },
    responsible(metal) {
      if (!metal.marks || !metal.marks.length) return '-';
      const mark = this.findMarks(metal.operation_id, metal.marks);
      if (!mark) return '-';

      const user_id = mark.user_id;
      for (const user of this.getUsers) {
        if (user.id == user_id) return user.login;
      }
      return '-';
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
    addMark(metal) {
      this.mark_key = random(1, 999);
      this.mark_data = metal;
    },
    // return 1 из 13
    beforeOperationCount(metal) {
      const its = this.beforesOperations.filter((item) => item.id == metal.id);
      if (!its[0]) return false;

      const str = `${its[0].beforeCreateCount} из ${metal.kolvo_shipments}`;
      return str;
    },
    // return true || false
    statusBeforeOperation(metal, before_name) {
      const its = this.beforesOperations.filter((item) => item.id == metal.id);
      if (!its[0] || its[0].beforeName != before_name) return false;

      if (its[0].beforeCreateCount >= metal.kolvo_shipments) return true;
      return false;
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    openOperationPath(metalowork) {
      if (!metalowork.tech_process || !metalowork.tech_process.operations)
        return showMessage('', 'Нет Технологической операции!', 'w');

      this.metaloworking_props = metalowork;
      this.keyOperationPathModal = random(1, 999);
    },
  },
  async mounted() {
    if (!this.$props.type_operation_id) return this.$router.back();

    this.loader = true;
    await this.fetchAllMetalloworkingTypeOperation(
      this.$props.type_operation_id,
    );
    await this.getAllUsers({ light: true, checked_caсhе: false });
    await this.fetchAllWorkings();
    await this.fetchAllShipmentsMetaloworking({ light: true });

    for (const item of this.getMetaloworkings) {
      const newItem = { id: item.id, beforeCreateCount: 0, beforeName: '' };
      const beforeOperation = afterAndBeforeOperation(
        item.tech_process,
        item.operation_id,
        'before',
      );

      if (!beforeOperation || !beforeOperation.id) continue;
      // Получаем все марки для текущей операции операции
      const marks = await this.fetchMarksByOperation(beforeOperation.id);

      if (marks && marks.length) {
        for (const mark of marks) {
          newItem.beforeName = beforeOperation.full_name;
          newItem.beforeCreateCount += Number(mark.kol);
        }
      }

      this.beforesOperations.push(newItem);
    }

    this.metalloworkingsWorkings = this.getWorkings.filter(
      (el) => el.type == 'metall',
    );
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
