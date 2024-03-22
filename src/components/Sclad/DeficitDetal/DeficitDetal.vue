<template>
  <div>
    <h3>Дефицит Деталей</h3>
    <div>
      <div class="block header_block">
        <span>Статусы: </span>
        <div>
          <select class="select-small" v-model="selectEnumStatus">
            <option v-for="item of statusWorkings" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
        </div>
        <span>Дефициты: </span>
        <div>
          <select class="select-small" v-model="selectEnumDeficit">
            <option v-for="item of enumDeficit" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
        </div>
      </div>
      <div class="table_block">
        <div style="width: 400px">
          <ShipmentList
            @unmount_set="toSetOrders"
            @unmount_clear="unmount_clear"
            @unmount_set_work="toSetOrdersMetal"
            :getShipments="getShipments"
            :workings="metalloworkingsWorkings"
          />
        </div>
        <div style="width: 99%">
          <table id="defdet_table">
            <tbody class="fixed_table_85">
              <tr>
                <th colspan="6" class="min_width-100">
                  Детали для сборок из комплектации
                </th>
                <th rowspan="3" class="min_width-120">Дефицит</th>
                <th rowspan="3" class="min_width-120">
                  Потребность по заказам склада
                </th>
                <th rowspan="3" class="min_width-120">Остаток</th>
                <th rowspan="3" class="min_width-120">
                  С учетом прихода Сб. и Изд.
                </th>
                <th rowspan="3" class="min_width-120">Минимальный остаток</th>
                <th rowspan="3" class="min_width-120">Рекомендуемый остаток</th>
                <th rowspan="3" class="min_width-100">ЧПУ</th>
                <th rowspan="3" class="min_width-100">
                  Норма времени (подготовительное), ч
                </th>
                <th rowspan="3" class="min_width-100">
                  Норма времени (вспомогательное), ч
                </th>
                <th rowspan="3" class="min_width-100">
                  Норма времени (основное), ч
                </th>
                <th rowspan="3" class="min_width-100">
                  Норма времени (общее на парт.), ч
                </th>
                <th rowspan="3" class="min_width-100">
                  СВОЕ кол-во (по ум. = рекомендуемому. кол-ву)
                </th>
                <th rowspan="3" class="min_width-120">
                  Заказано на производстве
                </th>
                <th rowspan="3" class="min_width-120">
                  Дефицит с учетом пр-ва
                </th>
                <th rowspan="3" class="min_width-120">
                  Реальный остаток с учетом планируемых отгрузок и планируемого
                  производства
                </th>
                <!-- остаток с учетом -->
                <th rowspan="3" class="min_width-100">Статус</th>
                <th rowspan="3" class="min_width-100">Готовность</th>
                <th rowspan="3" class="min_width-100">Техпроцесс</th>
                <th rowspan="3" class="min_width-100">Примечание</th>
              </tr>
              <tr>
                <th class="center">№</th>
                <th @click="selectAllItem" style="cursor: pointer">
                  <unicon name="check" fill="royalblue" />
                </th>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>Дата планируемой отгрузки</th>
                <th style="word-break: break-all">Заказы</th>
              </tr>
              <tr>
                <td colspan="1">Поиск:</td>
                <td colspan="5">
                  <Search
                    :placeholder="'Поиск по Артиклу и Наименованию'"
                    @unmount="keySearch"
                  />
                </td>
              </tr>
            </tbody>
            <tr
              v-for="(detal, inx) of allDetal()"
              :key="detal"
              class="td-row"
              @click="setIzdels(detal)"
            >
              <td class="center">{{ inx + 1 }}</td>
              <td>
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="(e) => toProduction(detal, e.target)"
                  ></p>
                </div>
              </td>
              <td class="center" npo-copy npo-copy-content>
                {{ detal.articl }}
              </td>
              <td
                class="center"
                @dblclick="showInformIzdel(detal.id)"
                npo-copy
                npo-copy-content
              >
                {{ detal.name }}
              </td>
              <td class="center">{{ detal.date_shipments }}</td>
              <td class="center" @click="returnShipmentsDateModal(detal)">
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>

              <td class="center">{{ detal.deficit }}</td>
              <!-- Дефицит -->
              <td
                class="center min_width-100"
                @click="openNeedsShipmentsToSclad(detal)"
              >
                <a class="href">{{ detal.deficit_by_sclad }}</a>
              </td>
              <!-- Потребность по заказам склада -->
              <td class="center">{{ detal.detal_kolvo }}</td>
              <!-- Количество деталей -->
              <td class="center min_width-100">
                {{ detal.remainder_after_coming - detal.min_remaining }}
              </td>
              <!-- С учетом прихода Сб. и Изд. -->
              <td class="center">{{ detal.min_remaining }}</td>
              <!-- Минимальный остаток -->
              <td class="center">{{ detal.min_remaining * 3 }}</td>
              <!-- Рекомендуемый остаток -->
              <td class="center">{{ returnZnachCPU(detal) }}</td>
              <!-- ЧПУ --->
              <td class="center">
                {{
                  detal.parametrs
                    ? JSON.parse(detal.parametrs).preTime.znach || 0
                    : 0
                }}
              </td>
              <!-- Норма времени (подготовительное) -->
              <td class="center">
                {{
                  detal.parametrs
                    ? JSON.parse(detal.parametrs).helperTime.znach || 0
                    : 0
                }}
              </td>
              <!-- Норма времени (вспомогательное) -->
              <td class="center">
                {{
                  detal.parametrs
                    ? JSON.parse(detal.parametrs).mainTime.znach || 0
                    : 0
                }}
              </td>
              <!-- Норма времени (основное) -->
              <td class="center">
                {{ getTimming(detal.parametrs, detal.shipments_kolvo) }}
              </td>
              <!-- Норма времени (общее на парт.) -->
              <td
                class="center"
                contenteditable="true"
                @keyup="(e) => alt(e.target)"
              >
                {{ detal?.my_kolvo || detal.min_remaining * 3 }}
              </td>
              <!-- СВОЕ кол-во -->
              <td class="center">{{ detal.metalloworking_kolvo }}</td>
              <!-- Заказано на производстве -->
              <td class="center">
                {{ returnMinPlus(detal.deficit + detal.metalloworking_kolvo) }}
              </td>
              <!-- Дефицит с учетом пр-ва -->
              <td class="center">
                {{
                  detal.metalloworking_kolvo +
                  detal.detal_kolvo -
                  detal.deficit_by_sclad
                }}
              </td>
              <!-- Реальный остаток с учетом -->
              <td
                v-if="
                  detal.metalloworking_kolvo +
                    detal.detal_kolvo -
                    detal.deficit_by_sclad >=
                  detal.min_remaining
                "
                class="center min_width-100 success_operation"
              >
                Заказано
              </td>
              <td v-else class="center min_width-100 work_operation">
                Не заказано
              </td>
              <!-- Статус -->
              <td class="center min_width-100 work_operation">0 %</td>
              <!-- Готовность -->
              <td class="center">
                <img
                  src="@/assets/img/link.jpg"
                  @click="showTechProcess(detal)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Техпроцесс -->
              <td class="center">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(detal.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Примечание -->
            </tr>
          </table>

          <div class="container__out-btn-control">
            <div class="btn-control out-btn-control wh_70p">
              <button
                class="btn-small btn-add"
                @click="start"
                v-if="
                  hasRoleAcess(
                    'sclad',
                    'changeEverything',
                    'deficitDetal',
                    true,
                  )
                "
              >
                Запустить в производство
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <StartPraduction
      v-if="parametrs"
      :key="startProductionModalKey"
      :acess="hasRoleAcess('sclad', 'changeEverything', 'deficitDetal', true)"
      :parametrs="parametrs"
      @unmount="unmount_start_production"
    />
    <DescriptionModal
      v-if="showDescriptionModal"
      :key="descriptionKey"
      :parametrs="description"
    />
    <DetalModal
      :key="detalModalKey"
      :acess="hasRoleAcess('sclad', 'changeEverything', 'deficitDetal', true)"
      v-if="parametrs_detal"
      :id="parametrs_detal"
    />
    <ShipmentsModal
      :izd="izdForSchipment"
      v-if="shipmentKey"
      :key="shipmentKey"
      :acess="hasRoleAcess('sclad', 'changeEverything', 'deficitDetal', true)"
    />
    <TechProcess
      v-if="techProcessID"
      :key="techProcessKey"
      :izd_type="'detal'"
      @unmount="unmount_tech_process"
      :techProcessID="techProcessID"
    />
    <ModalNeedShipmentsToSclad
      :id="select_izd?.id"
      :key="modal_need_ship_key"
      :type="'detal'"
      v-if="modal_need_ship_key && select_izd"
    />

    <Loader v-if="loader" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { lessPlusNum } from '@/js/methods';
import DescriptionModal from '@/UI/DescriptionModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DetalModal from '@/components/BaseDetal/DetalModal';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import TechProcess from '@/components/BaseDetal/TechProcessModal';
import StartPraduction from '@/components/Sclad/StartProductionModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';

export default {
  data() {
    return {
      showProductionModal: false,
      startProductionModalKey: random(1, 999),

      showDescriptionModal: false,
      descriptionKey: random(1, 999),

      parametrs: null,

      description: '',

      selectShipment: [],
      toProductionArr: [],

      select_izd: null,

      detalModalKey: random(1, 999),
      parametrs_detal: false,

      kolvo_all: 0,
      loader: false,
      izdForSchipment: null,

      selectEnumStatus: 'Все',
      selectEnumDeficit: 'Все',
      statusWorkings: ['Все', 'Заказано', 'Не заказано'],
      enumDeficit: ['Все', 'Общий', 'По заказам покупателя'],

      techProcessKey: random(1, 999),
      techProcessID: null,
      metalloworkingsWorkings: [],

      shipmentKey: null,
      modal_need_ship_key: null,
    };
  },
  computed: mapGetters([
    'allDetal',
    'getShipments',
    'getWorkings',
    'hasRoleAcess',
  ]),
  components: {
    StartPraduction,
    DescriptionModal,
    DetalModal,
    ShipmentList,
    ShipmentsModal,
    TechProcess,
    ModalNeedShipmentsToSclad,
  },
  watch: {
    selectEnumStatus: function (val) {
      this.changeStatusDeficitDetal(val);
    },
    selectEnumDeficit: function (val) {
      this.changeDeficitDetal({ status: val });
    },
  },
  methods: {
    ...mapActions([
      'fetchDeficitDetal',
      'fetchAllShipmentsNoStatus',
      'fetchAllWorkings',
    ]),
    ...mapMutations([
      'filterDetalToArticle',
      'detalToShipmentsSort',
      'reverseMidlevareDetal',
      'changeStatusDeficitDetal',
      'changeDeficitDetal',
    ]),
    async unmount_clear() {
      this.loader = true;
      this.reverseMidlevareDetal();
      await this.fetchDeficitDetal();
      await this.fetchAllShipmentsNoStatus();
      this.loader = false;
    },
    unmount_start_production(data) {
      if (!data) return;
      this.toProductionArr.forEach((el) => {
        el.metalloworking_kolvo += Number(el?.my_kolvo) || 0;
      });
    },
    returnZnachCPU(detal) {
      if (!detal?.techProcesses?.operations?.length) return 'нет';
      const op = detal.techProcesses.operations;
      for (const item of op) {
        if (item?.typeOperation?.cpu) return 'да';
      }
      return 'нет';
    },
    returnMinPlus(num) {
      return lessPlusNum(num);
    },
    toSetOrders(shipments) {
      this.reverseMidlevareDetal();
      this.detalToShipmentsSort(shipments.detals);
    },
    toSetOrdersMetal(work) {
      this.reverseMidlevareDetal();
      if (!work.metall || !work.metall.length) return false;
      const arr = [];
      for (const item of work.metall) {
        if (item.detal) arr.push(item.detal);
      }
      this.detalToShipmentsSort(arr);
    },
    keySearch(v) {
      this.filterDetalToArticle(String(v));
    },
    unmount_sh_list(res) {
      if (res) this.fetchAllShipmentsSclad(true);
    },
    unmount_tech_process() {
      this.techProcessID = null;
    },
    async returnShipmentsDateModal(izd) {
      this.izdForSchipment = { izd, type: 'detal' };
      this.shipmentKey = random(1, 999);
    },
    start() {
      if (!this.toProductionArr.length)
        return showMessage('', 'Для начала выберите Д и заказ', 'w');
      this.parametrs = {
        izd: this.toProductionArr,
        type: 'detal',
      };
      this.startProductionModalKey = random(1, 999);
    },
    toProduction(izd, e) {
      e.classList.toggle('checkbox_block_select');
      let check = true;
      for (const izdd of this.toProductionArr) {
        if (izdd.id == izd.id) {
          this.toProductionArr = this.toProductionArr.filter(
            (iz) => iz.id != izd.id,
          );
          check = false;
        }
      }
      if (check) this.toProductionArr.push(izd);
    },
    setIzdels(izd) {
      this.select_izd = izd;
    },
    selectAllItem() {
      if (this.toProductionArr.length < this.allDetal().length) {
        this.toProductionArr = this.allDetal();
        document
          .querySelectorAll('#defdet_table .checkbox_block')
          .forEach((el) => el.classList.add('checkbox_block_select'));
      } else {
        this.toProductionArr = [];
        document
          .querySelectorAll('#defdet_table .checkbox_block')
          .forEach((el) => el.classList.remove('checkbox_block_select'));
      }
    },
    getTimming(param, kol = 1) {
      if (!param) return 0;
      try {
        const pars = JSON.parse(param);
        if (pars)
          return (
            Number(pars.preTime.znach) +
            (Number(pars.helperTime.znach) + Number(pars.mainTime.znach)) * kol
          ).toFixed(2);
      } catch (e) {
        console.error(e);
      }
    },
    openDescription(description) {
      this.showDescriptionModal = true;
      this.descriptionKey = random(1, 999);
      this.description = description;
    },
    alt(e) {
      if (!this.select_izd)
        return showMessage(
          '',
          'Для начала выберите Деталь, иначе данные не сохранятся!',
          'w',
        );
      this.select_izd.my_kolvo = Number(e.innerText);
    },
    showInformIzdel(id) {
      if (!id) return false;
      this.parametrs_detal = id;
      this.detalModalKey = random(1, 999);
    },
    changeDatePicterRange(val) {
      console.log(val);
    },
    showTechProcess(detal) {
      if (!detal.techProcesses)
        return showMessage('', 'Нет Технологического процесса', 'w');
      this.techProcessID = detal.techProcesses.id;
      this.techProcessKey = random(1, 999);
    },
    openNeedsShipmentsToSclad(izd) {
      this.select_izd = izd;
      if (!this.select_izd?.id)
        return showMessage('', 'Деталь не выбрана', 'w');

      this.modal_need_ship_key = random(1, 999);
    },
  },
  async mounted() {
    this.loader = true;
    this.reverseMidlevareDetal();
    await this.fetchDeficitDetal();
    await this.fetchAllShipmentsNoStatus();
    this.loader = false;

    await this.fetchAllWorkings();
    this.metalloworkingsWorkings = this.getWorkings.filter(
      (el) => el.type == 'metall',
    );
  },
};
</script>

<style scoped>
.table_block {
  display: flex;
}
.table_block > div {
  margin: 4px;
}
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
th {
  font-size: 11px;
}
</style>
