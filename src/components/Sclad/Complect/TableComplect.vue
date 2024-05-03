<template>
  <div class="table_block">
    <ShipmentList
      @unmount_set="toUnmountSetOrders"
      @unmount_set_work="toUnmountSetOrdersAss"
      @clear_sets="clearSets"
      @update_data="clearFetchAssemble"
      :modelsInclude="modelsInclude"
      ref="shipmentListRef"
    />

    <div class="table-scroll table-scroll__listener" style="margin-left: 5px">
      <table>
        <tr class="fixed_table_85">
          <th>№</th>
          <th>Изображение</th>
          <th>Обозначение</th>
          <th>Наименование</th>
          <th>Заказано</th>
          <th>Срок отгрузки</th>
          <th>Заказы</th>
          <th>Операции</th>
          <th>Статус</th>
          <th>Дефициты</th>
          <th>Ур. готовности к комплектации</th>
          <th>Сделано, шт</th>
          <th>Осталось, шт</th>
          <th>Дата исполнения</th>
          <th>Кол-во собрано</th>
          <th>Исполнитель</th>
          <th>Примечание</th>
        </tr>
        <tr>
          <th colspan="4">
            <Search
              :placeholder="'Поиск по Артиклу и Наименованию'"
              @unmount="keySearch"
            />
          </th>
          <th colspan="13"></th>
        </tr>
        <tbody v-for="(ass, inx) of getAssembles" :key="ass">
          <tr @click="e => setTr(ass, e.target.parentElement)" class="td-row">
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              {{ inx + 1 }}
            </td>
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
              @dblclick="addWaybill()"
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
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
              @dblclick="addWaybill()"
            >
              {{ ass.cbed.articl }}
            </td>
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
              @dblclick="showInformIzdel(ass.cbed)"
            >
              {{ ass.cbed.name }}
            </td>
            <td
              class="center"
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
            >
              {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
            </td>
            <!-- Заказано -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              {{ returnFirstDate(ass) }}
            </td>
            <!-- Срок отгрузки-->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="returnShipmentsDateModal(ass?.cbed)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Заказы -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
              id="operation"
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
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              :class="returnStatus(ass.status, ass.precentCreated) + ' center'"
            >
              <p class="tooltip">
                {{ ass.status }}
                <small class="tooltiptext">{{ ass.precentCreated }}%</small>
              </p>
            </td>
            <!-- Статус -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="openDeficitForObject(assembly)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <!-- Дефициты -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              {{ precentComplect(ass) }}
            </td>
            <!-- Ур. готовности к комплектации -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              {{ ass?.KOLVO_COLLECTED }}
            </td>
            <!-- Сделано, шт -->
            <td
              :rowspan="
                ass?.assembly_kits?.length ? ass?.assembly_kits?.length + 2 : 1
              "
              class="center"
            >
              {{ leftToDo(ass) }}
            </td>
            <!-- Осталось, шт -->
            <td
              v-if="!ass?.assembly_kits?.length"
              :colspan="5"
              id="th16"
              class="center hover"
            >
              Нет собранных наборов
            </td>
          </tr>
          <tr v-for="kit of ass?.assembly_kits" :key="kit.id">
            <td class="center">
              {{ new Date(kit?.createdAt).toLocaleDateString('ru-RU') }}
            </td>
            <!-- Дата исполнения -->
            <td class="center">{{ kit.kolvo_collected }}</td>
            <!-- Кол-во собрано -->
            <td class="center">{{ getUserById(kit?.responsible_id) }}</td>
            <!-- Исполнитель  {{ getUserById(mark.user_id) }} -->
            <td class="center">
              <img
                src="@/assets/img/link.jpg"
                class="link_img"
                atl="Показать"
                @click="openDescription(kit.description)"
              />
              <!-- Примечание -->
            </td>
            <!-- Дата исполнения -->
          </tr>
        </tbody>
      </table>
    </div>

    <AddWaybill
      v-if="keyAddWaybill && selectedAss?.id"
      :key="keyAddWaybill"
      :type_open="type_open"
      :assemblyId="selectedAss?.id"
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
    />
    <OperationPathModal
      :assemble="ass_props"
      v-if="ass_props"
      :key="keyOperationPathModal"
    />
    <DescriptionModal
      v-if="description"
      :key="descriptionKey"
      :parametrs="description"
    />
    <CbedModalInfo
      :id="parametrs_cbed"
      :key="informModalKey"
      v-if="parametrs_cbed"
    />
    <DeficitForObject
      :assemblyIdProps="selectedAss.id"
      :key="keyDefKomplectObject"
      v-if="selectedAss && keyDefKomplectObject"
    />
    <ProductModalInfo
      :id="parametrs_product"
      :key="informModalKey"
      v-if="parametrs_product"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { random } from 'lodash';
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { moreMinusNum } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import Mixassembly_kits from '@/mixins/kits';
import { returnStatus } from '@/js/operation';
import { statusWorkings } from '@/js/operation';
import DescriptionModal from '@/UI/DescriptionModal';
import OpensFile from '@/components/FileBase/OpenFile';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import { mapGetters, mapActions, mapMutations } from 'vuex';
import AddWaybill from '@/components/Sclad/Complect/AddWaybill';
import ShipmentsModal from '@/components/Sclad/ShipmentsToIzed';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import OperationPathModal from '@/components/Assembly/OperationPathModal';
import DeficitForObject from '@/components/Sclad/Complect/DeficitForObject';
import { handleScroll } from '@/js/pagination';

export default {
  props: {
    type: {
      type: String,
      default: 'all'
    },
    parentType: {
      type: Object,
      default: null
    },
    modelsInclude: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      keyAddWaybill: null,

      parentTypeFromProp: null,
      cbed_ids: [],
      cbed_ids_workers: [],
      product_id: null,
      product_ids: [],

      isScrolling: false,
      assemblesSearchString: '',
      assemblesCurrentPage: 1,

      izdForSchipment: null,
      shipmentKey: null,
      loader: false,
      keyWhenModalGenerateFileOpen: random(1, 999),
      itemFiles: [],

      selectedAss: null,
      span: null,
      type_open: 'open',
      assemblyWorkings: [],

      keyOperationPathModal: false,
      ass_props: null,
      description: '',
      descriptionKey: random(1, 999),

      parametrs_cbed: null,
      informModalKey: null,
      parametrs_product: null,

      keyDefKomplectObject: null,
      statusWorkings: statusWorkings,
      showWaybillModal: false
    };
  },
  mixins: [Mixassembly_kits],
  watch: {
    async parentType(newParentType) {
      this.parentTypeFromProp = newParentType;
      await this.$refs.shipmentListRef.clearFilter();
      this.loader = true;
      await this.updateAssemble();
      this.loader = false;
    }
  },
  components: {
    AddWaybill,
    OpensFile,
    ShipmentList,
    ShipmentsModal,
    OperationPathModal,
    DescriptionModal,
    CbedModalInfo,
    DeficitForObject,
    ProductModalInfo
  },
  computed: {
    ...mapGetters(['getAssembles', 'getUsers', 'getAssemblesCount']),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    }
  },
  methods: {
    ...mapActions([
      'getOneCbEdField',
      'fetchAssemblePlan',
      'getAllProductById'
    ]),
    ...mapMutations(['clearAssemble', 'sortAssemply', 'breackFIlterAssembl']),
    moreMinNull(num) {
      return moreMinusNum(num);
    },
    addWaybill(to = 'add') {
      this.showWaybillModal = true;
      this.keyAddWaybill = random(1, 999);
      this.type_open = to;
    },
    async toUnmountSetOrders(shipments) {
      this.loader = true;
      this.breackFIlterAssembl();
      this.cbed_ids = shipments.cbed_ids;
      this.product_id = shipments.product_id;
      this.cbed_ids_workers = [];
      this.product_ids = [];
      this.clearAssemble();
      this.$emit('unmount_clear_selected_object');
      this.parentTypeFromProp = null;
      await this.updateAssemble();

      this.loader = false;
    },
    clearSets() {
      this.cbed_ids = [];
      this.cbed_ids_workers = [];
      this.product_ids = [];
      this.product_id = null;
      this.assemblesSearchString = '';
      this.assemblesCurrentPage = 1;
      this.clearAssemble();
    },
    precentWorks(ass) {
      return ass.precentCreated + '%';
    },
    async toUnmountSetOrdersAss(work) {
      this.loader = true;
      this.cbed_ids_workers = work.cbed_ids;
      this.product_ids = work.product_ids;
      this.product_id = null;
      this.$emit('unmount_clear_selected_object');
      this.clearAssemble();
      this.parentTypeFromProp = null;
      await this.updateAssemble();
      this.loader = false;
    },
    returnFirstDate(ass) {
      const { shipments } = ass?.cbed;
      return shipments && shipments.length ? shipments[0].date_shipments : '-';
    },
    showOperationLength(obj) {
      return obj?.tech_process?.operations?.length || 0;
    },
    async returnShipmentsDateModal(izd) {
      if (!izd.id) return false;

      this.izdForSchipment = { izd, type: this.selectedAss?.type_izd };
      this.shipmentKey = random(1, 999);
    },
    openOperationPath(ass) {
      if (!ass.tech_process || !ass.tech_process.operations)
        return showMessage('', 'Нет Технологической операции!', 'w');
      this.ass_props = ass;
      this.keyOperationPathModal = random(1, 999);
    },
    returnStatus(status, precent = 0) {
      return returnStatus(status, precent);
    },
    openDescription(description) {
      this.description = description;
      this.descriptionKey = random(1, 999);
    },
    showInformIzdel(cbed) {
      if (!cbed || !cbed?.id)
        return showMessage('', 'Ошибка при открытии подробной информации', 'w');

      if (this.selectedAss.type_izd === 'cbed') this.parametrs_cbed = cbed.id;
      else this.parametrs_product = cbed.id;
      this.informModalKey = random(1, 999);
    },
    async openDocuments(ass) {
      if (!ass?.cbed) return false;
      if (ass.type_izd !== 'cbed') return false;

      const cb =
        ass.type_izd == 'prod'
          ? await this.getAllProductById(ass.cbed.id)
          : await this.getOneCbEdField({
              fields: 'documents',
              id: ass.cbed.id
            });

      if (cb.documents && cb.documents.length) {
        this.keyWhenModalGenerateFileOpen = random(1, 999);
        this.itemFiles = cb.documents;
      } else showMessage('', 'Документов нет', 'w');
    },
    setTr(ass, span) {
      this.span = eSelectSpan(this.span, span);
      this.selectedAss = ass;
    },
    async keySearch(str) {
      this.loader = true;
      await this.$emit('unmount_clear_selected_object');
      await this.$refs.shipmentListRef.clearFilter();
      this.assemblesSearchString = str;
      (this.assemblesCurrentPage = 1), (this.parentTypeFromProp = null);
      this.clearAssemble();
      await this.updateAssemble();
      this.loader = false;
    },

    precentComplect(ass) {
      if (!ass?.KOLVO_COLLECTED) return 0 + '%';

      const result = (ass.KOLVO_COLLECTED / ass.kolvo_shipments) * 100;
      return Math.ceil(result) + '%';
    },
    /**
     * Осталось собрать
     */
    leftToDo({ KOLVO_COLLECTED, kolvo_shipments, kolvo_create }) {
      const actualShipments = moreMinusNum(kolvo_shipments - kolvo_create);
      const actualCollected = moreMinusNum(KOLVO_COLLECTED - kolvo_create);
      return moreMinusNum(actualShipments - actualCollected);
    },
    openDeficitForObject(assembly) {
      this.selectedAss = null;
      this.selectedAss = assembly;
      this.keyDefKomplectObject = random(1, 999);
    },
    getUserById(user_Id) {
      for (const user of this.getUsers) {
        if (user.id == user_Id) return user.login;
      }
      return '-';
    },

    async clearFetchAssemble() {
      this.clearSets();
      await this.updateAssemble();
    },

    async updateAssemble() {
      const isFilterByShipment = this.cbed_ids.length || this.product_id;
      const isFilterByWorkers =
        this.cbed_ids_workers.length || this.product_ids.length;

      await this.fetchAssemblePlan({
        type: this.type,
        page: this.assemblesCurrentPage,
        searchString: this.assemblesSearchString,
        byParent: this.parentTypeFromProp,
        byShipments: isFilterByShipment
          ? {
              cbed_ids: this.cbed_ids,
              product_id: this.product_id
            }
          : null,
        byWorkers: isFilterByWorkers
          ? {
              cbed_ids: this.cbed_ids_workers,
              product_ids: this.product_ids
            }
          : null
      });
    },

    async paginationFetch() {
      this.assemblesCurrentPage++;
      const res = await this.updateAssemble();
      return res;
    },
    changeScroll(parametr) {
      this.isScrolling = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.getAssemblesCount,
        this.getAssembles.length,
        this.changeScroll,
        this.isScrolling,
        '.table-scroll__listener',
        this.$el
      );
    }
  },
  async mounted() {
    this.loader = true;
    this.clearAssemble();
    await this.updateAssemble();
    this.loader = false;

    this.$el
      .querySelector('.table-scroll__listener')
      .addEventListener('scroll', this.callPagination);
  },
  beforeUnmount() {
    this.$el
      .querySelector('.table-scroll__listener')
      .removeEventListener('scroll', this.callPagination);
  }
};
</script>

<style scoped>
.table-scroll__listener {
  overflow-y: scroll;
  max-height: 75vh;
}
.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
