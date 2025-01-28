<template>
  <div>
    <h3>Скомплектованные наборы</h3>
    <div class="block">
      <strong style="margin-left: 20px">Фильтрация по наборам:</strong>
      <select class="btn-small select-small" v-model="state.sort_kit_count">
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
        <span>{{ state.responsible_user?.initial }}</span>
      </div>
      <div class="filter-resp-body">
        <div class="filter-resp">
          <strong style="margin-left: 20px">Сбросить все фильтры:</strong>
          <img
            src="@/assets/img/link.jpg"
            @click="clearAssembleFilters"
            class="link_img"
            atl="очистить фильтры"
          />
        </div>
      </div>
    </div>
    <div style="margin-top: 20px; display: flex; gap: 10px">
      <button
        style="width: 162px; font-size: 11px"
        @click="state.is_show_shipments = !state.is_show_shipments"
      >
        {{ state.is_show_shipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div class="table_block">
      <ShipmentList
        v-if="state.is_show_shipments"
        ref="shipmentListRef"
        :modelsInclude="[ModuleInclude.product, ModuleInclude.cbed]"
        @unmount_set_work="toSetOrdersAss"
        @unmount_set="toSetOrders"
        @update_data="clearAllKomplect"
        @clear_sets="clearAssembleFilters"
      />

      <div class="table-scroll table-scroll__listener">
        <table>
          <thead>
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
              <th rowspan="3">Дата по срочности</th>
              <th rowspan="3">Дата план. отгрузки</th>
              <th colspan="17">Наборы</th>
            </tr>
            <tr class="fixed_table_85-1">
              <th rowspan="2">Надо собрать</th>
              <th rowspan="2">Собрано</th>
              <th colspan="6">Инфо о сборке набора</th>

              <th rowspan="2">Осталось собрать</th>
              <th rowspan="2">На складе</th>
              <th rowspan="2">Передано на сборку</th>
              <th rowspan="2">Осталось передать</th>
              <th rowspan="2" colspan="4">Инфо об отгрузке</th>
            </tr>
            <tr class="fixed_table_85-2">
              <th>Кол-во</th>
              <th>№ Заказа</th>
              <th>№ Комплектации</th>
              <th>Сотрудник</th>
              <th>Информация</th>
              <th>Отгружено по набору</th>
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
          </thead>
          <tbody v-for="(ass, inx) of state.getAssembles" :key="ass.id">
            <tr @click="selectObject(ass)" class="td-row">
              <td :rowspan="kitsLength(ass) + 1">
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
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ returnOffsetInx(inx) }}
              </td>
              <td :rowspan="kitsLength(ass) + 1" class="center">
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
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass.type_izd === AssemblyTypeIzdEnum.cbed ? 'Сб.' : 'Изд.' }}
              </td>
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass.cbed?.designation }}
              </td>
              <!-- Обозначение -->
              <td
                :rowspan="kitsLength(ass) + 1"
                class="center"
                @click="showInformIzdel(ass)"
              >
                {{ ass.cbed?.name }}
              </td>
              <!-- Наиенование -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ moreMinNull(ass.kolvo_shipments - ass.kolvo_create) }}
              </td>
              <!-- Заказано -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ returnFirstDate(ass, 'date_by_urgency') }}
              </td>
              <!-- Дата по срочности -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ returnFirstDate(ass, 'date_shipments') }}
              </td>
              <!-- Дата план. отгрузки -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ needCollect(ass) }}
              </td>
              <!-- Надо собрать  -->
              <td :rowspan="kitsLength(ass) + 1" class="center">
                {{ ass?.collected }}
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
              <td class="center">{{ kit.quantity_received }}</td>
              <!-- Отгружено по набору -->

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
                {{ ass.submitted }}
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
                v-if="inx === 0"
                :rowspan="kitsLength(ass) + 1"
                class="center"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                  @click="openListWaybillForStock(ass)"
                />
              </td>
              <!-- Информация -->
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="container__out-btn-control">
      <div class="btn-control out-btn-control wh_70p" v-if="state.hasAcess">
        <button class="btn-small" v-if="routerAssemblyId()">
          <router-link to="/complect_kit/0"> Показать все наборы</router-link>
        </button>
        <button class="btn-small btn-del" @click="uncomplect">
          Разкомплектовать
        </button>
        <button class="btn-small btn-add" @click="start">
          Передать на сборку
        </button>
      </div>
    </div>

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
    <ModalDescription
      v-if="state.description"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
    <ModalComplectKit
      v-if="state.keyComplectKitModal"
      :key="state.keyComplectKitModal"
      :arr="state.toProductionArr"
    />
    <ModalUsersList
      v-if="state.keyModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="unmount_user"
    />
    <ModalUncomplectKit
      v-if="state.keyModalUncomplect"
      :key="state.keyModalUncomplect"
      :arr="state.toProductionArr"
      @unmount="unmount_uncomplect"
    />
    <ModalListWaybillForStock
      v-if="state.listWaybillKey && state.selectOneAssKit?.id"
      :key="state.listWaybillKey"
      :stock_id="state.selectOneAssKit.id"
      :stock_type="'assembly'"
    />

    <Loader v-if="state.loader" />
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
import ModalDescription from '@/UI/ModalDescription';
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

