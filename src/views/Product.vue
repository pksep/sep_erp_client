<template>
  <div class="main_product_block">
    <div class="block_product">
      <h3>Изделия</h3>
      <TableProduct
        @unmount_set_product="setProduct"
        @unmount_db_set_product="infoModalProduct"
      />
      <!-- <PaginationCbedTable
        paginationFetchName="getAllProductPagination"
        :isShowResponsibleFilter="false"
        itemsGetterName="allProduct"
        clearAllItemsMutationName="clearProduct"
        totalItemsCountGetterName="allProductsCount"
        :withOperationsItemsCount="state.withOperationsProductsCount.length"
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
              <span class="exclamation_item" v-if="product.attention">!</span>
            </td>
          </tr>
        </template>
      </PaginationCbedTable> -->
      <div class="btn-control" v-if="state.hasAcess">
        <p>
          <button class="btn-small btn-add" @click="createProduct">
            Создать
          </button>
          <button class="btn-small btn-add" @click="createCopy">
            Создать копированием
          </button>
          <button class="btn-small" @click="editProduct">Редактировать</button>
        </p>
        <p>
          <button class="btn-small" @click="deleteProduct">В архив</button>
        </p>
      </div>
    </div>

    <div class="right_info_block" v-if="state.selecteProduct">
      <h3>Краткая Информация о изделии</h3>
      <div class="block">
        <p>
          <span class="title_span">Наименование: </span>
          <span style="font-weight: bold">{{ state.selecteProduct.name }}</span>
        </p>
        <p>
          <span class="title_span">Артикул: </span>
          <span style="font-weight: bold">{{
            state.selecteProduct.articl
          }}</span>
        </p>
        <p>
          <span class="title_span">Ответственный: </span>
          <span style="font-weight: bold">{{
            state.selecteProduct.user ? state.selecteProduct.user.login : ''
          }}</span>
        </p>
        <MediaSlider
          v-if="state.selecteProduct.documents.length"
          :data="state.selecteProduct.documents"
          :key="state.selecteProduct.documents"
        />
        <button
          style="width: 98%"
          class="btn"
          v-if="selectedCbEd"
          @click="editProduct"
        >
          Полная информация
        </button>
        <div>
          <h3>Спецификация Изделия</h3>
          <TableSpetification
            :listCbed="state.listCbed"
            :listDetal="state.listDetal"
            :listPokDet="state.listPokDet"
            :materialList="state.materialList"
            :izd="state.selecteProduct"
            :type_izd="'izd'"
          />
        </div>
        <div v-if="state.selecteProduct.characteristic">
          <h3>Характеристики</h3>
          <p v-for="har in state.selecteProduct.characteristic" :key="har">
            <span>{{ har?.name }}({{ har?.ez }}): </span>
            <span style="font-weight: bold">{{ har?.znach }} </span>
          </p>
        </div>
        <div v-if="state.selecteProduct.parametrs">
          <h3>Параметры</h3>
          <p v-for="par in state.selecteProduct.parametrs" :key="par">
            <span>{{ par?.name }}({{ par?.ez }}): </span>
            <span style="font-weight: bold">{{ par?.znach }} </span>
          </p>
        </div>

        <h3
          class="link_h3"
          @click="showTechProcess"
          v-if="state.selecteProduct?.techProcesses"
        >
          Технологический процес
          <span style="font-size: 12px">
            ({{
              state.selecteProduct?.techProcesses?.operations?.length || 0
            }}
            операции)</span
          >
        </h3>
        <h3 v-else class="link_h3" @click="createTechProcess">
          Добавить технологический процесс
        </h3>

        <div>
          <span>Описание / Примечание</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.selecteProduct.description"
          >
          </textarea>
        </div>

        <TableDocument
          v-if="state.selecteProduct.documents.length"
          :documents="state.selecteProduct.documents"
          :key="state.selecteProduct.id"
        />

        <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
        <NodeParent
          v-if="state.selecteProduct && state.show_node_modal"
          :izd="state.selecteProduct"
          :key="state.key_node_modal"
          :no_show_det="'true'"
          :no_show_cb="'true'"
          :css="'full'"
          :title="' '"
        />
      </div>
    </div>
    <Loader v-if="state.loader" />
    <TechProcess
      v-if="state.techProcessKey"
      :key="state.techProcessKey"
      :type_open="state.type_open_techprocess"
      :izd="state.selecteProduct"
      :izd_type="'product'"
      :documents="state.selecteProduct.documents"
      @unmount="unmount_tech_process"
      :techProcessID="state.selecteProduct?.techProcesses?.id"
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
import TableSpetification from '@/components/CbEd/TableSptification';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
// import PaginationCbedTable from '@/UI/BasePaginationTable';
import TableProduct from '@/components/BaseProduct/TableProduct';

