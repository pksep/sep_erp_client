<template>
  <div>
    <h3>Металлообработка склад</h3>

    <h4>Сортировка по родителю по родителю:</h4>
    <SelectObject @unmount="unmount_select_object" />

    <div class="table_block">
      <ShipmentList
        @unmount_set="toSetOrders"
        @unmount_set_work="toSetOrdersMetal"
        @unmount_get_all="unmount_get_all"
        :getShipments="getShipments"
        :workings="metalloworkingsWorkings"
      />

      <div class="table-scroll" style="margin-left: 5px">
        <table id="tablebody">
          <tbody class="fixed_table_85">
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
              <th id="th8">
                Потребность по заказам покупателя
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th8')"
                  @change="thToggleShow('th8')"
                />
              </th>
              <th id="th9">
                Дефицит с уч. мин. остатка
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th9')"
                  @change="thToggleShow('th9')"
                />
              </th>
              <th id="th10">
                Кол-во на складе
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
              <th id="th12">
                Готовность в %
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th12')"
                  @change="thToggleShow('th12')"
                />
              </th>
              <th id="th13">
                Редактировать
                <input
                  type="checkbox"
                  id="checbox_th"
                  v-if="starting_print"
                  :checked="showOrHiddenTh('th13')"
                  @change="thToggleShow('th13')"
                />
              </th>
              <th style="cursor: pointer" id="th14">
                <unicon
                  name="check"
                  fill="royalblue"
                  v-if="!seleciton_tr.length"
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
            <td id="th1">{{ inx + 1 }}</td>
            <td id="th2">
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
            <td npo-copy npo-copy-contentid="th3">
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
            <td id="th5" class="center tooltip">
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
                @click="returnShipmentsDateModal(metalowork?.detal)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказы -->
            <td id="th8" class="center">
              {{ metalowork?.detal?.shipments_kolvo }}
            </td>
            <!-- Потребность по заказам покупателя -->
            <td id="th9" class="center">
              {{ returnDificit(metalowork?.detal) }}
            </td>
            <!-- Дефицит с уч. мин. остатка -->
            <td id="th10" class="center">
              {{ metalowork?.detal?.detal_kolvo }}
            </td>
            <!-- Кол-во на складе -->
            <td id="th11" class="center">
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
              id="th12"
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
              id="th12"
              v-else
              :class="returnStatus(metalowork.status) + ' tooltip center'"
            >
              <span class="tooltiptext">{{ metalowork.status }}</span>
              <unicon name="check" fill="black" />
            </td>
            <!-- Готовность -->
            <td id="th13" class="center">
              <!-- Здесь открывается модальное окно со всеми металлообработками -->
              <img
                src="@/assets/img/link.jpg"
                @click="OpenWorkersForIzd(metalowork)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <td id="th14" class="center">
              <div
                class="center_block checkbox_parent"
                style="border: none; border-bottom: 1px solid #e4e4e4ce"
              >
                <p
                  class="checkbox_block"
                  @click="(e) => selectItem(e.currentTarget, metalowork)"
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
          v-if="!starting_print"
          @click="starting_print = true"
        >
          Выбрать столбцы для печати
        </button>
        <button class="btn-small" v-else @click="printPage">Печать</button>
        <button class="btn-small" @click="exportToExcel">
          Экспорт в EXCEL
        </button>
        <button
          v-if="
            hasRoleAcess(
              'sclad',
              'changeEverything',
              'stockOrderMetalworking',
              true,
            )
          "
          class="btn-small btn-del"
          @click="toArchive"
        >
          Переместить в архив
        </button>
      </div>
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
    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
      :acess="
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'stockOrderMetalworking',
          true,
        )
      "
    />
    <DetalModal
      :key="detalModalKey"
      v-if="parametrs_detal"
      :id="parametrs_detal"
      :acess="
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'stockOrderMetalworking',
          true,
        )
      "
    />
    <WorkersForIzd
      v-if="
        WorkersForIzdKey &&
        WorkersForIzdIzd &&
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'stockOrderMetalworking',
          true,
        )
      "
      :metall="WorkersForIzdArr"
      :key="WorkersForIzdKey"
      :izd="WorkersForIzdIzd"
    />

    <PromptMiniModal
      v-if="promtKeys"
      :text="'Перенести ' + seleciton_tr.length + ' в архив?'"
      :key="promtKeys"
      @unmount="unmount_promt"
    />

    <OperationPathModal
      :metaloworking="metaloworking_props"
      v-if="showOperationPathModal"
      :key="keyOperationPathModal"
      :acess="
        hasRoleAcess(
          'sclad',
          'changeEverything',
          'stockOrderMetalworking',
          true,
        )
      "
    />

    <Loader v-if="loader" />
  </div>
