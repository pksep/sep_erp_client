<template>
  <div data-testid="ComplectKit-Container">
    <h3 data-testid="ComplectKit-Title-ComplectationCollection">
      Скомплектованные наборы
    </h3>
    <div class="block" data-testid="ComplectKit-Block-Filter">
      <strong
        style="margin-left: 20px"
        data-testid="ComplectKit-SortSelect-Title"
        >Фильтрация по наборам:</strong
      >
      <select
        data-testid="ComplectKit-SortSelect-KitCount"
        class="btn-small select-small"
        v-model="state.sortKitCount"
      >
        <option value="all">Все</option>
        <option value="no_transfer">Не переданы на производство</option>
        <option value="no_ship">Не отгружены полностью</option>
      </select>
      <div class="filter-resp-body" data-testid="ComplectKit-FilterLabel-Body">
        <div class="filter-resp" data-testid="ComplectKit-FilterLabel-Response">
          <strong
            data-testid="ComplectKit-FilterLabel-Assemblers"
            style="margin-left: 20px"
            >Фильтрация по сборщикам:</strong
          >
          <img
            data-testid="ComplectKit-FilterButton-Assemblers"
            src="@/assets/img/link.jpg"
            @click="selectUser('filter_responsible')"
            class="link_img"
            alt="Show"
          />
        </div>
        <span data-testid="ComplectKit-FilterValue-Assemblers">{{
          state.responsible_user?.initial
        }}</span>
      </div>
      <div class="filter-resp-body" data-testid="ComplectKit-FilterLabel-Body2">
        <div
          class="filter-resp"
          data-testid="ComplectKit-FilterLabel-Response2"
        >
          <strong
            data-testid="ComplectKit-FilterLabel-ClearFilters"
            style="margin-left: 20px"
            >Сбросить все фильтры:</strong
          >
          <img
            data-testid="ComplectKit-FilterButton-ClearFiltersIcon"
            src="@/assets/img/link.jpg"
            @click="clearAssembleFilters"
            class="link_img"
            alt="Clear filters"
          />
        </div>
      </div>
    </div>
    <div
      style="margin-top: 20px; display: flex; gap: 10px; align-items: center"
      data-testid="ComplectKit-SelectList-Shipments"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="ComplectKit-SelectList-ShipmentsShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="ComplectKit-SelectList-ClearFilters"
      >
        Сбросить все фильтры
      </button>
      <button
        :class="{ 'btn-small': true, 'btn-del': true }"
        @click="showDesactiveKits"
        :disabled="!Boolean(state.disactiveCount)"
        data-testid="ComplectKit-SelectList-Disactive"
      >
        Измененные наборы ({{ state.disactiveCount }})
      </button>
    </div>
    <div class="table_block" data-testid="ComplectKit-SelectList-TableBlock">
      <ShipmentList
        v-if="state.isShowShipments"
        data-testid="ComplectKit-ShipmentList-Main"
        ref="shipmentListRef"
        :models-include="[ModuleInclude.product, ModuleInclude.cbed]"
        @unmount_set_work="toSetOrdersAss"
        @unmount_set="toSetOrders"
        @update_data="clearAllKomplect"
        @clear_sets="clearAssembleFilters"
      />

      <div
        class="table-scroll table-scroll__listener"
        data-testid="ComplectKit-TableScroll"
      >
        <table data-testid="ComplectKit-Table-Main">
          <thead data-testid="ComplectKit-Table-Head">
            <tr class="fixed_table_85" data-testid="ComplectKit-Table-HeadRow">
              <th data-testid="ComplectKit-TableHeader-Check" rowspan="3">
                <unicon name="check" fill="royalblue" />
              </th>
              <th data-testid="ComplectKit-TableHeader-Number" rowspan="3">
                №
              </th>
              <th data-testid="ComplectKit-TableHeader-Image" rowspan="3">
                Изображение
              </th>
              <th data-testid="ComplectKit-TableHeader-Type" rowspan="3">
                Тип
              </th>
              <th data-testid="ComplectKit-TableHeader-Designation" rowspan="3">
                Обозначение
              </th>
              <th data-testid="ComplectKit-TableHeader-Name" rowspan="3">
                Наименование
              </th>
              <th data-testid="ComplectKit-TableHeader-Ordered" rowspan="3">
                Заказано
              </th>
              <th data-testid="ComplectKit-TableHeader-DueDate" rowspan="3">
                Дата по срочности
              </th>
              <th
                data-testid="ComplectKit-TableHeader-PlannedShipmentDate"
                rowspan="3"
              >
                Дата план. отгрузки
              </th>
              <th data-testid="ComplectKit-TableHeader-Kits" colspan="17">
                Наборы
              </th>
            </tr>
            <tr
              data-testid="ComplectKit-TableHeadRow-Kits"
              class="fixed_table_85-1"
            >
              <th data-testid="ComplectKit-TableHeader-Assembled" rowspan="2">
                Собрано
              </th>
              <th
                data-testid="ComplectKit-TableHeader-AssemblyInfo"
                colspan="5"
              >
                Инфо о сборке набора
              </th>
              <th
                data-testid="ComplectKit-TableHeader-RemainingToAssemble"
                rowspan="2"
              >
                Осталось собрать
              </th>
              <th data-testid="ComplectKit-TableHeader-InStock" rowspan="2">
                На складе
              </th>
              <th
                data-testid="ComplectKit-TableHeader-TransferredToAssembly"
                rowspan="2"
              >
                Передано на сборку
              </th>
              <th
                data-testid="ComplectKit-TableHeader-RemainingToTransfer"
                rowspan="2"
              >
                Осталось передать
              </th>
              <th
                data-testid="ComplectKit-TableHeader-ShippingInfo"
                rowspan="2"
                colspan="4"
              >
                Инфо об отгрузке
              </th>
            </tr>
            <tr
              class="fixed_table_85-2"
              data-testid="ComplectKit-MovementTable-FixedRow"
            >
              <th data-testid="ComplectKit-MovementTable-QuantityColumn">
                Кол-во
              </th>
              <th data-testid="ComplectKit-MovementTable-OrderNumberColumn">
                № Заказа
              </th>
              <th data-testid="ComplectKit-MovementTable-KitNumberColumn">
                № Комплектации
              </th>
              <th data-testid="ComplectKit-MovementTable-EmployeeColumn">
                Сотрудник
              </th>
              <th data-testid="ComplectKit-MovementTable-InformationColumn">
                Информация
              </th>
            </tr>
            <tr data-testid="ComplectKit-TableHead-SearchRow">
              <th data-testid="ComplectKit-TableHeader-Search" colspan="7">
                <Search
                  :placeholder="'Поиск по артиклу и наименованию'"
                  @unmount="keySearch"
                />
              </th>
              <th colspan="17"></th>
            </tr>
          </thead>
          <tbody :data-testid="`ComplectKit-TableBody-Main`">
            <template v-for="(ass, inx) of state.getAssembles" :key="ass.id">
              <tr
                :data-testid="`ComplectKit-TableBody-Row${ass.id}`"
                class="td-row"
              >
                <td
                  data-testid="ComplectKit-TableCell-Checkbox"
                  :rowspan="kitsLength(ass) + 1"
                >
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="e => toProduction(ass, e.target)"
                    ></p>
                  </div>
                </td>
                <td
                  data-testid="ComplectKit-TableCell-Number"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ returnOffsetInx(inx) }}
                </td>
                <td
                  data-testid="ComplectKit-TableCell-Image"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  <img
                    v-if="ass?.cbed?.ava_path"
                    width="100"
                    height="100"
                    :src="state.pathCDN + ass?.cbed?.ava_path"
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
                  data-testid="ComplectKit-TableCell-Type"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{
                    ass.type_izd === AssemblyTypeIzdEnum.cbed ? 'Сб.' : 'Изд.'
                  }}
                </td>
                <td
                  data-testid="ComplectKit-TableCell-Designation"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ ass.cbed?.designation }}
                </td>
                <!-- Designation -->
                <td
                  data-testid="ComplectKit-TableCell-Name"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                  @click="showInformIzdel(ass)"
                >
                  {{ ass.cbed?.name }}
                  <AlertTriangle
                    v-if="ass?.cbed?.attention"
                    :text="ass?.cbed?.description"
                  />
                  <DiscontinuedIcon v-if="ass.cbed?.discontinued" />
                </td>
                <!-- Name -->
                <td
                  data-testid="ComplectKit-TableCell-Ordered"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
                </td>
                <!-- Ordered -->
                <td
                  data-testid="ComplectKit-TableCell-DueDate"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ returnFirstDate(ass, 'date_by_urgency') }}
                </td>
                <!-- Дата по срочности -->
                <td
                  data-testid="ComplectKit-TableCell-PlannedShipmentDate"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ returnFirstDate(ass, 'date_shipments') }}
                </td>
                <!-- Planned Shipment Date -->
                <td
                  data-testid="ComplectKit-TableCell-Assembled"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  {{ ass?.collected }}
                </td>
                <!-- Assembled -->
              </tr>
              <tr
                :class="{ red_back: !kit.actual_spetificatoin, 'td-row': true }"
                v-for="(kit, inx) of ass.assembly_kits"
                :key="kit.id"
                :data-testid="`ComplectKit-TableRow-Kit${kit.id}`"
                @click="() => selectAssemblyKit(kit)"
              >
                <td data-testid="ComplectKit-TableCell-Quantity" class="center">
                  {{ kit?.kolvo_collected }}
                </td>
                <!-- Quantity -->
                <td
                  data-testid="ComplectKit-TableCell-OrderNumber"
                  class="center"
                >
                  {{ numShipmentsKit(kit) }}
                </td>
                <!-- Order Number -->
                <td
                  data-testid="ComplectKit-TableCell-KitNumber"
                  class="center"
                >
                  {{
                    kit?.number_order ||
                    new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                  }}
                </td>
                <!-- Kit Number -->
                <td data-testid="ComplectKit-TableCell-Employee" class="center">
                  {{ showUserInitial(kit?.responsible_id) }}
                </td>
                <!-- Employee -->
                <td data-testid="ComplectKit-TableCell-Info" class="center">
                  <img
                    src="@/assets/img/link.jpg"
                    class="link_img"
                    alt="Show"
                    @click="openDescription(kit?.description)"
                  />
                </td>
                <!-- Info -->
                <td
                  data-testid="ComplectKit-TableCell-RemainingToAssemble"
                  class="center"
                  v-if="inx === 0"
                  :rowspan="kitsLength(ass) + 1"
                >
                  {{ needCollect(ass) }}
                </td>
                <!-- Remaining To Assemble -->
                <td
                  data-testid="ComplectKit-TableCell-InStock"
                  class="center"
                  v-if="inx === 0"
                  :rowspan="kitsLength(ass) + 1"
                >
                  {{ collectedInSclad(ass) }}
                </td>
                <!-- In Stock -->
                <td
                  data-testid="ComplectKit-TableCell-TransferredToAssembly"
                  class="center"
                  v-if="inx === 0"
                  :rowspan="kitsLength(ass) + 1"
                >
                  {{ ass.submitted }}
                </td>
                <!-- Transferred To Assembly -->
                <td
                  data-testid="ComplectKit-TableCell-RemainingToTransfer"
                  class="center"
                  v-if="inx === 0"
                  :rowspan="kitsLength(ass) + 1"
                >
                  {{ leftSubmitted(ass) }}
                </td>
                <!-- Remaining To Transfer -->
                <td
                  data-testid="ComplectKit-TableCell-ShippingInfo"
                  v-if="inx === 0"
                  :rowspan="kitsLength(ass) + 1"
                  class="center"
                >
                  <img
                    src="@/assets/img/link.jpg"
                    class="link_img"
                    alt="Show"
                    @click="openListWaybillForStock(ass)"
                  />
                </td>
                <!-- Shipping Info -->
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
    <div
      data-testid="ComplectKit-ButtonControl-Main"
      class="container__out-btn-control"
    >
      <div class="btn-control out-btn-control wh_70p" v-if="state.hasAcess">
        <button
          class="btn-small"
          v-if="routerAssemblyId()"
          data-testid="ComplectKit-Button-ShowAllKits"
        >
          <router-link to="/complect_kit/0/null/null">
            Показать все наборы</router-link
          >
        </button>
        <button
          data-testid="ComplectKit-Button-Archive"
          class="btn-small btn-del"
          v-if="state.selectedAssemblyKit?.id"
          @click="banComplect"
        >
          В архив
        </button>
        <button
          data-testid="ComplectKit-Button-Unassemble"
          class="btn-small btn-del"
          @click="uncomplect"
        >
          Разкомплектовать
        </button>

        <button
          data-testid="ComplectKit-Button-TransferToAssembly"
          class="btn-small btn-add"
          @click="start"
        >
          Передать на сборку
        </button>
      </div>
    </div>
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ComplectKit-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :acess="state.hasAcess"
      :data-testid="`ComplectKit-Modal-ShipmentsToProduct${state.idForSchipment}`"
    />
    <ModalDescription
      :open="state.showDescription"
      :parametrs="state.description"
      @unmount-close="state.showDescription = false"
      :data-testid="`ComplectKit-Modal-Description`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      v-if="state.parametrs_cbed"
      @unmount="state.parametrs_cbed = null"
      :data-testid="`ComplectKit-Modal-Cbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`ComplectKit-Modal-Product${state.parametrs_product}`"
    />
    <ModalComplectKit
      :data-testid="`ComplectKit-Modal-ComplectKit${state.keyComplectKitModal}`"
      v-if="state.keyComplectKitModal && state.selectedAssembly"
      :key="state.keyComplectKitModal"
      @unmount="unmountComplect"
      :select-kit="state.selectedAssembly"
    />
    <ModalUsersList
      v-if="state.showModalUser"
      :open-modal="state.showModalUser"
      @close="state.showModalUser = false"
      :users-list="[state.selectUserIndex]"
      :get-one="true"
      @unmount="unmount_user"
      data-testid="ComplectKit-Modal-UsersList"
    />
    <ModalUncomplectKit
      v-if="state.keyModalUncomplect && state.selectedAssembly"
      :key="state.keyModalUncomplect"
      :select-kit="state.selectedAssembly"
      :data-testid="`ComplectKit-Modal-UncomplectKit${state.keyModalUncomplect}`"
      @unmount="unmountUncomplect"
    />
    <ModalListWaybillForStock
      v-if="state.listWaybillKey && state.selectedAssembly?.id"
      :key="state.listWaybillKey"
      :stock_id="state.selectedAssembly.id"
      :stock_type="'assembly'"
      :data-testid="`ComplectKit-Modal-WaybillListForStock${state.selectedAssembly?.id}`"
    />
    <Loader data-testid="ComplectKit-Loader-Main" v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { AssemblyTypeIzdEnum } from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils/';
