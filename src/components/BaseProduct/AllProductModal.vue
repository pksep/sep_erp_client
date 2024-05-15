<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Выбрать изделие</h3>

        <div class="scroll-table">
          <table class="table-base-detal">
            <tr>
              <th colspan="3" scope="col">Изделие</th>
            </tr>
            <tr>
              <th>Заводской номер</th>
              <th>Артикул</th>
              <th>Наименование</th>
            </tr>
            <tr>
              <td colspan="3">
                <Search
                  :placeholder="'Поиск по Артиклу'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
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
            </tr>
            <tr>
              <td></td>
              <td></td>
              <td></td>
            </tr>
          </table>
        </div>
        <div class="container__out-btn-control" v-if="state.hasAcess">
          <div class="btn-control out-btn-control">
            <button class="btn-status" @click="destroyModalF">Отменить</button>
            <button class="btn-status btn-black" @click="responseProduct">
              Выбрать
            </button>
          </div>
        </div>
      </div>
    </div>
    <ProductModalInfo
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';

import { computed, onMounted, reactive } from 'vue';
import { useStore } from 'vuex';
import { useModal } from '../../mixins/composable/useModal';
import { useAuthStore } from '@/stores/auth.ts';

const emit = defineEmits(['unmount']);
const store = useStore();
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  parametrs_product: null,
  productModalKey: random(1, 999),

  selecteProduct: null,
  tr: null,
  allProduct: computed(() => store.getters.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const setProduct = (product, e) => {
  state.selecteProduct = product;
  if (state.tr) state.tr.classList.remove('td-row-all');

  store.dispatch('getAllProductById', product.id).then(res => {
    if (!res) return false;
    state.selecteProduct = res;
  });

  state.tr = e;
  state.tr.classList.add('td-row-all');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const keySearch = v => {
  store.commit('searchProduct', String(v));
};

const responseProduct = () => {
  if (!state.selecteProduct) return 0;
  destroyModalF();
  emit('unmount', state.selecteProduct);
};

onMounted(async () => {
  await store.dispatch('getAllProduct', { light: true });
});
</script>

<style scoped>
.scroll-table {
  width: 100%;
  height: 650px;
}
table {
  width: 100%;
}
table td {
  height: 20px;
}
.out-btn-control {
  margin-top: 20px;
}
</style>