const usersStore = useUsersStore();
const assembleStore = useAssembleStore();
const authStore = useAuthStore();
const route = useRoute();
const scrollRef = ref(null);

const state = reactive({
  currentPage: 1,
  isAssembleScroll: false,
  cbedsIds: [],
  productIds: [],

  idForSchipment: null,
  typeForShipment: null,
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
  parametrs_product: null,
  productModalKey: null,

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
  is_show_shipments: false
});

const shipmentListRef = ref(null);

watch(
  () => state.sort_kit_count,
  async function (newValue, oldValue) {
    if (newValue !== oldValue) {
      state.loader = true;
      assembleStore.clearAssemble();
      state.val_search_str = '';
      state.currentPage = 1;
      state.cbedsIds = [];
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
    state.sort_kit_count = 'all';
    state.val_search_str = '';
    state.currentPage = 1;
    state.cbedsIds = [];
    state.productIds = [];
    await updateData();
    state.loader = false;
  }
);

const clearAssembleFilters = async () => {
  assembleStore.clearAssemble();
  state.responsible_user = null;
  state.sort_kit_count = 'all';
  state.val_search_str = '';
  state.currentPage = 1;
  state.cbedsIds = [];
  state.productIds = [];
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  state.loader = true;
  state.responsible_user = null;
  state.val_search_str = '';
  state.productIds = work.product_ids;
  state.cbedsIds = work.cbed_ids;
  assembleStore.clearAssemble();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const toSetOrders = async shipments => {
  state.loader = true;
  state.responsible_user = null;
  state.sort_kit_count = 'all';
  state.val_search_str = '';
  state.cbedsIds = shipments.cbed_ids;
  state.productIds = [shipments.product_id];

  assembleStore.clearAssemble();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const unmount_uncomplect = () => {
  state.toProductionArr = [];
  state.selectOneAssKit = null;

  document
    .querySelectorAll('.checkbox_block_select')
    .forEach(e => e.classList.remove('checkbox_block_select'));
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
      user_id: user?.id
    });
  }
  if (state.type_open_user === 'filter_responsible') {
    state.loader = true;
    assembleStore.clearAssemble();
    state.currentPage = 1;
    state.sort_kit_count = 'all';
    state.val_search_str = '';
    state.cbedsIds = [];
    state.productIds = [];
    state.responsible_user = user;
    await updateData();
    state.loader = false;
  }
};

const uncomplectPrepare = () => {
  if (!state.toProductionArr.length) {
    state.selectOneAssKit = null;
    state.kolvo_uncomplit = 0;
    return false;
  }

  state.selectOneAssKit =
    state.toProductionArr[state.toProductionArr.length - 1];
};

