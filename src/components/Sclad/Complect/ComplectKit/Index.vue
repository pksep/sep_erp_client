<template>
  <div>
    <h3>Скомплектованные наборы</h3>
    <div class="block">
      <strong style="margin-left: 20px">Фильтрация по наборам:</strong>
      <select class="btn-small select-small" v-model="sort_kit_count">
        <option value="all">Все</option>
        <option value="no_transfer">Не переданы на производство</option>
        <option value="no_ship">Не отгружены полностью</option>
      </select>

      <div class="filter-resp-body">
        <div class="filter-resp">
          <strong style="margin-left: 20px">Фильтрация по сборщикам:</strong>
          <img
            src="@/assets/img/link.jpg"
            @click="selectUser('filter_responsible')"
            class="link_img"
            atl="Показать"
          />
        </div>
        <span>{{ responsible_user?.initial }}</span>
      </div>
    </div>

    <div class="table_block">
      <ShipmentList
        @unmount_set="toSetOrders"
        :getShipments="getShipments"
        @unmount_set_work="toSetOrdersAss"
        @unmount_get_all="unmount_get_all"
        :workings="getWorkings"
        :keySearch="keySearchShipment"
      />

      <div class="table-scroll table-scroll__listener" style="margin-left: 5px">
        <table>
          <tr class="fixed_table_85">
            <th rowspan="3">
              <unicon name="check" fill="royalblue" />
            </th>
            <th rowspan="3">№</th>
            <th rowspan="3">Изображение</th>
            <th rowspan="3">Тип</th>
            <th rowspan="3">Обозначение</th>
            <th rowspan="3">Наименование</th>
            <th rowspan="3">Заказано</th>
            <th rowspan="3">Планируемая отгрузка</th>
            <th colspan="16">Наборы</th>
          </tr>
          <tr class="fixed_table_85-1">
            <th rowspan="2">Надо собрать</th>
            <th rowspan="2">Собрано</th>
            <th colspan="5">Инфо о сборке набора</th>
            <th rowspan="2">Осталось собрать</th>
            <th rowspan="2">На складе</th>
            <th rowspan="2">Передано на сборку</th>
            <th rowspan="2">Осталось передать</th>
            <th colspan="4">Инфо об отгрузки</th>
          </tr>
          <tr class="fixed_table_85-2">
            <th>Кол-во</th>
            <th>№ Заказа</th>
            <th>№ Комплектации</th>
            <th>Сотрудник</th>
            <th>Информация</th>

            <th>Кол-во</th>
            <th>Дата</th>
            <th>ФИО</th>
            <th>Информация</th>
          </tr>
          <tr>
            <th colspan="7">
              <Search
                :placeholder="'Поиск по Артиклу и Наименованию'"
                @unmount="keySearch"
              />
            </th>
            <th colspan="17"></th>
          </tr>
          <tbody v-for="(ass, inx) of getAssembles" :key="ass.id">
            <tr @click="selectObject(ass)" class="td-row">
              <td :rowspan="kitsLength(ass) + 1">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="(e) => toProduction(ass, e.target)"
                  ></p>
                </div>
              </td>
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ returnOffsetInx(inx) }}
              </td>
              <td :rowspan="kitsLength(ass) + 1" class="center">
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
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass.type_izd === 'cbed' ? 'Сб.' : 'Изд.' }}
              </td>
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass.cbed?.articl }}
              </td>
              <!-- Обозначение -->
              <td
                :rowspan="kitsLength(ass) + 1"
                class="center"
                @click="showInformIzdel(ass.cbed)"
              >
                {{ ass.cbed?.name }}
              </td>
              <!-- Наиенование -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
              </td>
              <!-- Заказано -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ returnFirstDate(ass) }}
              </td>
              <!-- Планируемая отгрузка -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ needCollect(ass) }}
              </td>
              <!-- Надо собрать  -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass?.KOLVO_COLLECTED }}
              </td>
              <!-- Собрано -->
            </tr>

            <tr v-for="(kit, inx) of ass.assembly_kits" :key="kit.id">
              <td class="center">{{ kit?.kolvo_collected }}</td>
              <!-- Кол-во -->
              <td class="center">{{ numShipmentsKit(kit) }}</td>
              <!-- № Заказа -->
              <td class="center">
                {{
                  kit?.number_order ||
                  new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                }}
              </td>
              <!-- № Набора -->
              <td class="center">{{ showUserInitial(kit?.responsible_id) }}</td>
              <!-- Сотрудник -->
              <td class="center">
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openDescription(kit?.description)"
                />
              </td>
              <!-- Информация -->

              <td
                class="center"
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
              >
                {{ needCollect(ass) }}
              </td>
              <!-- Осталось собрать -->
              <td
                class="center"
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
              >
                {{ collectedInSclad(ass) }}
              </td>
              <!-- На складе -->
              <td
                class="center"
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
              >
                {{ ass.KOLVO_SUBMITTED }}
              </td>
              <!-- Передано на сборку -->
              <td
                class="center"
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
              >
                {{ leftSubmitted(ass) }}
              </td>
              <!-- Осталось передать -->

              <td
                class="center"
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
              >
                {{ '-' }}
              </td>
              <!-- Кол-во -->
              <td
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
                class="center"
              >
                {{ '-' }}
              </td>
              <!-- Дата -->
              <td
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
                class="center"
              >
                {{ '-' }}
              </td>
              <!-- ФИО -->
              <td
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
                class="center"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openDescription(kit?.description)"
                />
              </td>
              <!-- Информация -->
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p">
        <button class="btn-small" v-if="routerAssemblyId()">
          <router-link to="/complect_kit/0"> Показать все наборы </router-link>
        </button>
        <button class="btn-small btn-del" @click="uncomplect">
          Разкомплектовать
        </button>
        <button class="btn-small btn-add" @click="start">
          Передать на сборку
        </button>
      </div>
    </div>

    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles.length"
      :key="keyWhenModalGenerateFileOpen"
    />
    <ShipmentsModal
      v-if="shipmentKey"
      :key="shipmentKey"
      :izd="izdForSchipment"
    />
    <DescriptionModal
      v-if="description"
      :key="descriptionKey"
      :parametrs="description"
    />
    <CbedModalInfo
      :id="parametrs_cbed"
      :key="cbedModalKey"
      v-if="parametrs_cbed"
    />
    <ComplectKitModal
      v-if="keyComplectKitModal"
      :key="keyComplectKitModal"
      :arr="toProductionArr"
    />
    <ModalUsersList
      v-if="keyModalUser"
      :key="keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <UncomplectKitModal
      v-if="keyModalUncomplect"
      :key="keyModalUncomplect"
      :arr="toProductionArr"
      @unmount="unmount_uncomplect"
    />

    <Loader v-if="loader" />
  </div>