const store = useStore();
const router = useRouter();
const state = reactive({
  selecteProduct: null,
  tr: null,
  // withOperationsProductsCount: 0,
  techProcessID: null,
  techProcessKey: null,
  type_open_techprocess: 'edit',
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  loader: false,

  allProduct: computed(() => store.getters.allProduct),
  getAuth: computed(() => store.getters.getAuth),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess('baseProduct', 'changeEverything')
  )
});

const unmount_tech_process = tp => {
  state.type_open_techprocess = null;
  if (!tp?.id) return false;

  state.selecteProduct.techProcesses = tp;
  state.selecteProduct.techProcesses.operations = tp.opers;
};

const setProduct = async ({ product, e }) => {
  state.loader = true;

  state.show_node_modal = false;
  if (!product) return false;
  const res = await store.dispatch('getAllProductById', product.id);
  if (!res) return false;

  state.selecteProduct = res;
  store.commit('setOneProduct', res);
  parseLocalSpetification(res);

  const { techProcesses } = await store.dispatch(
    'getOneProductTechProcess',
    res.id
  );
  if (techProcesses) state.selecteProduct.techProcesses = techProcesses;

  state.tr = eSelectSpan(state.tr, e);
  state.loader = false;
};

const createTechProcess = () => {
  state.techProcessKey = random(1, 999);
  state.type_open_techprocess = 'create';
};

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const parseLocalSpetification = obj => {
  const res = parseSpetification(obj);
  state.materialList = res.materialList;
  state.listPokDet = res.listPokDet;
  state.listDetal = res.listDetal;
  state.listCbed = res.listCbed;
};

const editProduct = () => {
  if (!state.selecteProduct) return 0;

  router.push({
    path: `/product/edit/false/${state.selecteProduct.id}`
  });
};

const createProduct = () => {
  router.push('/createproduct');
};

const createCopy = () => {
  if (!state.selecteProduct) return 0;

  router.push({
    path: `/product/edit/true/${state.selecteProduct.id}`
  });
};

const deleteProduct = async () => {
  if (!state.selecteProduct) return 0;

  await store.dispatch('fetchDeleteProduct', state.selecteProduct.id);
};

const showTechProcess = () => {
  if (isEmpty(state.selecteProduct)) return false;
  if (!state.selecteProduct.techProcesses) return false;
  state.techProcessID = state.selecteProduct.techProcesses.id;
  state.techProcessKey = random(1, 999);
  state.type_open_techprocess = 'create';
};
</script>

<style scoped>
.block_cb_ed {
  width: 870px;
}

.table-base-detal {
  float: left;
  width: 500px;
}

.scroll-table {
  height: 700px;
}

.tb-title {
  height: 50px;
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

td {
  height: 10px;
}

.main_table_control {
  display: flex;
}

.block_product {
  width: 500px;
}

.right_info_block {
  width: 450px;
  margin-left: 40px;
}

.main_product_block {
  display: flex;
}
</style>
