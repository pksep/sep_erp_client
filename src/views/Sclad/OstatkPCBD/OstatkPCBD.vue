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
            keySearchText="Поиск по артиклу, наименованию и номеру"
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
            data-testid="OstatkPCBD-Product"
          />
        </div>
        <div data-testid="OstatkPCBD-Div-Cbed">
          <OstatkiPCBDTable
            type="cbed"
            :items="state.allCbed"
            :isShowInKit="true"
            :itemsCount="state.totalCbedCount"
            title="Сборочная единица (Тип СБ)"
            :listCbedIdsProps="state.listCbedIds"
            keySearchText="Поиск по артиклу и наименованию"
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
            data-testid="OstatkPCBD-Cbed"
          />
        </div>
        <div data-testid="OstatkPCBD-Div-Detal">
          <OstatkiPCBDTable
            type="detal"
            :items="state.allDetal"
            :itemsCount="state.allDetalCount"
            :isShowInKit="true"
            title="Деталь (Тип Д)"
            :listDetalIdsProps="state.listDetalIds"
            keySearchText="Поиск по артиклу и наименованию"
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
            data-testid="OstatkPCBD-Detal"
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
          Акутализировать "В наборах"
        </button>
      </div>
    </div>
    <ModalDetal
      v-if="state.parametrs_detal"
      @unmount="state.parametrs_detal = null"
      :id="state.parametrs_detal"
      :data-testid="`OstatkPCBD-ModalDetal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      @unmount="state.parametrs_cbed = null"
      v-if="state.parametrs_cbed"
      :data-testid="`OstatkPCBD-ModalCbed${state.parametrs_cbed}`"
    />
    <ModalProduct
      v-if="state.parametrs_product"
      :id="state.parametrs_product"
      @unmount="state.parametrs_product = null"
      :data-testid="`OstatkPCBD-ModalProduct${state.parametrs_product}`"
    />
    <ModalPromptMini
      :text="'Акутализировать В наборах для всего ?'"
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
import OstatkiPCBDTable from '@/components/Sclad/OstatkPCBD/OstatkiPCBDTable';
import { useAssembleStore } from '@/stores/assemble';

const cbedStore = useCbedStore();
const productStore = useProductStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();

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
  const result = await assembleStore.fethcActualInKit();
  if (!result) showMessage('', 'Не удалось актуализировать "в наборах"', 'e');
  else {
    showMessage('', 'В наборах успешно актуализировано', 's');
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
  display: grid;
}
td {
  height: 10px;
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

.main_table_control {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  justify-items: start;
}
</style>
