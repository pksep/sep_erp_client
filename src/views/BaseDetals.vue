<template>
  <div>
    <h3>База деталей</h3>
    <div class="main">
      <div class="main_table_control">
        <div>
          <div class="scroll-table">
            <PaginationCbedTable
              paginationFetchName="getAllProductPagination"
              :isShowResponsibleFilter="false"
              itemsGetterName="allProduct"
              clearAllItemsMutationName="clearProduct"
              totalItemsCountGetterName="allProductsCount"
              :withOperationsItemsCount="state.productOperation.length"
            >
              <template v-slot:header>
                <tr>
                  <th colspan="3" scope="col">Изделие</th>
                </tr>
                <tr>
                  <th>Заводской номер</th>
                  <th>Артикул</th>
                  <th>Наименование</th>
                </tr>
              </template>
              <template v-slot:table-body>
                <tr
                  v-for="product in state.allProduct"
                  :key="product"
                  class="td-row"
                  @click="e => setProduct(product, e.target.parentElement)"
                  @dblclick="infoModalProduct(product)"
                >
                  <td>{{ product.fabricNumber }}</td>
                  <td>{{ product.articl }}</td>
                  <td>
                    {{ product.name }}
                    <span class="exclamation_item" v-if="product.attention"
                      >!</span
                    >
                  </td>
                </tr>
              </template>
            </PaginationCbedTable>
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button class="btn-small btn-add" @click="createProduct">
                Создать
              </button>
              <button class="btn-small btn-confirm" @click="createCopyProduct">
                Создать копированием
              </button>
              <button class="btn-small" @click="editProduct">
                Редактировать
              </button>
            </p>
            <p>
              <button class="btn-small" @click="deleteProduct">В архив</button>
            </p>
          </div>
        </div>
        <div>
          <div class="scroll-table">
            <!-- <table class="table-base-detal">
              <tr>
                <th style="font-size: 12px">
                  Кол-во: {{ state.allCbed.length }}
                </th>
                <th style="font-size: 12px">
                  Без операций:
                  {{ сolNotOperation(state.allCbed, state.cbedOperation) }}
                </th>
                <th style="font-size: 12px">
                  <span class="hover tooltip" @click="sortOperationCbed"
                    >Сортировать
                    <span class="tooltiptext"
                      >Показать
                      {{
                        state.allCbed.length === state.cbedOperation.length
                          ? 'все'
                          : 'без операций'
                      }}</span
                    ></span
                  >
                </th>
              </tr>
              <tbody class="fixed_table_10">
                <tr>
                  <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th style="width: 50px">Кол-во СБ на Изделие</th>
                </tr>
                <tr>
                  <td colspan="3">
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
                <td class="center">
                  {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
                </td>
              </tr>
            </table> -->
            <PaginationCbedTable
              paginationFetchName="getAllCbedPagination"
              :isShowResponsibleFilter="false"
              itemsGetterName="allCbed"
              clearAllItemsMutationName="clearAllCbed"
              totalItemsCountGetterName="totalCbedCount"
              :withOperationsItemsCount="state.cbedOperation.length"
              :listCbed="state.oneProductListCbed"
            >
              <template v-slot:header>
                <tr>
                  <th colspan="3" scope="col">Сборочная единица (Тип СБ)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th style="width: 50px">Кол-во СБ на Изделие</th>
                </tr>
              </template>
              <template v-slot:table-body>
                <tr
                  v-for="cb in state.allCbed"
                  :key="cb"
                  class="td-row"
                  @click="e => setCbed(cb, e.target.parentElement)"
                  @dblclick="infoModalCbed(cb)"
                >
                  <td>{{ cb.articl }}</td>
                  <td>
                    {{ cb.name }}
                    <span class="exclamation_item" v-if="cb.attention">!</span>
                  </td>
                  <td class="center">
                    {{ cb.kolvo_for_product ? cb.kolvo_for_product : '' }}
                  </td>
                </tr>
              </template>
            </PaginationCbedTable>
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button class="btn-small btn-add" @click="createCbed">
                Создать
              </button>
              <button class="btn-small btn-confirm" @click="createCopyCbed">
                Создать копированием
              </button>
              <button class="btn-small" @click="editCbEd">Редактировать</button>
            </p>
            <p>
              <button class="btn-small" @click="deleteCbed">В архив</button>
            </p>
          </div>
        </div>
        <div>
          <div class="scroll-table">
            <QuickFilter
              @attention="sortToAttention"
              @date_first="sortToDate"
              @my_object="sortToMyObject"
            />
            <table class="table-base-detal">
              <tr>
                <th style="font-size: 12px">
                  Кол-во: {{ state.allDetal.length }}
                </th>
                <th style="font-size: 12px">
                  Без операций:
                  {{ сolNotOperation(state.allDetal, state.detalOperation) }}
                </th>
                <th style="font-size: 12px">
                  <span class="hover tooltip" @click="sortOperationDetal"
                    >Сортировать
                    <span class="tooltiptext"
                      >Показать
                      {{
                        state.allDetal.length === state.detalOperation.length
                          ? 'все'
                          : 'без операций'
                      }}</span
                    ></span
                  >
                </th>
              </tr>
              <tbody class="fixed_table_10">
                <tr>
                  <th colspan="3" scope="col">Деталь (Тип Д)</th>
                </tr>
                <tr>
                  <th>Артикул</th>
                  <th>Наименование</th>
                  <th style="width: 50px">Кол-во Д на СБ</th>
                </tr>
                <tr>
                  <td colspan="3">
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
                class="td-row"
                @click="e => setDetals(detal, e.target.parentElement)"
                @dblclick="infoDetal"
              >
                <td>{{ detal.articl }}</td>
                <td>
                  {{ detal.name }}
                  <span class="exclamation_item" v-if="detal.attention">!</span>
                </td>
                <td class="center">
                  {{ detal.kolvo_for_detal ? detal.kolvo_for_detal : '' }}
                </td>
              </tr>
            </table>
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button
                class="btn-small btn-add"
                @click="router.push('/detal/add')"
              >
                Создать
              </button>
              <button class="btn-small btn-confirm" @click="createCopy">
                Создать копированием
              </button>
              <button class="btn-small" @click="editDetal">
                Редактировать
              </button>
            </p>
            <p>
              <button class="btn-small" @click="deleteDetal">В архив</button>
            </p>
          </div>
        </div>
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
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import CbedModalInfo from '@/components/CbEd/CbedModal';
import DetalModal from '@/components/BaseDetal/DetalModal';
import { useStore } from 'vuex';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import PaginationCbedTable from '@/components/CbEd/PaginationCbedTable.vue';

const store = useStore();
const router = useRouter();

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

  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  oneProductListCbed: '',
  loader: false,

  allDetal: computed(() => store.getters.allDetal()),
  allCbed: computed(() => store.getters.allCbed),
  allProduct: computed(() => store.getters.allProduct),
  getAuth: computed(() => store.getters.getAuth),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess('baseDetal', 'changeEverything')
  )
});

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
  const res = await store.dispatch('getOneDetal', detal.id);
  state.selectedDetal = res;
  store.commit('addOneSelectDetal', res);

  state.tr = eSelectSpan(state.tr, e);
};

