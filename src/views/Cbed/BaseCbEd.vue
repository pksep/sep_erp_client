<template>
  <div class="main_cbed">
    <div class="block_cb_ed">
      <h3>База сборочных единиц</h3>
      <div class="main">
        <div class="main_table_control">
          <div>
            <TableProduct
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
            />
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
          <TableCbed
            @unmount_set_cbed="setCbed"
            :listCbed="state.oneProductListCbed"
          />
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
        <p class="name_parg">
          <span class="title_span">Наименование: </span
          ><span style="font-weight: bold">{{ state.selectedCbEd.name }}</span>
        </p>
        <p>
          <span class="title_span">Обозначение: </span
          ><span style="font-weight: bold">{{
            state.selectedCbEd.designation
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
          <p
            v-for="har in state.selectedCbEd.characteristic"
            :key="har"
            class="name_parg"
          >
            <span>{{ har.name }}({{ har.ez }}): </span>
            <span style="font-weight: bold">{{ har.znach }} </span>
          </p>
        </div>
        <div v-if="state.selectedCbEd.parametrs">
          <h3>Параметры</h3>
          <p
            v-for="par in state.selectedCbEd.parametrs"
            :key="par"
            class="name_parg"
          >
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
          :title="''"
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
    <ModalTechProcess
      v-if="state.techProcessIsShow"
      :key="state.techProcessKey"
      :entity-type="IzdType.cbed"
      :entity-id="state.selectedCbEd.id"
      :techProcessID="state.techProcessID"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    />
  </div>
</template>

<script setup lang="ts">
import { random, isEmpty } from 'lodash';
import NodeParent from '@/components/Materials/TableNode';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import TableSpetification from '@/components/CbEd/TableSptification';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import TableCbed from '@/components/CbEd/TableCbed';
import TableProduct from '@/components/BaseProduct/TableProduct';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { IzdType } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const authStore = useAuthStore();
const router = useRouter();
const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  tr_product: null,
  oneProductListCbed: [],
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

  productId: null,
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseCbed', 'changeEverything')
  )
});

const showModalNode = () => {
  if (!state.selectedCbEd) return false;
  if (typeof state.selectedCbEd.cbed == 'string')
    state.selectedCbEd.cbed = JSON.parse(state.selectedCbEd.cbed);
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEd?.id === cbed.id) return;
  state.show_node_modal = false;

  const res = await cbedStore.getOneCbEdById({
    id: cbed.id,
    modelsInclude: [
      ModuleInclude.document,
      ModuleInclude.detal,
      ModuleInclude.material,
      ModuleInclude.product
    ]
  });
  if (!res) return false;

  state.selectedCbEd = res;
  parseLocalSpetification(res);
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const parseLocalSpetification = obj => {
  state.materialList = obj.materialList;
  state.listPokDet = obj.listPokDet;
  state.listDetal = obj.listDetal;
  state.listCbed = obj.listCbed;
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id == product.id) {
    cbedStore.clearFilterCbedByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListCbed = [];
    state.selecteProduct = null;
    state.parametrs_product = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selecteProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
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

const deleteCbEd = () => {
  if (!state.selectedCbEd) return 0;

  cbedStore.deleteCbedById(state.selectedCbEd.id);
};

const showTechProcess = () => {
  if (isEmpty(state.selectedCbEd)) return false;
  if (!state.selectedCbEd.techProcesses) return false;
  state.techProcessID = state.selectedCbEd.techProcesses.id;
  state.techProcessIsShow = true;
  state.techProcessKey = random(1, 999);
};
</script>

<style scoped>
.main {
  width: fit-content;
}

td {
  height: 10px;
}

.scroll-table {
  height: 700px;
  width: 470px !important;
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

.right_info_block {
  width: 450px;
  margin-top: 20px;
  margin-left: 10px;
}

.main_cbed {
  display: flex;
}
</style>