</template>
<script>
import { showMessage, getReversDate } from '@/js/';
import { random } from 'lodash';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { returnStatus } from '@/js/operation';
import ComplectKitModal from './ComplectKitModal';
import UncomplectKitModal from './UncomplectKitModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import DescriptionModal from '@/UI/DescriptionModal';
import ModalUsersList from '@/components/Users/ModalListUser';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import { handleScroll } from '@/js/pagination';

export default {
  data() {
    return {
      currentPage: 1,
      isAssembleScroll: false,
      serchDataShipment: '',

      currentPageShipments: 1,
      isShipmentsScroll: false,

      izdForSchipment: null,
      shipmentKey: null,
      loader: false,
      keyWhenModalGenerateFileOpen: random(1, 999),
      itemFiles: [],

      span: null,
      type_open: 'open',

      description: '',
      descriptionKey: random(1, 999),

      parametrs_cbed: null,
      cbedModalKey: null,

      count_pagination: 0,

      toProductionArr: [],
      keyComplectKitModal: 0,
      keyModalUser: 0,
      selectUserIndex: 0,
      type_open_user: 'set_for_kits', // filter_responsible
      selectOneAssKit: null,
      kolvo_uncomplit: 1,

      val_status: 'Собрано',
      val_search_str: '',
      val_change_offset: 0,

      sort_kit_count: 'all',
      sort_responsible_id: 0,

      responsible_user: null,
      keyModalUncomplect: null,
    };
  },
  components: {
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    DescriptionModal,
    CbedModalInfo,
    ComplectKitModal,
    ModalUsersList,
    UncomplectKitModal,
  },
  watch: {
    sort_kit_count: async function (newValue, oldValue) {
      if (newValue !== oldValue) {
        this.loader = true;
        this.clearAssemble();
        this.currentPage = 1;
        await this.updateData();
        this.loader = false;
      }
    },
    '$route.params.assembly_id': async function () {
      this.loader = true;
      this.clearAssemble();
      this.currentPage = 1;
      await this.updateData();
      this.loader = false;
    },
  },

  computed: {
    ...mapGetters([
      'getShipments',
      'getAssembles',
      'getWorkings',
      'getUsers',
      'getShipmentsCount',
      'getWorkingsCount',
      'getAssemblesCount',
    ]),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    },
  },

  methods: {
    ...mapActions([
      'fetchAllShipmentsAssemblePagination',
      'fetchGetAssembleKit',
      'fetchAllWorkingsPagination',
      'getOneCbEdField',
      'getAllUsers',
      'fetchUpdateAssembleKitResponsible',
      'fetchAssenblyKitBan',
      'countAssembleKit',
      'fetchAllShipmentsAssemble',
    ]),
    ...mapMutations([
      'filterAssemblByShipments',
      'clearAssemble',
      'clearShipments',
      'clearWorkings',
    ]),
    unmount_uncomplect() {
      this.toProductionArr = [];
      this.selectOneAssKit = null;

      document
        .querySelectorAll('.checkbox_block_select')
        .forEach((e) => e.classList.remove('checkbox_block_select'));
    },
    returnOffsetInx(inx) {
      return inx + this.val_change_offset * 25 + 1;
    },
    moreMinNull(num) {
      return moreMinusNum(num);
    },

    async keySearchShipment(str) {
      this.serchDataShipment = str;
      this.currentPageShipments = 1;
      this.clearShipments();
      this.clearWorkings();
      this.loader = true;
      await this.fetchAllShipmentsAssemblePagination({
        light: true,
        currentPage: this.currentPageShipments,
        searchString: this.serchDataShipment,
      });
      await this.fetchAllWorkingsPagination({
        currentPage: this.currentPageShipments,
        searchString: this.serchDataShipment,
      });
      this.loader = false;
    },

    async unmount_get_all() {
      this.loader = true;
      this.currentPageShipments = 1;
      await this.fetchAllShipmentsAssemblePagination({
        sort: undefined,
        light: true,
        searchString: this.serchDataShipment,
        currentPage: this.currentPageShipments,
      });
      this.loader = false;
    },
    async unmount_user(user) {
      if (this.type_open_user === 'set_for_kits') {
        this.fetchUpdateAssembleKitResponsible({
          id: this.getAssembles[this.selectUserIndex]?.kit?.id,
          user_id: user?.id,
        });
      }
      if (this.type_open_user === 'filter_responsible') {
        this.loader = true;
        this.clearAssemble();
        this.currentPage = 1;
        this.responsible_user = user;
        await this.updateData();
        this.loader = false;
      }
    },
    uncomplectPrepare() {
      if (!this.toProductionArr.length) {
        this.selectOneAssKit = null;
        this.kolvo_uncomplit = 0;
        return false;
      }

      this.selectOneAssKit =
        this.toProductionArr[this.toProductionArr.length - 1];
    },
    toProduction(ass, e = null) {
      if (e) {
        if (e.classList.contains('checkbox_block_select')) {
          this.span = null;
          e.classList.remove('checkbox_block_select');
        } else e.classList.add('checkbox_block_select');
      }

      let check = true;
      // Проверяем на дублирование
      for (const izdd of this.toProductionArr) {
        if (izdd?.id == ass?.id) {
          this.toProductionArr = this.toProductionArr.filter(
            (iz) => iz.id != ass.id,
          );
          check = false;
        }
      }
      if (check) {
        const [kit] = ass.assembly_kits;
        ass.kit = kit;

        this.selectOneAssKit = ass;
        ass.kolvo_uncomplit = ass?.kit?.kolvo_collected;
        this.toProductionArr.push(ass);
      }

      this.uncomplectPrepare();
    },
    showUserInitial(user_id) {
      if (!user_id) return 'Не выбран';
      for (const item of this.getUsers) {
        if (item.id == user_id) return item.login;
      }

      return 'Не выбран';
    },
    toSetOrders(shipments) {
      if (shipments.cbeds && shipments.cbeds.length)
        this.filterAssemblByShipments(shipments.cbeds);
    },
    start() {
      if (!this.selectOneAssKit) return showMessage('', 'Выберите набор', 'i');
      this.keyComplectKitModal = random(1, 999);
    },
    /**
     * set_for_kits - Для выбора исполнителя для набора, передается с индексом
     * filter_responsible - пользователь по которому будут отсортированы наборы
     */
    selectUser(type_open = 'set_for_kits', inx = null) {
      if (type_open === 'set_for_kits') this.selectUserIndex = inx;

      this.type_open_user = type_open;
      this.keyModalUser = random(1, 999);
    },
    getReversDate(str) {
      if (!str) return '';
      const dt = getReversDate(str);
      return dt.date;
    },
    precentWorks(ass) {
      return ass.precentCreated + '%';
    },
    toSetOrdersAss(work) {
      if (!work.assemble || !work.assemble.length) return false;
      const arr = [];
      for (const item of work.assemble) {
        if (item.cbed) arr.push(item.cbed);
      }
      this.filterAssemblByShipments(arr);
    },
    returnFirstDate(ass) {
      const { shipments } = ass?.cbed;

      return shipments && shipments.length ? shipments[0].date_shipments : '-';
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async returnShipmentsDateModal(izd, type) {
      if (!izd.id) return false;

      this.izdForSchipment = { izd, type };
      this.shipmentKey = random(1, 999);
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    openDescription(description) {
      this.description = description;
      this.descriptionKey = random(1, 999);
    },
    showInformIzdel(cbed) {
      if (!cbed || !cbed.id)
        return showMessage('', 'Ошибка при открытии подробной информации', 'w');
      this.parametrs_cbed = cbed.id;
      this.cbedModalKey = random(1, 999);
    },
    async openDocuments(ass) {
      if (!ass?.cbed) return false;
      if (ass.type_izd !== 'cbed') return false;

      const cb =
        ass.type_izd == 'prod'
          ? await this.getAllProductById(ass.cbed.id)
          : await this.getOneCbEdField({
              fields: 'documents',
              id: ass.cbed.id,
            });

      if (cb.documents && cb.documents.length) {
        this.keyWhenModalGenerateFileOpen = random(1, 999);
        this.itemFiles = cb.documents;
      } else showMessage('', 'Документов нет', 'w');
    },
    async keySearch(str) {
      this.val_search_str = str;
      this.clearAssemble();
      this.currentPage = 1;
      await this.updateData();
    },
    async uncomplect() {
      if (!this.toProductionArr.length)
        return showMessage('', 'Выберите скомплектованный набор', 'w');

      this.keyModalUncomplect = random(1, 999);
    },
    async unmount_pagination(el) {
      this.loader = true;
      this.val_change_offset = el;
      this.clearAssemble();
      this.currentPage = 1;
      await this.updateData();
      this.loader = false;
    },
    routerAssemblyId() {
      return parseInt(this.$route.params.assembly_id);
    },

    async updateData() {
      this.loader = true;

      await this.fetchGetAssembleKit({
        currentPage: this.currentPage,
        offset: 0,
        status: this.val_status,
        search_str: this.val_search_str,
        sort_kit_count: this.sort_kit_count,
        responsible_id: this.responsible_user?.id,
        assembly_id: this.routerAssemblyId(),
      });

      this.new_request_for_table = random(1, 999);
      this.loader = false;
    },

    cuteObjectName(name) {
      if (!name) return '';

      if (name.length > 30) return name.substring(0, 30) + '...';

      return name;
    },
    selectObject(ass) {
      console.log(ass);
    },
    needCollect({ KOLVO_COLLECTED, kolvo_shipments, kolvo_create }) {
      const actualShipments = moreMinusNum(kolvo_shipments - kolvo_create);
      const actualCollected = moreMinusNum(KOLVO_COLLECTED - kolvo_create);
      return moreMinusNum(actualShipments - actualCollected);
    },
    collectedInSclad({ KOLVO_COLLECTED, KOLVO_SUBMITTED }) {
      return moreMinusNum(KOLVO_COLLECTED - KOLVO_SUBMITTED);
    },
    firstKits({ assembly_kits }) {
      const [kit] = assembly_kits;
      return kit;
    },
    leftSubmitted({ KOLVO_SUBMITTED, KOLVO_COLLECTED }) {
      const left_submited = moreMinusNum(KOLVO_COLLECTED - KOLVO_SUBMITTED);
      return left_submited;
    },
    kitsLength(ass) {
      return ass.assembly_kits?.length || 0;
    },
    numShipmentsKit({ shipments }) {
      if (!shipments?.length) return '-';
      return shipments.map((el) => el.number_order).join(', ');
    },

    async paginationFetch() {
      this.currentPageShipments++;
      const res = await this.fetchAllShipmentsAssemblePagination({
        searchString: this.serchDataShipment,
        light: true,
        currentPage: this.currentPageShipments,
      });
      await this.fetchAllWorkingsPagination({
        searchString: this.serchDataShipment,
        currentPage: this.currentPageShipments,
      });
      return res;
    },
    changeScrollShipments(parametr) {
      this.isShipmentsScroll = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.getShipmentsCount + this.getWorkingsCount,
        this.getShipments.length + this.getWorkings.length,
        this.changeScrollShipments,
        this.isShipmentsScroll,
        '.shipment_container',
        this.$el,
      );
    },

    async paginationAssembleFetch() {
      this.currentPage++;
      const res = await this.updateData();
      return res;
    },
    changeScrollAssemble(parametr) {
      this.isAssembleScroll = parametr;
    },
    callPaginationAssmeble(event) {
      handleScroll(
        event,
        this.paginationAssembleFetch,
        this.getAssemblesCount,
        this.getAssembles.length,
        this.changeScrollAssemble,
        this.isAssembleScroll,
        '.table-scroll__listener',
        this.$el,
      );
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchAllShipmentsAssemblePagination({
      searchString: this.serchDataShipment,
      light: true,
      currentPage: this.currentPageShipments,
    });
    this.clearAssemble();
    this.currentPage = 1;
    await this.updateData();

    await this.getAllUsers({ light: true, checked_caсhе: false });
    await this.fetchAllWorkingsPagination({
      searchString: this.serchDataShipment,
      currentPage: this.currentPageShipments,
    });
    this.loader = false;

    const scrollBlock = this.$el.querySelector('.shipment_container');
    scrollBlock.addEventListener('scroll', this.callPagination);
    this.$el
      .querySelector('.table-scroll__listener')
      .addEventListener('scroll', this.callPaginationAssmeble);
  },
  beforeDestroy() {
    const scrollBlock = this.$el.querySelector('.shipment_container');
    scrollBlock.removeEventListener('scroll', this.callPagination);

    this.$el
      .querySelector('.table-scroll__listener')
      .removeEventListener('scroll', this.callPaginationAssmeble);
  },
};
</script>
<style scoped>
.fixed_table_85-1,
.fixed_table_85-2,
.fixed_table_85 {
  height: 100%;
  position: sticky;
  background: #b6b6b6;
}

.fixed_table_85 {
  top: 0;
}

.fixed_table_85-1 {
  top: 30px;
}

.fixed_table_85-2 {
  top: 60px;
}

.table-scroll__listener {
  overflow: scroll;
  height: 75vh;
}

.btn-control input {
  width: 50px;
}
.btn-control {
  align-items: center;
}
.block {
  display: flex;
  align-items: center;
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}
.filter-resp-body {
  display: flex;
  flex-direction: column;
}
.filter-resp-body span {
  padding-left: 20px;
}
.filter-resp {
  display: flex;
  align-items: center;
}
.filter-resp > img {
  margin-left: 5px;
}
</style>
