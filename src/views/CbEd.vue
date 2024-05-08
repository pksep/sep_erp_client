<template>
  <div class="main_cbed">
    <div class="block_cb_ed">
      <h3>База сборочных единиц</h3>
      <div class="main">
        <div class="main_table_control">
          <div>
            <div class="scroll-table">
              <table class="table-base-detal">
                <tr>
                  <th style="font-size: 12px">
                    Кол-во: {{ state.allProduct.length }}
                  </th>
                  <th style="font-size: 12px">
                    Без операций:
                    {{
                      сolNotOperation(state.allProduct, state.productOperation)
                    }}
                  </th>
                  <th style="font-size: 12px">
                    <span class="hover tooltip" @click="sortOperationProduct"
                      >Сортировать
                      <span class="tooltiptext"
                        >Показать
                        {{
                          state.allProduct.length ===
                          state.productOperation.length
                            ? 'все'
                            : 'без операций'
                        }}
                      </span>
                    </span>
                  </th>
                </tr>
                <tbody class="fixed_table_10">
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
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                </tr>
              </table>
            </div>
            <div class="btn-control" v-if="state.hasAcess">
              <p>
                <button class="btn-small btn-add" @click="createProduct">
                  Создать
                </button>
                <button class="btn-small btn-add" @click="createCopyProduct">
                  Создать копированием
                </button>
                <button class="btn-small" @click="editProduct">
                  Редактировать
                </button>
              </p>
            </div>
          </div>
          <PaginationCbedTable @unmount_click_item="setCbed" />
          <!-- <div class="scroll-table">
            <QuickFilter
              @attention="sortToAttention"
              @date_first="sortToDate"
              @my_object="sortToMyObject"
            />
            <table class="table-base-detal">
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
                      :placeholder="'Поиск по Артиклу Артиклу и Наименованию'"
                      @unmount="keySearch"
                    />
                  </td>
                </tr>
              </tbody>
              <tr
                v-for="cb in state.allCbed"
                :key="cb"
                class="td-row"
                @click="e => setCbed(cb, e.target.parentElement)"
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
              <tr>
                <td></td>
                <td></td>
                <td></td>
              </tr>
            </table>
          </div> -->
        </div>
        <div class="btn-control" v-if="state.hasAcess">
          <p>
            <button class="btn-small btn-add" @click="create">Создать</button>
            <button class="btn-small btn-add" @click="createCopy">
              Создать копированием
            </button>
            <button class="btn-small" @click="editCbEd">Редактировать</button>
          </p>
          <p>
            <button class="btn-small" @click="deleteCbEd">В архив</button>
          </p>
        </div>
      </div>
    </div>

    <div class="right_info_block" v-if="state.selectedCbEd">
      <h3>Краткая Информация о сборочной единице</h3>
      <div class="block">
        <p>
          <span class="title_span">Наименование: </span
          ><span style="font-weight: bold">{{ state.selectedCbEd.name }}</span>
        </p>
        <p>
          <span class="title_span">Артикул: </span
          ><span style="font-weight: bold">{{
            state.selectedCbEd.articl
          }}</span>
        </p>
        <MediaSlider
          v-if="state.selectedCbEd.documents.length"
          :data="state.selectedCbEd.documents"
          :key="state.selectedCbEd.documents"
        />
        <button
          style="width: 98%"
          class="btn"
          v-if="state.selectedCbEd"
          @click="editCbEd"
        >
          Полная информация
        </button>
        <div>
          <h3>Спецификация Сборочной единицы</h3>
          <TableSpetification
            :listCbed="state.listCbed"
            :listDetal="state.listDetal"
            :listPokDet="state.listPokDet"
            :materialList="state.materialList"
            :izd="state.selectedCbEd"
            :type_izd="'cbed'"
          />
        </div>
        <div v-if="state.selectedCbEd.characteristic">
          <h3>Характеристики</h3>
          <p v-for="har in state.selectedCbEd.characteristic" :key="har">
            <span>{{ har.name }}({{ har.ez }}): </span>
            <span style="font-weight: bold">{{ har.znach }} </span>
          </p>
        </div>
        <div v-if="state.selectedCbEd.parametrs">
          <h3>Параметры</h3>
          <p v-for="par in state.selectedCbEd.parametrs" :key="par">
            <span>{{ par.name }}({{ par.ez }}): </span>
            <span style="font-weight: bold">{{ par.znach }} </span>
          </p>
        </div>
        <div>
          <h3>Описание / Примечание</h3>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            :value="state.selectedCbEd.description"
          >
          </textarea>
        </div>
        <h3
          class="link_h3"
          @click="showTechProcess"
          v-if="state.selectedCbEd.techProcesses"
        >
          Технологический процес
        </h3>
        <TableDocument
          v-if="state.selectedCbEd.documents.length"
          :key="state.selectedCbEd.id"
          :documents="state.selectedCbEd.documents"
        />
        <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
        <NodeParent
          v-if="state.selectedCbEd && state.show_node_modal"
          :izd="state.selectedCbEd"
          :key="state.key_node_modal"
          :no_show_det="'true'"
          :css="'full'"
          :title="' '"
        />
      </div>
    </div>
    <Loader v-if="state.loader" />
    <TechProcess
      v-if="state.techProcessIsShow"
      :key="state.techProcessKey"
      :izd_type="'cbed'"
      :techProcessID="state.techProcessID"
    />
    <ProductModalInfo
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
  </div>
