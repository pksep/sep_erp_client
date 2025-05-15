<template>
  <BasePage class="deficit-izd">
    <template #title>{{ $t('sclad.deficit') }}</template>

    <template #default>
      <main class="deficit-izd__content">
        <OrderFilter class="deficit-izd__order-filter" />

        <div class="deficit-izd__filters">
          <YFilterTag
            class="deficit-izd__filter-tag"
            :options="state.statusWorkings"
            :selected-values="[state.selectEnumStatus]"
            :title="`${$t('deficit.izd.filters.titles.status')}:`"
            @change="value => selectFilter('selectEnumStatus', value)"
          />

          <YFilterTag
            class="deficit-izd__filter-tag"
            :options="state.enumDeficit"
            :selected-values="[state.selectEnumDeficit]"
            :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
            @change="value => selectFilter('selectEnumDeficit', value)"
          />
        </div>

        <DeficitIzdTable
          :products="state.allProduct"
          class="deficit-izd__table"
          @unmount-select="unmountSelect"
          @unmount-scroll="unmountScroll"
          @unmount-search="unmountSearch"
          @unmount-open-description="unmountOpenDescription"
          @unmount-open-order="unmountOpenOrder"
          @unmount-open-product="unmountOpenProduct"
        />

        <div class="deficit-izd__footer">
          <YButton class="deficit-izd__button">
            Запустить в производство
          </YButton>
        </div>
      </main>
    </template>
  </BasePage>
  <div data-testid="DeficitIzd">
    <h3 data-testid="DeficitIzd-Title">Дефицит Продукции</h3>
    <div data-testid="DeficitIzd-MainBlock">
      <div class="block header_block" data-testid="DeficitIzd-HeaderBlock">
        <span data-testid="DeficitIzd-Status-Title">Статусы: </span>
        <div data-testid="DeficitIzd-Status-List">
          <select
            class="select-small"
            v-model="state.selectEnumStatus"
            data-testid="DeficitIzd-SelectStatus"
          >
            <option
              v-for="(item, inx) of state.statusWorkings"
              :key="inx"
              :value="item"
              :data-testid="`DeficitIzd-HeaderBlock${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
        <span data-testid="DeficitIzd-Deficit-Title">Дефициты: </span>
        <div data-testid="DeficitIzd-Deficits">
          <select
            class="select-small"
            v-model="state.selectEnumDeficit"
            data-testid="DeficitIzd-DeficitsList"
          >
            <option
              v-for="(item, inx) of state.enumDeficit"
              :key="inx"
              :value="item"
              :data-testid="`DeficitIzd-Deficits-Option${inx}`"
            >
              {{ item }}
            </option>
          </select>
        </div>
      </div>
    </div>
    <div
      style="margin-top: 20px; display: flex; gap: 10px"
      data-testid="DeficitIzd-ShipmentList-Shipments"
    >
      <button
        style="width: 162px; font-size: 11px"
        @click="state.isShowShipments = !state.isShowShipments"
        data-testid="DeficitIzd-ShipmentList-ShipmentsShow"
      >
        {{ state.isShowShipments ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
      </button>
      <button
        style="width: 162px; font-size: 11px"
        @click="cleanSelectedShipments"
        data-testid="DeficitIzd-ShipmentList-ClearFilters"
      >
        Сбросить все фильтры
      </button>
    </div>
    <div
      class="table_block"
      data-testid="DeficitIzd-ShipmentList-ShipmentsTable"
    >
      <ShipmentList
        v-if="state.isShowShipments"
        ref="shipmentListRef"
        :modelsInclude="[IzdType.product]"
        @unmount_set="toSetOrders"
        @unmount_set_work="toSetOrdersAss"
        @update_data="clearAllProducts"
        data-testid="DeficitIzd-ShipmentList"
      />

      <div class="scroll-table" data-testid="DeficitIzd-ScrollTable">
        <table id="defizd_table" data-testid="DeficitIzd-ScrollTable-Table">
          <thead
            class="fixed_table_85"
            data-testid="DeficitIzd-ScrollTable-TableHeader"
          >
            <tr data-testid="DeficitIzd-ScrollTable-TableHeaderRow">
              <th
                colspan="8"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Product"
              >
                Изделие
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Deficit"
              >
                Дефицит
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Need"
              >
                Потребность по заказам покупателя
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Remainder"
              >
                Остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-MinRemainder"
              >
                Минимальный остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-RecommendedRemainder"
              >
                Рекомендуемый остаток
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-NormTime"
              >
                Норма времени на одну единицу (сборка+изготовл.)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-ItsNumber"
              >
                СВОЕ кол-во(по умолч. равно рекоменд. кол-ву)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-MainTime"
              >
                Общая норма времени (сборка+изготовл.)
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-OrderedInProduction"
              >
                Заказано на производстве
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-RealResidue"
              >
                Реальный остаток с учетом планируемых отгрузок и планируемого
                производства
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-LevelConfiguration"
              >
                Уровень комплектации, %
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Status"
              >
                Статус
              </th>
              <th
                rowspan="3"
                class="min_width-120"
                data-testid="DeficitIzd-ScrollTable-TableHeader-Description"
              >
                Примечание
              </th>
            </tr>
            <tr data-testid="DeficitIzd-TableSubHeader">
              <th
                class="center"
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-Number"
              >
                №
              </th>
              <th
                @click="selectAllItem"
                style="cursor: pointer"
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-Check"
              >
                <unicon name="check" fill="royalblue" />
              </th>
              <th
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-Designation"
              >
                Обозначение
              </th>
              <th data-testid="DeficitIzd-ScrollTable-TableSubHeader-Articl">
                Артикул
              </th>
              <th data-testid="DeficitIzd-ScrollTable-TableSubHeader-Name">
                Наименование
              </th>
              <th
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-DateByUrgency"
              >
                Дата по срочности
              </th>
              <th
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-DateShipmentsPlan"
              >
                Дата план. отгрузки
              </th>
              <th data-testid="DeficitIzd-ScrollTable-TableSubHeader-Orders">
                Заказы
              </th>
            </tr>
            <tr data-testid="DeficitIzd-SearchRow">
              <td
                colspan="2"
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-SearchText"
              >
                Поиск:
              </td>
              <td
                colspan="6"
                data-testid="DeficitIzd-ScrollTable-TableSubHeader-SearchCell"
              >
                <Search
                  data-testid="DeficitIzd-ScrollTable-TableSubHeader-SearchInput"
                  :placeholder="'Поиск по Изделия'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </thead>
          <tbody data-testid="DeficitIzd-TableBody">
            <tr
              v-for="(product, inx) of state.allProduct"
              :key="product.id"
              class="td-row"
              @click="setIzdels(product)"
              :data-testid="`DeficitIzd-TableCell-TableRow${product.id}`"
            >
              <td
                class="center"
                :data-testid="`DeficitIzd-TableCell-Number${product.id}`"
              >
                {{ inx + 1 }}
              </td>
              <td :data-testid="`DeficitIzd-TableCell-Checkbox${product.id}`">
                <div
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  :data-testid="`DeficitIzd-TableCell-Checkbox${product.id}`"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toProduction(product, e.target)"
                    :data-testid="`DeficitIzd-TableCell-ProductionCheckbox${product.id}`"
                  ></p>
                </div>
              </td>
              <td
                class="center min_width-120"
                npo-copy
                npo-copy-content
                :data-testid="`DeficitIzd-TableCell-Designation${product.id}`"
              >
                {{ product.designation }}
              </td>
              <td
                class="center min_width-120"
                npo-copy
                npo-copy-content
                :data-testid="`DeficitIzd-TableCell-Articl${product.id}`"
              >
                {{ product.articl }}
              </td>
              <td
                class="center min_width-120"
                @dblclick="showInformIzdel(product)"
                npo-copy
                npo-copy-content
                :data-testid="`DeficitIzd-TableCell-Name${product.id}`"
              >
                {{ product.name }}
              </td>
              <td
                class="center"
                :data-testid="`DeficitIzd-TableCell-DateByUrgency${product.id}`"
              >
                {{ returnFirstDate(product?.shipment, 'date_by_urgency') }}
              </td>
              <!-- Дата по срочности -->
              <td
                class="center"
                :data-testid="`DeficitIzd-TableCell-DateShipments${product.id}`"
              >
                {{ returnFirstDate(product?.shipment, 'date_shipments') }}
              </td>
              <!-- Дата план. отгрузки -->
              <td
                class="center"
                @click="returnShipmentsDateModal(product)"
                :data-testid="`DeficitIzd-TableCell-DatePlan${product.id}`"
              >
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
                  atl="Показать"
                />
              </td>
              <!-- Заказы -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-Deficit${product.id}`"
              >
                {{ product.deficit }}
              </td>
              <!-- Дефицит -->
              <td
                class="center min_width-100 href"
                @click="returnShipmentsDateModal(product)"
                :data-testid="`DeficitIzd-TableCell-ShipmentsKolvo${product.id}`"
              >
                {{ product.shipments_kolvo }}
              </td>
              <!-- Потребность по Заказам покупател  -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-Remainder${product.id}`"
              >
                {{ product.quantity }}
              </td>
              <!-- Остаток -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-MinRemainder${product.id}`"
              >
                {{ product?.min_remaining }}
              </td>
              <!-- Минимальный остаток -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-RecomendedReminder${product.id}`"
              >
                {{ product?.min_remaining * 3 }}
              </td>
              <!-- Рекомендуемый остаток -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-NormTime${product.id}`"
              ></td>
              <!-- Норма времени на одну -->
              <td
                class="center min_width-100"
                contenteditable="true"
                @keyup="e => alt(e.target)"
                :data-testid="`DeficitIzd-TableCell-NormForOne${product.id}`"
              >
                {{ product.min_remaining * 3 }}
              </td>
              <!-- свое кол-во -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-MainTime${product.id}`"
              ></td>
              <!-- Общая норма времени -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-OrderedProduction${product.id}`"
              >
                {{ product.production_ordered }}
              </td>
              <!-- Заказано на производстве -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-RealBalance${product.id}`"
              >
                {{
                  product.production_ordered +
                  product.quantity -
                  product.shipments_kolvo
                }}
              </td>
              <!-- Реальный остаток с уч. отгрузок -->
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-ComplectationLevel${product.id}`"
              >
                {{}}
              </td>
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
                :data-testid="`DeficitIzd-TableCell-OrderedStatus${product.id}`"
              >
                Заказано
              </td>
              <td
                v-else
                class="center min_width-100 work_operation"
                :data-testid="`DeficitIzd-TableCell-NotProduction${product.id}`"
              >
                Не заказано
              </td>
              <td
                class="center min_width-100"
                :data-testid="`DeficitIzd-TableCell-Description${product.id}`"
              >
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

        <div
          class="container__out-btn-control"
          data-testid="`DeficitIzd-Buttons"
        >
          <div
            class="btn-control out-btn-control wh_60p"
            v-if="state.hasAcess"
            data-testid="`DeficitIzd-ButtonControl"
          >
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
      @close="state.showDescriptionModal = false"
      :open="state.showDescriptionModal"
      :parametrs="state.description"
      :data-testid="`DeficitIzd-ModalDescription`"
    />
    <ModalNormTimeOperation
      v-if="state.showNormTimeOperation"
      :key="state.normTimeOperationKey"
      :izdelie="state.selectIzd"
      :type="IzdType.product"
      :data-testid="`DeficitIzd-ModalNormTimeOperation${state.normTimeOperationKey}`"
    />
    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :acess="state.hasAcess"
      :data-testid="`DeficitIzd-ModalShipmentsToIzed${state.idForSchipment}`"
    />
    <ModalProduct
      :id="state.parametrsProduct"
      :key="state.productModalKey"
      v-if="state.parametrsProduct"
      :data-testid="`DeficitIzd-ModalProduct${state.parametrsProduct}`"
    />
    <ModalStartProduction
      v-if="state.parametrs"
      :key="state.startProductionModalKey"
      :parametrs="state.parametrs"
      @unmount="unmount_start_production"
      :data-testid="`DeficitIzd-ModalStartProduction${state.startProductionModalKey}`"
    />
    <Loader v-if="state.loader" data-testid="DeficitIzd-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalDescription from '@/UI/ModalDescription.vue';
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
  nextTick,
  ref,
  onUnmounted
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useProductStore } from '@/stores/product';
import {
  EntityTypes,
  IzdType,
  ModelProductDeficit,
  ModelShipments,
  dateToFormat,
  enumDeficit,
  statusWorkingsDeficit
} from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import DeficitIzdTable from '@/components/Sclad/DeficitIzd/DeficitIzdTable.vue';
import { useDeficitIzdTable } from '@/components/Sclad/DeficitIzd/extension/use-deficit-izd-table';

const productStore = useProductStore();
const authStore = useAuthStore();

const {
  fetchProductDeficit,
  callPagination,
  state: stateDeficitIzdTable
} = useDeficitIzdTable({
  decorators: {
    fetch: <T extends (...args: any[]) => Promise<any>>(func: T) => {
      return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
        state.loader = true;
        try {
          const res = await func(...args);
          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive({
  searchString: '',
  productIds: [],
  shipmentId: null,

  showDescriptionModal: false,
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
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ],
  enumDeficit: [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'green'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ],
  parametrsProduct: null,
  productModalKey: random(1, 999),
  allProduct: computed<ModelProductDeficit[]>(() => productStore.allProduct),

  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'deficitProduction',
      true
    )
  ),
  isShowShipments: false
});

const shipmentListRef = ref(null);

const unmountSelect = (ids: number[]): void => {
  console.log(ids);
};

const unmountScroll = async (event: Event): Promise<void> => {
  callPagination(event);
};

const unmountSearch = async (value: string): Promise<void> => {
  stateDeficitIzdTable.searchString = value;
};

const unmountOpenDescription = (description: string): void => {
  state.showDescriptionModal = true;

  state.description = description;
};

const unmountOpenOrder = (id: number): void => {
  state.typeForShipment = EntityTypes.product;
  state.idForSchipment = id;
  state.shipmentKey = random(1, 999);
};

const unmountOpenProduct = (id: number): void => {
  state.parametrsProduct = id;
  state.productModalKey = random(1, 999);
};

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

const toSetOrders = async shipment => {
  clearPaginationData();
  state.shipmentId = shipment.id;
  state.productIds = [shipment.product_id];
  productStore.clearProduct();
  await updateData();
  state.loader = false;
};

const toSetOrdersAss = async work => {
  productStore.clearProduct();
  state.shipmentId = null;
  state.productIds = work.product_ids;
  await updateData();
};

const openDescription = (description: string) => {
  state.showDescriptionModal = true;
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

const selectAllItem = async (): Promise<void> => {
  if (state.toProductionArr.length < state.allProduct.length) {
    state.toProductionArr = [];
    productStore.clearProduct();

    await updateData();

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
  await fetchProductDeficit();
  await nextTick();
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
};

const clearAllProducts = async () => {
  state.loader = true;
  clearPaginationData();
  state.shipmentId = null;
  state.productIds = [];
  productStore.clearProduct();
  await updateData();
  state.loader = false;
};

const cleanSelectedShipments = async (): Promise<void> => {
  await shipmentListRef.value?.clearFilter();
  await clearAllProducts();
};
// //////
const selectFilter = (
  select: string,
  value: statusWorkingsDeficit | enumDeficit
): void => {
  if (value.length > 0) {
    state[select] = value[0];
  } else {
    if (Object.values(enumDeficit).some(val => val === value)) {
      state[select] = enumDeficit.all;
    } else {
      state[select] = statusWorkingsDeficit.all;
    }
  }
  clearPaginationData();
  updateData().catch(error => {
    console.error(error);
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

onUnmounted(() => {
  state.statusWorkings = [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ];

  state.enumDeficit = [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'green'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ];
});
</script>
<style scoped>
.table_block {
  display: flex;
  gap: 4px;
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
  height: 67vh;
  overflow: scroll;
}

.fixed_table_85 {
  position: sticky;
  top: 0px;
  background: #b6b6b6;
}

.deficit-izd__filterTable {
  width: 463px;
  flex-shrink: 0;
  --order-filter-table-height: calc(100vh - 384px);
}

/*  */

.deficit-izd {
  width: 100%;
}
.deficit-izd__content {
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 382px auto;
  grid-template-rows: 44px auto;
  grid-template-areas:
    'order filter'
    'table table'
    'footer footer';
}

.deficit-izd:has(.order-filter_open) .deficit-izd__content {
  grid-template-areas:
    'order filter'
    'order table'
    'footer footer';
}

.deficit-izd__order-filter {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 350px);
}

.deficit-izd__filters {
  display: flex;
  gap: 10px;
}

.deficit-izd__filter-tag {
  grid-area: filter;
}

.deficit-izd__table {
  width: 100%;
  height: calc(100vh - 300px);
  padding: 10px;
  overflow: auto;
  grid-area: table;
  background-color: var(--white);
}

.deficit-izd__footer {
  grid-area: footer;
  display: flex;
  justify-content: flex-end;
}

button.deficit-izd__button {
  padding: 11.5px 13px;
}
</style>