</template>
<script>
import print from 'print-js';
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { returnDificit } from '@/js/methods';
import WorkersForIzd from '../WorkersForIzd';
import MixPrintTable from '@/mixins/print_table';
import SelectObject from '@/UI/SelectObject';
import OpensFile from '@/components/FileBase/OpenFile';
import PromptMiniModal from '@/UI/PromptMiniModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import DescriptionModal from '@/UI/DescriptionModal';
import { statusWorkings, returnStatus } from '@/js/operation';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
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

      shipmentKey: null,

      metaloworking_props: null,

      loader: false,
      showZagParam: false,

      statusWorkings: statusWorkings,

      span: null,
      selectMetalloworking: null,
      izdForSchipment: null,
      scladWorking: null,

      detalModalKey: random(1, 999),
      parametrs_detal: false,
      metalloworkingsWorkings: [],

      WorkersForIzdKey: 0,
      WorkersForIzdArr: [],
      WorkersForIzdIzd: null,

      seleciton_tr: [],
      promtKeys: 0,

      keyOperationPathModal: random(1, 999),
      showOperationPathModal: false,

      hide_ths_print: ['th7', 'th11', 'th13', 'th14'],
      starting_print: false,
    };
  },
  mixins: [MixPrintTable],
  computed: {
    ...mapGetters([
      'getShipments',
      'getMetaloworkings',
      'ShipmentList',
      'getWorkings',
      'hasRoleAcess',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },
  components: {
    DescriptionModal,
    OpensFile,
    ShipmentsModal,
    ShipmentList,
    DetalModal,
    WorkersForIzd,
    PromptMiniModal,
    OperationPathModal,
    SelectObject,
  },
  methods: {
    ...mapActions([
      'fetchAllShipmentsMetaloworking',
      'fetchMetaloworking',
      'fetchMetalloworkingDelete',
      'fetchCombackMetallowork',
      'fetchAllWorkings',
      'fetchMetalloworkingDelete',

      'getAllChildrensListProduct',
      'getAllChildrensListCbed',

      'fetchExportExcelMetalloworking',
    ]),
    ...mapMutations([
      'filterMetaloworkingByShipments',
      'sortMetallZag',
      'breackFIlterMetal',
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
    async unmount_promt(isOk) {
      this.promtKeys = 0;

      if (isOk) {
        this.loader = true;

        for (const item of this.seleciton_tr) {
          await this.fetchMetalloworkingDelete(item.id);
          if (item?.childrens?.length) {
            for (const child of item.childrens) {
              await this.fetchMetalloworkingDelete(child.id);
            }
          }
        }
      }

      this.seleciton_tr = [];
      this.setAllItemTr();
      this.loader = false;
    },
    selectAllObject(actions) {
      const items_td = document.querySelectorAll('#tablebody .checkbox_block');

      if (actions === 'add') this.seleciton_tr = this.getMetaloworkings;
      else this.seleciton_tr = [];

      items_td.forEach((el) => {
        if (actions === 'add') el.classList.add('checkbox_block_select');
        else el.classList.remove('checkbox_block_select');
      });
    },
    setAllItemTr() {
      const items = document.getElementsByClassName('checkbox_block_select');
      for (const item of items) {
        item?.classList?.remove('checkbox_block_select');
      }
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    precentWorks(metal) {
      return metal.precentCreated + '%';
    },
    returnDificit(detal) {
      if (!detal) return 0;
      const kol = detal?.detal_kolvo;
      return returnDificit(detal, kol);
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    keySearch(str) {
      this.sortMetallZag(str);
    },
    showInformIzdel(id) {
      if (!id) return false;
      this.parametrs_detal = id;
      this.detalModalKey = random(1, 999);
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
    setObject(obj, e) {
      this.span = eSelectSpan(this.span, e);
      this.selectMetalloworking = obj;
    },
    setMetalloworking(e) {
      e.classList.toggle('checkbox_block_select');
    },
    async removeObject() {
      if (!this.selectMetalloworking)
        return showMessage('', 'Выберите объект для удаления', 'w');
      await this.fetchMetalloworkingDelete(this.selectMetalloworking.id);
      return showMessage('', 'Статус Металлообработки изменен', 's');
    },
    printPage() {
      this.showZagParam = true;

      print({
        printable: 'tablebody',
        type: 'html',
        targetStyles: ['*'],
        documentTitle: 'Металлообработка',
        ignoreElements: [...this.hide_ths_print, 'search_th', 'checbox_th'],
        font_size: '10pt',
      });

      this.starting_print = false;
    },
    async exportToExcel() {
      const blob = await this.fetchExportExcelMetalloworking();
      if (!blob) return showMessage('', 'Не удалось сформировать таблицу', 'e');

      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);

      let dt = new Date().toLocaleString('ru-RU').split(', ');
      dt = dt.join('_');

      link.download = `Металлообработка_${dt}.xlsx`;
      link.click();

      URL.revokeObjectURL(link.href);
      link.remove();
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
    returnShipmentsDateModal(izd) {
      this.shipmentKey = random(1, 999);
      this.izdForSchipment = { izd, type: 'detal' };
    },
    OpenWorkersForIzd(metal) {
      this.WorkersForIzdArr = metal;
      this.WorkersForIzdKey = random(1, 999);
      this.WorkersForIzdIzd = metal?.detal;
    },
    selectItem(el, obj) {
      el.classList.toggle('checkbox_block_select');

      this.seleciton_tr = this.seleciton_tr.filter((el) => el.id !== obj);

      let find = false;
      for (const item of this.seleciton_tr) {
        if (item.id === obj.id) find = true;
      }

      if (find)
        this.seleciton_tr = this.seleciton_tr.filter((el) => el.id !== obj);
      else if (!find || !this.seleciton_tr.length) this.seleciton_tr.push(obj);
    },
    toArchive() {
      this.promtKeys = random(1, 999);
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    openOperationPath(metalowork) {
      if (!metalowork.tech_process || !metalowork.tech_process.operations)
        return showMessage('', 'Нет Технологической операции!', 'w');
      this.metaloworking_props = metalowork;
      this.keyOperationPathModal = random(1, 999);
      this.showOperationPathModal = true;
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsMetaloworking({ light: true });
    await this.fetchMetaloworking();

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