import { random } from 'lodash';
import {
  moreMinusNum,
  dateToFormat,
  ModuleInclude,
  IzdType
} from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import ModalComplectKit from '@/components/Sclad/Complect/ComplectKit/ModalComplectKit';
import ModalUncomplectKit from '@/components/Sclad/Complect/ComplectKit/ModalUncomplectKit';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalUsersList from '@/components/Users/ModalListUser';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalListWaybillForStock from '@/components/Sclad/Complect/ModalListWaybillForStock';
import { handleScroll } from '@/utils/pagination';
import { useAssembleStore } from '@/stores/assemble';
import {
  computed,
  onMounted,
  reactive,
  onBeforeUnmount,
  nextTick,
  ref,
  watch
} from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const route = useRoute();
const scrollRef = ref(null);

const state = reactive({
  currentPage: 0,
  isAssembleScroll: false,
  cbedsIds: [],
  shipmentId: null,
  productIds: [],
  isShowDeactivate: false,
  disactiveCount: 0,

  idForSchipment: null,
  typeForShipment: null,
  shipmentKey: null,
  loader: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  itemFiles: [],
  showModalUser: false,

  span: null,
  type_open: 'open',

  description: '',

  showDescription: false,
  parametrs_cbed: null,
  cbedModalKey: null,
  parametrs_product: null,
  productModalKey: null,
  toProductionEntity: null,
  keyComplectKitModal: 0,
  keyModalUser: 0,
  selectUserIndex: 0,
  type_open_user: 'set_for_kits', // filter_responsible
  selectedAssembly: null,
  selectedAssemblyKit: null,
  kolvo_uncomplit: 1,

  val_status: 'Собрано',
  searchStr: '',
  val_change_offset: 0,

  sortKitCount: 'all',

  responsible_user: null,
  keyModalUncomplect: null,

  listWaybillKey: null,
  getAssembles: computed(() => assembleStore.getAssembles),
  getUsers: computed(() => usersStore.getUsers),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'completeSets', true)
  ),
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  isShowShipments: false
});

