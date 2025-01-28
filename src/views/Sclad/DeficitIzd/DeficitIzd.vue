<template>
  <div>
    <h3 data-testid="DeficitIzd-Title">Дефицит Продукции</h3>
    <div>
      <div class="block header_block">
        <span>Статусы: </span>
        <div>
          <select
            class="select-small"
            v-model="state.selectEnumStatus"
            data-testid="DeficitIzd-SelectStatus"
          >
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
          <select
            class="select-small"
            v-model="state.selectEnumDeficit"
            data-testid="DeficitIzd-SelectDeficit"
          >
            <option v-for="item of state.enumDeficit" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
        </div>
      </div>
    </div>
    <div class="table_block">
      <div style="width: auto">
        <ShipmentList
          :modelsInclude="[IzdType.product]"
          @unmount_set="toSetOrders"
          @unmount_set_work="toSetOrdersAss"
          @update_data="clearAllProducts"
          data-testid="DeficitIzd-ShipmentList"
        />
      </div>
      <div
        class="scroll-table"
        style="margin-left: 4px"
        @scroll="callPagination"
      >
        <table id="defizd_table" data-testid="DeficitIzd-Table">
          <thead class="fixed_table_85" data-testid="DeficitIzd-TableHeader">
            <tr>
              <th colspan="8" class="min_width-120">Изделие</th>
              <th rowspan="3" class="min_width-120">Дефицит</th>
              <th rowspan="3" class="min_width-120">
                Потребность по заказам покупателя
              </th>
              <th rowspan="3" class="min_width-120">Остаток</th>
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
            <tr data-testid="DeficitIzd-TableSubHeader">
              <th class="center">№</th>
              <th @click="selectAllItem" style="cursor: pointer">
                <unicon name="check" fill="royalblue" />
              </th>
              <th>Обозначение</th>
              <th>Артикул</th>
              <th>Наименование</th>
              <th>Дата по срочности</th>
              <th>Дата план. отгрузки</th>
              <th>Заказы</th>
            </tr>
            <tr data-testid="DeficitIzd-SearchRow">
              <td colspan="2">Поиск:</td>
              <td colspan="6">
                <Search
                  :placeholder="'Поиск по Изделия'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(product, inx) of state.allProduct"
              :key="product"
              class="td-row"
              @click="setIzdels(product)"
              :data-testid="`DeficitIzd-Row-${inx}`"
            >
              <td class="center">{{ inx + 1 }}</td>
              <td>
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toProduction(product, e.target)"
                  ></p>
                </div>
              </td>
              <td class="center min_width-120" npo-copy npo-copy-content>
                {{ product.designation }}
              </td>
              <td class="center min_width-120" npo-copy npo-copy-content>
                {{ product.articl }}
              </td>
              <td
                class="center min_width-120"
                @dblclick="showInformIzdel(product)"
                npo-copy
                npo-copy-content
              >
                {{ product.name }}
              </td>
              <td class="center">
                {{ returnFirstDate(product?.shipment, 'date_by_urgency') }}
              </td>
              <!-- Дата по срочности -->
              <td class="center">
                {{ returnFirstDate(product?.shipment, 'date_shipments') }}
              </td>
              <!-- Дата план. отгрузки -->
              <td class="center" @click="returnShipmentsDateModal(product)">
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td class="center min_width-100">{{ product.deficit }}</td>
              <!-- Дефицит -->
              <td
                class="center min_width-100 href"
                @click="returnShipmentsDateModal(product)"
              >
                {{ product.shipments_kolvo }}
              </td>
              <!-- Потребность по Заказам покупател  -->
              <td class="center min_width-100">
                {{ product.quantity }}
              </td>
              <!-- Остаток -->
              <td class="center min_width-100">{{ product?.min_remaining }}</td>
              <!-- Минимальный остаток -->
              <td class="center min_width-100">
                {{ product?.min_remaining * 3 }}
              </td>
              <!-- Рекомендуемый остаток -->
              <td class="center min_width-100"></td>
              <!-- Норма времени на одну -->
              <td
                class="center min_width-100"
                contenteditable="true"
                @keyup="e => alt(e.target)"
              >
                {{ product?.my_kolvo || product.min_remaining * 3 }}
              </td>
              <!-- свое кол-во -->
              <td class="center min_width-100"></td>
              <!-- Общая норма времени -->
              <td class="center min_width-100">
                {{ product.production_ordered }}
              </td>
              <!-- Заказано на производстве -->
              <td class="center min_width-100">
                {{
                  product.production_ordered +
                  product.quantity -
                  product.shipments_kolvo
                }}
              </td>
              <!-- Реальный остаток с уч. отгрузок -->
              <td class="center min_width-100">{{}}</td>
              <!-- Ур. комплектации -->
              <td
                v-if="
                  product.production_ordered > 0 &&
                  product.quantity +
                    product.production_ordered -
                    product.shipments_kolvo >=
                    product.min_remaining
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
                  @click="openDescription(product.description)"
                  class="link_img"
                  atl="Показать"
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control wh_60p" v-if="state.hasAcess">
            <button
              class="btn-small"
              @click="normTimeOperation"
              data-testid="DeficitIzd-NormTimeButton"
            >
              Норма времени по операциям
            </button>
            <button
              class="btn-small btn-add"
              @click="start"
              data-testid="DeficitIzd-StartButton"
            >
              Запустить в производство
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalDescription
      v-if="state.showDescriptionModal"
      :key="state.descriptionKey"
      :parametrs="state.description"
      data-testid="DeficitIzd-ModalDescription"
    />
    <ModalNormTimeOperation
      v-if="state.showNormTimeOperation"
      :key="state.normTimeOperationKey"
      :izdelie="state.selectIzd"
      :type="IzdType.product"
      data-testid="DeficitIzd-ModalNormTimeOperation"
    />
    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :acess="state.hasAcess"
      data-testid="DeficitIzd-ModalShipmentsToIzed"
    />
    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
      data-testid="DeficitIzd-ModalProduct"
    />
    <ModalStartProduction
      v-if="state.parametrs"
      :key="state.startProductionModalKey"
      :parametrs="state.parametrs"
      @unmount="unmount_start_production"
      data-testid="DeficitIzd-ModalStartProduction"
    />
    <Loader v-if="state.loader" data-testid="DeficitIzd-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalDescription from '@/UI/ModalDescription';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalStartProduction from '@/components/Sclad/ModalStartProduction';