</template>

<script setup>
import { random, isEmpty } from 'lodash';
import NodeParent from '@/components/Materials/TableNode';
import { useStore } from 'vuex';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { eSelectSpan, parseSpetification } from '@/js/methods';
import TableDocument from '@/components/FileBase/TableDocument';
import TechProcess from '@/components/BaseDetal/TechProcessModal';
import ProductModalInfo from '@/components/BaseProduct/ProductModal';
import TableSpetification from '@/components/CbEd/TableSptification';
import { computed, onMounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import PaginationCbedTable from '../components/CbEd/PaginationCbedTable.vue';

const store = useStore();
const router = useRouter();
const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,

  techProcessIsShow: false,
  techProcessKey: random(1, 999),
  techProcessID: null,
  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],
  productModalKey: random(1, 999),
  parametrs_product: null,

  show_node_modal: false,
  key_node_modal: random(1, 999),

  productOperation: [],
  cbedOperation: [],

  loader: false,

  allCbed: computed(() => store.getters.allCbed),
  allProduct: computed(() => store.getters.allProduct),
  getAuth: computed(() => store.getters.getAuth),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess('baseCbed', 'changeEverything')
  )
});

const showModalNode = () => {
  if (!state.selectedCbEd) return false;
  if (typeof state.selectedCbEd.cbed == 'string')
    state.selectedCbEd.cbed = JSON.parse(state.selectedCbEd.cbed);
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const setCbed = async ({ item, parentElement }) => {
  state.show_node_modal = false;

  const res = await store.dispatch('getOneCbEdById', item.id);
  if (!res) return false;

  state.selectedCbEd = res;
  parseLocalSpetification(res);
  store.commit('setOneCbed', res);

  state.tr_cb = eSelectSpan(state.tr_cb, parentElement);
};

// const sortToAttention = () => {
//   store.commit('filterToAttentionCbed');
// };

// const sortToDate = () => {
//   store.commit('filterCbedToDate');
// };

// const sortToMyObject = () => {
//   store.commit('filterCbedToMyObject', state.getAuth.id);
// };

const parseLocalSpetification = obj => {
  const res = parseSpetification(obj);
  state.materialList = res.materialList;
  state.listPokDet = res.listPokDet;
  state.listDetal = res.listDetal;
  state.listCbed = res.listCbed;
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const setProduct = async (product, e) => {
  if (state.selecteProduct?.id == product.id) {
    store.commit('clearFilterCbedByProduct');
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    state.parametrs_product = null;
    return;
  }

  const res = await store.dispatch('getAllProductById', product.id);
  if (!res) return false;
  state.selecteProduct = res;
  store.commit('setOneProduct', res);
  store.commit('getAllCbEdByProduct', res);

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const editCbEd = () => {
  if (!state.selectedCbEd) return 0;

  router.push({ path: `/cbed/edit/false/${state.selectedCbEd?.id}` });
};

const create = () => {
  router.push({ path: '/cbed/create' });
};

const createCopy = () => {
  if (!state.selectedCbEd) return 0;

  router.push({ path: `/cbed/edit/true/${state.selectedCbEd?.id}` });
};

const createProduct = () => {
  router.push('/createproduct');
};

const createCopyProduct = () => {
  if (!state.selecteProduct) return 0;

  router.push({
    path: `/product/edit/true/${state.selecteProduct?.id}`
  });
};

const editProduct = () => {
  if (!state.selecteProduct) return 0;

  router.push({
    path: `/product/edit/false/${state.selecteProduct?.id}`
  });
};

// const keySearch = v => {
//   store.commit('searchCbed', String(v));
// };

const keySearchProduct = v => {
  store.commit('searchProduct', String(v));
};

const deleteCbEd = () => {
  if (!state.selectedCbEd) return 0;

  state.deleteCbedById(state.selectedCbEd.id);
};

const sortOperationProduct = () => {
  store.commit('sortByNonOperationProduct', state.productOperation);
};

// const sortOperationCbed = () => {
//   store.commit('sortByNonOperationCbed', state.cbedOperation);
// };

const сolNotOperation = (arr_one, arr_two) => {
  let counter = 0;
  for (const item of arr_one) {
    for (const id of arr_two) {
      if (item.id == id) counter++;
    }
  }
  return counter;
};

const showTechProcess = () => {
  if (isEmpty(state.selectedCbEd)) return false;
  if (!state.selectedCbEd.techProcesses) return false;
  state.techProcessID = state.selectedCbEd.techProcesses.id;
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};

onMounted(async () => {
  state.loader = true;
  await store.dispatch('getAllProduct', { light: true });
  await store.dispatch('getAllCbed', { light: true });

  state.productOperation = await store.dispatch('fetchAllProductOperation');
  state.cbedOperation = await store.dispatch('fetchAllCbedOperation');
  state.loader = false;
});
</script>

<style scoped>
/* .table-base-detal {
  float: left;
  width: 470px;
} */

.main {
  width: fit-content;
}

td {
  height: 10px;
}

/* .scroll-table {
  height: 700px;
} */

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

.right_info_block {
  width: 450px;
  margin-top: 20px;
  margin-left: 10px;
}

.main_cbed {
  display: flex;
}
</style>
