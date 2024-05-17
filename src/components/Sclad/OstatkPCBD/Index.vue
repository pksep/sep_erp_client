<template>
  <div>
    <h3>Остатки продукции, сборок и деталей на складе</h3>
    <div class="main">
      <div class="main_table_control">
        <div>
          <div class="scroll-table">
            <table class="table-base-detal">
              <tbody class="fixed_table_10">
                <tr>
                  <th colspan="5" scope="col">Изделие</th>
                </tr>
                <tr>
                  <th>Заводской номер</th>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th>Остаток на складе</th>
                  <th style="width: 50px">План. приход</th>
                </tr>
                <tr>
                  <td colspan="5">
                    <Search
                      :placeholder="'Поиск по Артиклу, Наименованию и Номеру'"
                      @unmount="keySearchProduct"
                    />
                  </td>
                </tr>
              </tbody>
              <tr
                v-for="product in state.allProduct"
                :key="product"
                class="td-row"
                @click="e => setProduct(product, e.target.parentElement)"
                @dblclick="infoModalProduct(product)"
              >
                <td>{{ product.fabricNumber }}</td>
                <td>{{ product.articl }}</td>
                <td>{{ product.name }}</td>
                <td class="center">{{ product.product_kolvo }}</td>
                <td class="center">{{ product.assemble_kolvo }}</td>
              </tr>
            </table>
          </div>
        </div>
        <div>
          <div class="scroll-table">
            <table class="table-base-detal">
              <tbody class="fixed_table_10">
                <tr>
                  <th colspan="5" scope="col">Сборочная единица (Тип СБ)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th>Остаток на складе</th>
                  <th>План. приход</th>
                  <th>В наборах</th>
                </tr>
                <tr>
                  <td colspan="5">
                    <Search
                      :placeholder="'Поиск по Артиклу и Наименованию'"
                      @unmount="keySearchCb"
                    />
                  </td>
                </tr>
              </tbody>
              <tr
                v-for="cb in state.allCbed"
                :key="cb"
                class="td-row"
                @click="e => setCbed(cb, e.target.parentElement)"
                @dblclick="infoModalCbed(cb)"
              >
                <td>{{ cb.articl }}</td>
                <td>{{ cb.name }}</td>
                <td class="center">{{ cb.cbed_kolvo }}</td>
                <td class="center">{{ cb.assemble_kolvo }}</td>
                <td class="center">{{ cb.in_kit }}</td>
              </tr>
            </table>
          </div>
        </div>
        <div>
          <div class="scroll-table">
            <table class="table-base-detal">
              <tbody class="fixed_table_10">
                <tr>
                  <th colspan="5" scope="col">Деталь (Тип Д)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th>Остаток на складе</th>
                  <th>План. приход</th>
                  <th>В наборах</th>
                </tr>
                <tr>
                  <td colspan="5">
                    <Search
                      :placeholder="'Поиск по Артиклу и Наименованию'"
                      @unmount="keySearch"
                    />
                  </td>
                </tr>
              </tbody>
              <tr
                v-for="detal in state.allDetal"
                :key="detal"
                :class="'td-row' + detal.ban === true ? 'delete_operation' : ''"
                @click="e => setDetals(detal, e.target.parentElement)"
                @dblclick="infoDetal"
              >
                <td>{{ detal.articl }}</td>
                <td>
                  {{ detal.name }}
                  <span class="exclamation_item" v-if="detal.attention">!</span>
                </td>
                <td class="center">{{ detal.detal_kolvo }}</td>
                <td class="center">{{ detal.metalloworking_kolvo }}</td>
                <td class="center">{{ detal.in_kit }}</td>
              </tr>
            </table>
          </div>
        </div>
      </div>

      <div class="btn-control">
        <button
          class="btn-small btn-del"
          @click="confirmResetInSets"
          v-if="state.hasAcess"
        >
          Обнулить "В наборах"
        </button>
      </div>
    </div>
    <DetalModal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <CbedModalInfo
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
    />
    <ProductModalInfo
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
    <PromptMiniModal
      :text="'Обнулить В наборах для всего ?'"
      v-if="state.key_show_confirm_modal"
      :key="state.key_show_confirm_modal"
      @unmount="resetInSets"
    />
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import PromptMiniModal from '@/UI/PromptMiniModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import { showMessage } from '@/js';

import { reactive, onMounted, computed } from 'vue';
import { useStore } from 'vuex';
import { useAuthStore } from '@/stores/auth.ts';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const store = useStore();
const authStore = useAuthStore();
const state = reactive({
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
  const result = await store.dispatch('fetchResetInSets');
  if (!result) showMessage('', 'Не удалось обнулить в наборах', 'e');
  else {
    showMessage('', 'В наборах успешно обнулено', 's');

    cbedStore.resetInKitsCbed();
    detalStore.resetInKitsDetal();
    productStore.resetInKitsProduct();
  }
  state.loader = false;
};

const infoModalCbed = cb => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const setDetals = async (detal, e) => {
  const res = await detalStore.getOneDetal(detal.id);
  state.selectedDetal = res;
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e);
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async (cbed, e) => {
  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    store.commit('clearFilterDetalByProduct');
    e.classList.remove('td-row-all');
    return (state.selectedCbEd = null);
  }

  const res = await store.dispatch('getOneCbEdById', cbed.id);
  if (!res) return false;

  const result = await store.dispatch('getOneCbEdBelongs', res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  store.commit('getAllDetalByProduct', res);
  state.selectedCbEd = res;
  store.commit('setOneCbed', res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const setProduct = async (product, e) => {
  console.log(product);
  if (state.selecteProduct && state.selecteProduct.id == product.id) {
    store.commit('clearFilterCbedByProduct');
    store.commit('clearFilterDetalByProduct');
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    return;
  }

  const res = await store.dispatch('getAllProductById', product.id);
  if (!res) return false;
  state.selecteProduct = res;
  store.commit('setOneProduct', res);
  store.commit('getAllCbEdByProduct', res);
  store.commit('getAllDetalByProduct', res);

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const keySearch = v => {
  store.commit('filterDetalToArticle', String(v));
};

const keySearchCb = v => {
  store.commit('searchCbed', String(v));
};

const keySearchProduct = v => {
  store.commit('searchProduct', String(v));
};

onMounted(async () => {
  state.loader = true;

  await store.dispatch('fetchRemains', 'product');
  await store.dispatch('fetchRemains', 'cbed');
  await store.dispatch('fetchRemains', 'detal');

  state.loader = false;
});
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
