<template>
  <div data-testid="OstatkPCBD-Div-Container">
    <h3 data-testid="OstatkPCBD-Heading-Title">
      Остатки продукции, сборок и деталей на складе
    </h3>
    <div class="main" data-testid="OstatkPCBD-Div-Main">
      <div
        class="main_table_control"
        data-testid="OstatkPCBD-Div-MainTableControl"
      >
        <div data-testid="OstatkPCBD-Div-ProductTable">
          <OstatkiPCBDTable
            type="product"
            :items="state.allProduct"
            :itemsCount="state.allProductsCount"
            :isShowInKit="false"
            title="Изделие"
            keySearchText="Поиск по Артиклу, Наименованию и Номеру"
            @paginationFetch="
              async data => {
                await productStore.getProductRemains(data);
              }
            "
            @clickItem="setProduct"
            @clearItemData="
              () => {
                productStore.clearProduct();
              }
            "
            @dblclickItem="infoModalProduct"
          />
        </div>
        <div data-testid="OstatkPCBD-Div-CbedTable">
          <OstatkiPCBDTable
            type="cbed"
            :items="state.allCbed"
            :isShowInKit="true"
            :itemsCount="state.totalCbedCount"
            title="Сборочная единица (Тип СБ)"
            :listCbedIdsProps="state.listCbedIds"
            keySearchText="Поиск по Артиклу и Наименованию"
            @paginationFetch="
              async data => {
                await cbedStore.getCbedRemains(data);
              }
            "
            @clickItem="setCbed"
            @clearItemData="
              () => {
                cbedStore.clearAllCbed();
              }
            "
            @dblclickItem="infoModalCbed"
          />
        </div>
        <div data-testid="OstatkPCBD-Div-DetalTable">
          <OstatkiPCBDTable
            type="detal"
            :items="state.allDetal"
            :itemsCount="state.allDetalCount"
            :isShowInKit="true"
            title="Деталь (Тип Д)"
            :listDetalIdsProps="state.listDetalIds"
            keySearchText="Поиск по Артиклу и Наименованию"
            @paginationFetch="
              async data => {
                await detalStore.getDetalRemains(data);
              }
            "
            @clickItem="setDetals"
            @clearItemData="
              () => {
                detalStore.clearDetal();
              }
            "
            @dblclickItem="infoDetal"
          />
        </div>
      </div>

      <div class="btn-control" data-testid="OstatkPCBD-Div-BtnControl">
        <button
          class="btn-small btn-del"
          @click="confirmResetInSets"
          v-if="state.hasAcess"
          data-testid="OstatkPCBD-Button-ResetInSets"
        >
          Обнулить "В наборах"
        </button>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`OstatkPCBD-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`OstatkPCBD-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`OstatkPCBD-ModalProduct${state.parametrs_product}`"
    />
    <ModalPromptMini
      :text="'Обнулить В наборах для всего ?'"
      v-if="state.key_show_confirm_modal"
      :key="state.key_show_confirm_modal"
      @unmount="resetInSets"
      :data-testid="`OstatkPCBD-ModalPromptMini${state.key_show_confirm_modal}`"
    />
    <Loader v-if="state.loader" data-testid="OstatkPCBD-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalPromptMini from '@/UI/ModalPromptMini';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { showMessage } from '@/utils';
import { reactive, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useDetalStore } from '@/stores/detal';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useScladStore } from '@/stores/sclad';
import OstatkiPCBDTable from '@/components/Sclad/OstatkPCBD/OstatkiPCBDTable';

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const scladStore = useScladStore();

const state = reactive({
  listDetalIds: [],
  listCbedIds: [],

  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,

  selectedDetal: null,
  tr: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  productModalKey: random(1, 999),

  key_show_confirm_modal: 0,

  loader: false,
  allDetal: computed(() => detalStore.allDetal),
  allCbed: computed(() => cbedStore.allCbed),
  allProduct: computed(() => productStore.allProduct),
  allDetalCount: computed(() => detalStore.allDetalCount),
  totalCbedCount: computed(() => cbedStore.totalCbedCount),
  allProductsCount: computed(() => productStore.allProductsCount),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'residuals', true)
  )
});

const confirmResetInSets = () => {
  state.key_show_confirm_modal = random(1, 999);
};

const resetInSets = async is_confirm => {
  state.key_show_confirm_modal = 0;

  if (!is_confirm) return;

  state.loader = true;
  const result = await scladStore.fetchResetInSets();
  if (!result) showMessage('', 'Не удалось обнулить в наборах', 'e');
  else {
    showMessage('', 'В наборах успешно обнулено', 's');

    cbedStore.resetInKitsCbed();
    detalStore.resetInKitsDetal();
    productStore.resetInKitsProduct();
  }
  state.loader = false;
};

const infoModalCbed = id => {
  if (!id) return false;
  state.parametrs_cbed = id;
  state.cbedModalKey = random(1, 999);
};

const infoModalProduct = id => {
  if (!id) return false;
  state.parametrs_product = id;
  state.productModalKey = random(1, 999);
};

const setDetals = async ({ item }) => {
  console.log(item);
};

const infoDetal = id => {
  state.detalModalKey = random(1, 999);
  state.parametrs_detal = id;
};

const setCbed = async ({ item }) => {
  if (Array.isArray(item.listDetal)) {
    state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  }
};

const setProduct = async ({ item }) => {
  if (Array.isArray(item.listCbed)) {
    state.listCbedIds = item.listCbed.map(listCbedItem => listCbedItem.id);
  }
  if (Array.isArray(item.listDetal)) {
    state.listDetalIds = item.listDetal.map(listDetalItem => listDetalItem.id);
  }
};
</script>

<style scoped>
.table-base-detal {
  float: left;
  width: 470px;
}
.main {
  width: fit-content;
}
td {
  height: 10px;
}
.scroll-table {
  height: 700px;
}
.tb-title {
  text-align: center;
}
.btn-control {
  flex-direction: column;
  align-items: flex-end;
}
.btn-control button {
  margin: 2px;
}
table {
  font-size: 14px;
}
.main_table_control {
  display: flex;
}
</style>