import ShipmentList from '@/components/IssueShipment/ShipmentsListTable';
import ModalNormTimeOperation from '@/components/Sclad/ModalNormTimeOperation';
import {
  reactive,
  watch,
  computed,
  onBeforeMount,
  onBeforeUnmount,
  nextTick
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import {
  EntityTypes,
  IzdType,
  ModelShipments,
  dateToFormat,
  enumDeficit,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';

const productStore = useProductStore();
const authStore = useAuthStore();

const state = reactive({
  page: 0,
  isAll: false,
  searchString: '',
  productIds: [],

  showDescriptionModal: false,
  descriptionKey: random(1, 999),
  description: '',

  shipmentKey: null,

  showNormTimeOperation: false,
  normTimeOperationKey: random(1, 999),

  parametrs: null,
  startProductionModalKey: random(1, 888),

  selectIzd: null,

  loader: false,

  idForSchipment: null,
  typeForShipment: null,
  toProductionArr: [],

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
  parametrsProduct: null,
  productModalKey: random(1, 999),
  allProduct: computed(() => productStore.allProduct),
  allProductsCount: computed(() => productStore.allProductsCount),

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'deficitProduction',
      true
    )
  )
});

watch(
  () => state.selectEnumStatus,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      productStore.clearProduct();
      await updateData();
    }
  }
);

watch(
  () => state.selectEnumDeficit,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      productStore.clearProduct();
      await updateData();
    }
  }
);
// Меняем параметры с учетом заказа
const unmount_start_production = data => {
  if (!data) return;
  state.toProductionArr.forEach(el => {
    el.production_ordered += Number(el?.my_kolvo) || 0;
  });
};

const keySearch = async (str: string) => {
  clearPaginationData();
  productStore.clearProduct();
  state.toProductionArr = [];
  state.searchString = str;
  await updateData();
};

const showInformIzdel = product => {
  if (!product || !product.id) return false;
  state.parametrsProduct = product.id;
  state.productModalKey = random(1, 999);
};

const toSetOrders = async shipments => {
  clearPaginationData();
  state.productIds = [shipments.product_id];
  productStore.clearProduct();
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  clearPaginationData();
  productStore.clearProduct();
  state.productIds = work.product_ids;
  await updateData();
};

const openDescription = description => {
  state.showDescriptionModal = true;
  state.descriptionKey = random(1, 999);
  state.description = description;
};

const normTimeOperation = () => {
  if (!state.selectIzd)
    return showMessage('', 'Для начала выберите Изделие', 'w');

  state.showNormTimeOperation = true;
  state.normTimeOperationKey = random(1, 999);
};

const returnFirstDate = (shipment: ModelShipments, key: string): string =>
  shipment?.[key] ? dateToFormat(shipment?.[key]) : '-';

const returnShipmentsDateModal = async izd => {
  if (!izd?.id) return false;
  state.typeForShipment = EntityTypes.product;
  state.idForSchipment = izd.id;
  state.shipmentKey = random(1, 999);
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

const start = () => {
  if (!state.toProductionArr.length)
    return showMessage('', 'Для начала выберите Изделие', 'w');
  state.parametrs = {
    izd: state.toProductionArr,
    type: IzdType.product
  };
  state.startProductionModalKey = random(1, 999);
};

const selectAllItem = async () => {
  if (state.toProductionArr.length < state.allProduct.length) {
    state.isAll = true;
    state.toProductionArr = [];
    state.page = 0;
    productStore.clearProduct();
    await updateData();
    state.isAll = false;
    state.toProductionArr = state.allProduct;
    document.querySelectorAll('#defizd_table .checkbox_block').forEach(el => {
      el.classList.add('checkbox_block_select');
    });
  } else {
    state.toProductionArr = [];
    document
      .querySelectorAll('#defizd_table .checkbox_block')
      .forEach(el => el.classList.remove('checkbox_block_select'));
  }
};

const updateData = async () => {
  state.loader = true;
  await productStore.fetchDeficit({
    stautsWorking: state.selectEnumStatus,
    statusDeficit: state.selectEnumDeficit,
    productIds: state.productIds,
    page: state.page,
    isAll: state.isAll,
    searchString: state.searchString
  });
  await nextTick();
  state.loader = false;
};

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
};

const clearAllProducts = async () => {
  state.loader = true;
  clearPaginationData();
  state.productIds = [];
  productStore.clearProduct();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  if (state.allProduct.length) {
    state.loader = true;
    state.page += 1;
    await updateData();
    state.loader = false;
  }
};

const callPagination = async event => {
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.allProductsCount,
    allFilesLength: state.allProduct.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};

onBeforeMount(async () => {
  state.loader = true;
  productStore.clearProduct();
  await updateData();

  state.loader = false;
});

onBeforeUnmount(() => {
  productStore.clearProduct();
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
td {
  padding: 0px;
}

.min_width-120 {
  word-break: normal;
  hyphens: auto;
  width: 120px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 75vh !important;
  height: 75vh !important;
  overflow: scroll;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}
</style>
