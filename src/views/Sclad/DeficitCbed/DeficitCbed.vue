<template>
  <div>
    <h3>Дефицит Сборочных Едениц</h3>
    <div>
      <div class="block header_block">
        <span>Статусы: </span>
        <div>
          <select class="select-small" v-model="state.selectEnumStatus">
            <option
              v-for="item of state.statusWorkings"
              :key="item"
              :value="item"
            >
              {{ item }}
            </option>
          </select>
        </div>
        <span>Дефициты: </span>
        <div>
          <select class="select-small" v-model="state.selectEnumDeficit">
            <option v-for="item of state.enumDeficit" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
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
        :modelsInclude="[IzdType.cbed]"
        @unmount_set="toSetOrders"
        @update_data="clearAllCbed"
        @unmount_set_work="toSetOrdersAss"
      />
      <div
        class="scroll-table"
        @scroll="callPagination"
        style="margin-left: 4px"
      >
        <table id="defcb_table">
          <tbody class="fixed_table_85">
            <tr>
              <th colspan="8" class="min_width-120">Комплектация сборки</th>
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
              <th rowspan="3" class="min_width-120">
                Норма времени на одну единицу (сборка+изготовл.)
              </th>
              <th rowspan="3" class="min_width-120">
                СВОЕ кол-во(по умолч. равно рекоменд. кол-ву)
              </th>
              <th rowspan="3" class="min_width-120">
                Общая норма времени (сборка+изготовл.)
              </th>
              <th rowspan="3" class="min_width-120">
                Заказано на производстве
              </th>
              <th rowspan="3" class="min_width-120">
                Реальный остаток с учетом планируемых отгрузок и планируемого
                производства
              </th>
              <th rowspan="3" class="min_width-120">Уровень комплектации, %</th>
              <th rowspan="3" class="min_width-120">Статус</th>
              <th rowspan="3" class="min_width-120">Примечание</th>
            </tr>
            <tr>
              <th class="center">№</th>
              <th @click="selectAllItem" style="cursor: pointer">
                <unicon name="check" fill="royalblue" />
              </th>
              <th>Тип</th>
              <th>Обозначение</th>
              <th>Наименование</th>
              <th>Дата по срочности</th>
              <th>Дата план. отгрузки</th>
              <th>Заказы</th>
            </tr>
            <tr>
              <td colspan="2">Поиск:</td>
              <td colspan="6">
                <Search
                  :placeholder="'Поиск СБ по Артиклу и Наименованию'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </tbody>
          <tbody>
            <tr
              v-for="(cbed, inx) of state.allCbed"
              :key="cbed"
              class="td-row"
              @click="setIzdels(cbed)"
            >
              <td class="center">{{ inx + 1 }}</td>
              <td>
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toProduction(cbed, e.target)"
                  ></p>
                </div>
              </td>
              <td class="center">СБ</td>
              <td class="center min_width-120" npo-copy npo-copy-content>
                {{ cbed.designation }}
              </td>
              <td
                class="center min_width-120"
                @dblclick="showInformIzdel(cbed.id)"
                npo-copy
                npo-copy-content
              >
                {{ cbed.name }}
              </td>
              <td class="center">
                {{ returnFirstDate(cbed?.shipment, 'date_by_urgency') }}
              </td>
              <!-- Дата по срочности -->
              <td class="center">
                {{ returnFirstDate(cbed?.shipment, 'date_shipments') }}
              </td>
              <!-- Дата план. отгрузки -->
              <td class="center" @click="returnShipmentsDateModal(cbed)">
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <td class="center min_width-100">{{ cbed.deficit }}</td>
              <!-- Дефицит -->
              <td
                class="center min_width-100"
                @click="openNeedsShipmentsToSclad(cbed)"
              >
                <a class="href">{{ cbed.deficit_by_sclad }} </a>
              </td>
              <!-- Потребность по заказам склада -->
              <td class="center min_width-100">{{ cbed.quantity }}</td>
              <!-- Остаток -->
              <td class="center min_width-100">
                {{ cbed.remainder_after_coming - cbed.min_remaining }}
              </td>
              <!-- С учетом прихода Сб. и Изд. -->
              <td class="center min_width-100">{{ cbed.min_remaining }}</td>
              <!-- Минимальный остаток -->
              <td class="center min_width-100">
                {{ cbed?.min_remaining * 3 }}
              </td>
              <!-- Рекомендуемый остаток -->
              <td class="center min_width-100">
                {{ cbed.parametrs[0].znach || 0 }}
              </td>
              <!-- Норма времени на одну единицу (сборка+изготовл.) -->
              <td
                class="center min_width-100"
                contenteditable="true"
                @keyup="e => alt(e.target)"
              >
                {{ cbed?.my_kolvo || cbed.min_remaining * 3 }}
              </td>
              <td class="center min_width-100">
                {{
                  cbed.parametrs
                    ? Number(cbed.parametrs[0]?.znach) * cbed.shipments_kolvo ||
                      0
                    : ''
                }}
              </td>
              <!-- Общее время выполения на сборку  -->
              <td class="center min_width-100">
                {{ cbed.production_ordered }}
              </td>
              <!-- Заказано на производстве -->
              <td class="center min_width-100">
                {{
                  cbed.production_ordered +
                  cbed.quantity -
                  cbed.deficit_by_sclad
                }}
              </td>
              <!-- Реальный остаток с учетом -->
              <td class="center min_width-100">{{}}</td>
              <td
                v-if="
                  cbed.production_ordered > 0 &&
                  cbed.production_ordered +
                    cbed.quantity -
                    cbed.deficit_by_sclad >=
                    cbed.min_remaining
                "
                class="center min_width-100 success_operation"
              >
                Заказано
              </td>
              <td v-else class="center min_width-100 work_operation">
                Не заказано
              </td>
              <td class="center min_width-100">
                <img
                  src="@/assets/img/link.jpg"
                  @click="openDescription(cbed.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_60p" v-if="state.hasAcess">
            <button class="btn-small" @click="normTimeOperation">
              Норма времени по операциям
            </button>
            <button class="btn-small btn-add" @click="start">
              Запустить в производство
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalStartProduction
      v-if="state.parametrs"
      :key="state.startProductionModalKey"
      :parametrs="state.parametrs"
      :acess="state.hasAcess"
      @unmount="unmount_start_production"
    />
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
    />
    <ModalNormTimeOperation
      v-if="state.showNormTimeOperation"
      :key="state.normTimeOperationKey"
      :izdelie="state.selectIzd"
      :type="'cbed'"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :key="state.cbedModalKey"
      v-if="state.parametrsCbed"
    />
    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :acess="state.hasAcess"
    />
    <ModalNeedShipmentsToSclad
      :id="state.selectIzd?.id"
      :key="state.modalNeedShipKey"
      :type="'cbed'"
      v-if="state.modalNeedShipKey && state.selectIzd"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation';