const sortToAttention = () => {
  store.commit('filterToAttention');
};

const sortToDate = () => {
  store.commit('filterDetalToDate');
};

const sortToMyObject = () => {
  store.commit('filterDetalToMyObject', state.getAuth.id);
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
  if (state?.selecteProduct?.id === product.id) {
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
  state.oneProductListCbed = res.listCbed;
  store.commit('getAllDetalByProduct', res);

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const editDetal = () => {
  if (!state.selectedDetal) return 0;
  router.push({ path: `/detal/edit/false/${state.selectedDetal.id}` });
};

const createCopy = () => {
  if (!state.selectedDetal) return 0;
  router.push({ path: `/detal/edit/true/${state.selectedDetal.id}` });
};

const createProduct = () => {
  router.push('/createproduct');
};

const createCopyProduct = () => {
  if (!state.selecteProduct) return 0;
  router.push({
    path: `/product/edit/true/${state.selecteProduct.id}`
  });
};

const editProduct = () => {
  if (!state.selecteProduct) return 0;

  router.push({
    path: `/product/edit/false/${state.selecteProduct.id}`
  });
};

const createCbed = () => {
  router.push({ path: '/cbed/create' });
};

const createCopyCbed = () => {
  if (!state.selectedCbEd?.id) return 0;

  router.push({ path: `/cbed/edit/true/${state.selectedCbEd?.id}` });
};

const editCbEd = () => {
  if (!state.selectedCbEd) return 0;
  router.push({ path: `/cbed/edit/false/${state.selectedCbEd?.id}` });
};

const keySearch = v => {
  store.commit('filterDetalToArticle', String(v));
};

const deleteDetal = async () => {
  if (!state.selectedDetal) return 0;
  await store.dispatch('deleteDetelyId', state.selectedDetal.id);
};

const deleteCbed = async () => {
  if (!state.selectedCbEd) return 0;
  await store.dispatch('deleteCbedById', state.selectedCbEd.id);
};

const deleteProduct = async () => {
  if (!state.selecteProduct) return 0;
  await store.dispatch('fetchDeleteProduct', state.selecteProduct.id);
};

const сolNotOperation = (arr_one, arr_two) => {
  let counter = 0;
  for (const item of arr_one) {
    for (const id of arr_two) {
      if (item.id == id) counter++;
    }
  }
  return counter;
};

const sortOperationDetal = () => {
  store.commit('sortByNonOperationDetal', state.detalOperation);
};

onMounted(async () => {
  state.loader = true;

  await store.dispatch('getAllDetals', { light: true });
  state.productOperation = await store.dispatch('fetchAllProductOperation');
  state.cbedOperation = await store.dispatch('fetchAllCbedOperation');
  state.detalOperation = await store.dispatch('fetchAllDetalOperation');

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