const toProduction = (ass, e = null) => {
  if (e) {
    if (e.classList.contains('checkbox_block_select')) {
      state.span = null;
      e.classList.remove('checkbox_block_select');
    } else e.classList.add('checkbox_block_select');
  }

  let check = true;
  // Проверяем на дублирование
  for (const izdd of state.toProductionArr) {
    if (izdd?.id == ass?.id) {
      state.toProductionArr = state.toProductionArr.filter(
        iz => iz.id != ass.id
      );
      check = false;
    }
  }
  if (check) {
    const [kit] = ass.assembly_kits;
    ass.kit = kit;

    state.selectOneAssKit = ass;
    ass.kolvo_uncomplit = ass?.kit?.kolvo_collected;
    state.toProductionArr.push(ass);
  }

  uncomplectPrepare();
};

const showUserInitial = user_id => {
  if (!user_id) return 'Не выбран';
  for (const item of state.getUsers) {
    if (item.id == user_id) return item.login;
  }

  return 'Не выбран';
};

const start = () => {
  if (!state.selectOneAssKit) return showMessage('', 'Выберите набор', 'i');
  state.keyComplectKitModal = random(1, 999);
};

/**
 * set_for_kits - Для выбора исполнителя для набора, передается с индексом
 * filter_responsible - пользователь по которому будут отсортированы наборы
 */
const selectUser = (type_open = 'set_for_kits', inx = null) => {
  if (type_open === 'set_for_kits') state.selectUserIndex = inx;

  state.type_open_user = type_open;
  state.keyModalUser = random(1, 999);
};

const returnFirstDate = (ass, key: string): string => {
  const { shipments } = ass?.cbed;

  return shipments && shipments.length && shipments[0]?.[key]
    ? dateToFormat(shipments[0][key])
    : '-';
};

const openDescription = description => {
  state.description = description;
  state.descriptionKey = random(1, 999);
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
  state.val_search_str = str;
  state.currentPage = 1;
  state.sort_kit_count = 'all';
  state.cbedsIds = [];
  state.productIds = [];
  state.responsible_user = null;
  assembleStore.clearAssemble();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const uncomplect = async () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Выберите скомплектованный набор', 'w');

  state.keyModalUncomplect = random(1, 999);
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
    search_str: state.val_search_str,
    sort_kit_count: state.sort_kit_count,
    responsible_id: state.responsible_user?.id,
    assembly_id: routerAssemblyId(),
    cbeds_ids: state.cbedsIds,
    product_ids: state.productIds
  });

  state.loader = false;
};

const selectObject = ass => {
  console.log(ass);
};

const needCollect = ({ collected, kolvo_shipments, kolvo_create }) => {
  const actualShipments = moreMinusNum(kolvo_shipments - kolvo_create);
  const actualCollected = moreMinusNum(collected - kolvo_create);
  return moreMinusNum(actualShipments - actualCollected);
};

const collectedInSclad = ({ collected, submitted }) => {
  return moreMinusNum(collected - submitted);
};

const leftSubmitted = ({ submitted, collected }) => {
  const left_submited = moreMinusNum(collected - submitted);
  return left_submited;
};

const kitsLength = ass => {
  return ass.assembly_kits?.length || 0;
};

const numShipmentsKit = ({ shipments }) => {
  if (!shipments?.length) return '-';
  return shipments.map(el => el.number_order).join(', ');
};

const openListWaybillForStock = assembly => {
  state.selectOneAssKit = assembly;
  state.listWaybillKey = random(1, 999);
};

const paginationAssembleFetch = async () => {
  state.currentPage++;
  const res = await updateData();
  return res;
};

const callPaginationAssmeble = event => {
  handleScroll({
    event,
    fetchFunction: paginationAssembleFetch,
    filesCount: state.getAssemblesCount,
    allFilesLength: state.getAssembles.length,
    state: state,
    scrollElement: '.table-scroll__listener',
    el: document
  });
};

const clearAllKomplect = async () => {
  state.loader = true;
  state.val_search_str = '';
  assembleStore.clearAssemble();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllKomplect();
  await clearAssembleFilters();
};

onMounted(async () => {
  state.loader = true;

  assembleStore.clearAssemble();
  state.currentPage = 1;
  await updateData();

  await usersStore.getAllUsers({
    light: true,
    checked_caсhе: false,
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