const shipmentListRef = ref(null);

watch(
  () => state.sortKitCount,
  async function (newValue, oldValue) {
    if (newValue !== oldValue) {
      state.loader = true;
      assembleStore.clearAssemble();
      state.searchStr = '';
      state.currentPage = 0;
      state.cbedsIds = [];
      state.shipmentId = null;
      state.productIds = [];
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => route.params.assembly_id,
  async function () {
    state.loader = true;
    assembleStore.clearAssemble();
    state.responsible_user = null;
    state.sortKitCount = 'all';
    state.searchStr = '';
    state.currentPage = 0;
    state.cbedsIds = [];
    state.shipmentId = null;
    state.productIds = [];
    await updateData();
    state.loader = false;
  }
);

const selectAssemblyKit = (kit): void => {
  state.selectedAssemblyKit = kit.actual_spetificatoin ? null : kit;
};

const clearAssembleFilters = async () => {
  assembleStore.clearAssemble();
  state.responsible_user = null;
  state.sortKitCount = 'all';
  state.searchStr = '';
  state.shipmentId = null;
  state.currentPage = 0;
  state.isShowDeactivate = false;
  state.cbedsIds = [];
  state.productIds = [];
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  state.loader = true;
  state.responsible_user = null;
  state.searchStr = '';
  state.shipmentId = null;
  state.productIds = work.product_ids;
  state.cbedsIds = work.cbed_ids;
  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();
  state.loader = false;
};

const toSetOrders = async shipment => {
  state.loader = true;
  state.responsible_user = null;
  state.sortKitCount = 'all';
  state.searchStr = '';
  state.shipmentId = shipment.id;
  state.cbedsIds = shipment.cbed_ids;
  state.productIds = [shipment.product_id];

  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();
  state.loader = false;
};

const unmountUncomplect = async (): Promise<void> => {
  state.selectedAssembly = null;
  state.keyModalUncomplect = null;

  document
    .querySelectorAll('.checkbox_block_select')
    .forEach(e => e.classList.remove('checkbox_block_select'));

  await clearAllKomplect();
};

const unmountComplect = async (): Promise<void> => {
  state.selectedAssembly = null;
  state.keyComplectKitModal = null;

  document
    .querySelectorAll('.checkbox_block_select')
    .forEach(e => e.classList.remove('checkbox_block_select'));

  await clearAllKomplect();
};

const returnOffsetInx = inx => {
  return inx + state.val_change_offset * 25 + 1;
};

const moreMinNull = num => {
  return moreMinusNum(num);
};

const unmount_user = async user => {
  if (state.type_open_user === 'set_for_kits') {
    assembleStore.fetchUpdateAssembleKitResponsible({
      id: state.getAssembles[state.selectUserIndex]?.kit?.id,
      userId: user?.id
    });
  }
  if (state.type_open_user === 'filter_responsible') {
    state.loader = true;
    assembleStore.clearAssemble();
    state.currentPage = 0;
    state.sortKitCount = 'all';
    state.searchStr = '';
    state.cbedsIds = [];
    state.shipmentId = null;
    state.productIds = [];
    state.responsible_user = user;
    await updateData();
    state.loader = false;
  }
  state.keyModalUser = null;
};

const toProduction = (ass, e = null) => {
  if (e) {
    if (e.classList.contains('checkbox_block_select')) {
      state.span = null;
      state.selectedAssembly = null;
      e.classList.remove('checkbox_block_select');
    } else {
      state.selectedAssembly = {
        ...ass,
        assembly_kits: ass.assembly_kits.filter(
          assembleKit => assembleKit.actual_spetificatoin
        )
      };
      document
        .querySelectorAll('.checkbox_block_select')
        .forEach(e => e.classList.remove('checkbox_block_select'));
      e.classList.add('checkbox_block_select');
    }
  }
};

const showUserInitial = user_id => {
  if (!user_id) return 'Не выбран';
  for (const item of state.getUsers) {
    if (item.id == user_id) return item.login;
  }

  return 'Не выбран';
};

const start = () => {
  if (!state.selectedAssembly) return showMessage('', 'Выберите набор', 'i');

  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.keyComplectKitModal = random(1, 999);
  else showMessage('', 'Невозможно отправить на сборку выбрнанный набор', 'w');
};

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (type_open = 'set_for_kits', inx = null) => {
  if (type_open === 'set_for_kits') state.selectUserIndex = inx;

  state.type_open_user = type_open;
  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
};

const returnFirstDate = (ass, key: string): string => {
  return ass?.shipment && ass?.shipment?.[key]
    ? dateToFormat(ass?.shipment?.[key])
    : '-';
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const showInformIzdel = ass => {
  const { cbed, type_izd } = ass;

  if (!cbed || !cbed.id)
    return showMessage('', 'Ошибка при открытии подробной информации', 'w');

  if (type_izd === IzdType.cbed) {
    state.parametrs_cbed = cbed.id;
    state.cbedModalKey = random(1, 999);
  } else if (type_izd === IzdType.product) {
    state.parametrs_product = cbed.id;
    state.productModalKey = random(1, 999);
  }
};

const keySearch = async str => {
  state.loader = true;
  state.searchStr = str;
  state.currentPage = 0;
  state.sortKitCount = 'all';
  state.shipmentId = null;
  state.cbedsIds = [];
  state.productIds = [];
  state.responsible_user = null;
  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();
  state.loader = false;
};

const uncomplect = async () => {
  if (!state.selectedAssembly)
    return showMessage('', 'Выберите скомплектованный набор', 'w');
  const activeKits = state.selectedAssembly.assembly_kits.filter(
    assembleKit => assembleKit.actual_spetificatoin
  );
  if (activeKits.length) state.keyModalUncomplect = random(1, 999);
  else showMessage('', 'Невозможно раскомплектовать выбрнанный набор', 'w');
};

const banComplect = async () => {
  if (!state.selectedAssemblyKit?.id)
    return showMessage('', 'Выберите неактивный скомплектованный набор', 'w');

  state.loader = true;
  await assembleStore.fetchAssemblyKitBan(state.selectedAssemblyKit?.id);
  await keySearch('');
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits('all');
  state.loader = false;
};

const routerAssemblyId = () => {
  return Number(route.params.assembly_id);
};

const updateData = async () => {
  state.loader = true;

  await assembleStore.fetchGetAssembleKit({
    currentPage: state.currentPage,
    offset: 0,
    status: state.val_status,
    childId: Number(route.params?.childId)
      ? Number(route.params?.childId)
      : null,
    childType: route.params?.childType || null,
    searchStr: state.searchStr,
    shipmentId: state.shipmentId,
    sortKitCount: state.sortKitCount,
    responsibleId: state.responsible_user?.id,
    assemblyId: routerAssemblyId(),
    cbedsIds: state.cbedsIds,
    productIds: state.productIds,
    isShowDeactivate: state.isShowDeactivate
  });

  state.loader = false;
};

const needCollect = ({ collected, kolvo_shipments, kolvo_create }): number =>
  moreMinusNum(kolvo_shipments - kolvo_create - collected);

const collectedInSclad = ({ collected, submitted }): number =>
  moreMinusNum(collected - submitted);

const leftSubmitted = ({ submitted, collected }): number =>
  moreMinusNum(collected - submitted);

const kitsLength = ass => ass.assembly_kits?.length || 0;

const numShipmentsKit = ({ shipments }) => {
  if (!shipments?.length) return '-';
  return shipments.map(el => el.number_order).join(', ');
};

const openListWaybillForStock = assembly => {
  state.selectedAssembly = {
    ...assembly,
    assembly_kits: assembly.assembly_kits.filter(
      assembleKit => assembleKit.actual_spetificatoin
    )
  };
  state.listWaybillKey = random(1, 999);
};

const paginationAssembleFetch = async () => {
  if (state.getAssembles?.length) {
    state.currentPage++;
    const res = await updateData();
    return res;
  }
};

const callPaginationAssmeble = event => {
  handleScroll({
    event,
    fetchFunction: paginationAssembleFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.table-scroll__listener'
  });
};

const clearAllKomplect = async () => {
  state.loader = true;
  state.searchStr = '';
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.isShowDeactivate = false;
  await updateData();

  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllKomplect();
  await clearAssembleFilters();
};

const showDesactiveKits = async (): Promise<void> => {
  state.loader = true;
  state.searchStr = '';
  assembleStore.clearAssemble();
  state.currentPage = 0;
  state.isShowDeactivate = true;
  await updateData();
  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  state.disactiveCount = await assembleStore.fetchСountDisactiveKits('all');

  assembleStore.clearAssemble();
  state.currentPage = 0;
  await updateData();

  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });

  state.loader = false;
  scrollRef.value = document.querySelector('.table-scroll__listener');

  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPaginationAssmeble);
    }
  });
});

onBeforeUnmount(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPaginationAssmeble);
    }
  });
});
</script>
<style scoped>
.table_block {
  gap: 5px;
}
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

.red_back {
  background-color: #ee09428f;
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