import ModalNeedShipmentsToSclad from '@/components/Sclad/ModalNeedShipmentsToSclad';
import {
  reactive,
  watch,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  ref
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useCbedStore } from '@/stores/cbed';
import {
  dateToFormat,
  EntityTypes,
  enumDeficit,
  IzdType,
  ModelShipments,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';

const cbedStore = useCbedStore();
const authStore = useAuthStore();

const state = reactive({
  page: 0,
  searchString: '',
  cbedIds: [],
  isAll: false,

  parametrs: null,
  startProductionModalKey: random(1, 888),

  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  toProductionArr: [],
  shipmentKey: null,
  assemblyWorkings: [],

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrsCbed: null,
  cbedModalKey: random(1, 999),

  selectIzd: null,

  loader: false,

  idForSchipment: null,
  typeForShipment: null,

  selectEnumStatus: statusWorkingsDeficit.all,
  selectEnumDeficit: enumDeficit.all,
  statusWorkings: [
    statusWorkingsDeficit.all,
    statusWorkingsDeficit.order,
    statusWorkingsDeficit.notOrder
  ],
  enumDeficit: [
    enumDeficit.all,
    enumDeficit.common,
    enumDeficit.customerOrders
  ],

  modalNeedShipKey: null,
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allCbed: computed(() => cbedStore.allCbed),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'deficitCbed', true)
  ),
  is_show_shipments: false
});

const shipmentListRef = ref(null);

watch(
  () => state.selectEnumStatus,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

watch(
  () => state.selectEnumDeficit,
  async () => {
    clearPaginationData();
    cbedStore.clearAllCbed();
    await updateData();
  }
);

const unmount_start_production = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const keySearch = async (str: string) => {
  clearPaginationData();
  cbedStore.clearAllCbed();
  state.searchString = str;
  state.toProductionArr = [];
  await updateData();
};

const start = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите СБ и заказ', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.cbed
  };
  state.startProductionModalKey = random(1, 999);
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const normTimeOperation = () => {
  if (!state.selectIzd || !state.selectIzd?.id)
    return showMessage('', 'Для начала выберите СБ', 'w');

  state.showNormTimeOperation = true;
  state.normTimeOperationKey = random(1, 999);
};

const returnShipmentsDateModal = async izd => {
  if (!izd.id) return false;
  state.typeForShipment = EntityTypes.cbed;
  state.idForSchipment = izd.id;

  state.shipmentKey = random(1, 999);
};

const toProduction = (izd, e) => {
  e.classList.toggle('checkbox_block_select');
  let check = true;
  for (const izdd of state.toProductionArr) {
    if (izdd.id === izd.id) {
      state.toProductionArr = state.toProductionArr.filter(
        iz => iz.id != izd.id
      );
      check = false;
    }
  }
  if (check) state.toProductionArr.push(izd);
};

const setIzdels = izd => {
  state.selectIzd = izd;
};

const alt = e => {
  if (!state.selectIzd)
    return showMessage(
      '',
      'Для начала выберите Изделие, иначе данные не сохранятся!',
      'w'
    );
  state.selectIzd.my_kolvo = e.innerText;
};

const selectAllItem = async () => {
  if (state.toProductionArr.length < state.allCbed.length) {
    state.isAll = true;
    state.toProductionArr = [];
    state.page = 0;
    cbedStore.clearAllCbed();
    await updateData();
    state.isAll = false;
    state.toProductionArr = state.allCbed;
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.add('checkbox_block_select'));
  } else {
    state.toProductionArr = [];
    document
      .querySelectorAll('#defcb_table .checkbox_block')
      .forEach(el => el.classList.remove('checkbox_block_select'));
  }
};

const showInformIzdel = id => {
  if (!id) return false;
  state.parametrsCbed = id;
  state.cbedModalKey = random(1, 999);
};

const openNeedsShipmentsToSclad = izd => {
  state.selectIzd = izd;
  if (!state.selectIzd?.id) return showMessage('', 'Сборка не выбрана', 'w');

  state.modalNeedShipKey = random(1, 999);
};

const toSetOrders = async shipments => {
  clearPaginationData();
  state.cbedIds = shipments.cbed_ids;
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  clearPaginationData();
  cbedStore.clearAllCbed();
  state.cbedIds = work.cbed_ids;
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await cbedStore.fetchDeficit({
    stautsWorking: state.selectEnumStatus,
    statusDeficit: state.selectEnumDeficit,
    cbedIds: state.cbedIds,
    page: state.page,
    isAll: state.isAll,
    searchString: state.searchString
  });
  state.loader = false;
};

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
};

const clearAllCbed = async () => {
  state.loader = true;
  clearPaginationData();
  state.cbedIds = [];
  cbedStore.clearAllCbed();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.allCbed.length) {
    state.loader = true;
    state.page += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.totalCbedCount,
    allFilesLength: state.allCbed.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllCbed();
};

onBeforeMount(async () => {
  state.loader = true;
  cbedStore.resetState();
  await updateData();

  state.loader = false;
});

onBeforeUnmount(() => {
  cbedStore.resetState();
});
</script>
<style scoped>
.table_block {
  display: flex;
}

.block {
  padding: 5px;
}

.block .btn {
  margin: 0px;
}

.header_block {
  display: flex;
  align-items: center;
}

th {
  font-size: 11px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  display: inline-block;
  height: 75vh !important;
  display: inline-block;
  height: 75vh !important;
  overflow: scroll;
}

.min_width-120 {
  word-break: normal;
  hyphens: auto;
  width: 120px;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
