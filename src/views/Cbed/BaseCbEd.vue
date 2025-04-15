<template>
  <div class="main_cbed" data-testid="BaseCbEd-MainContainer">
    <div class="block_cb_ed" data-testid="BaseCbEd-BlockContainer">
      <h3 data-testid="BaseCbEd-title">База сборочных единиц</h3>
      <div class="main" data-testid="BaseCbEd-main-content">
        <div class="main_table_control" data-testid="BaseCbEd-table-control">
          <div data-testid="BaseCbEd-table-ProductContainer">
            <TableProduct
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
              data-testid="BaseCbEd-table-product"
            />
            <div
              class="btn-control"
              v-if="state.hasAcess"
              data-testid="BaseCbEd-btn-control"
            >
              <p data-testid="BaseCbEd-btn-control-buttons">
                <button
                  class="btn-small btn-add"
                  @click="createProduct"
                  data-testid="BaseCbEd-btn-create-product"
                >
                  Создать
                </button>
                <button
                  class="btn-small btn-add"
                  @click="createCopyProduct"
                  data-testid="BaseCbEd-btn-create-copy-product"
                >
                  Создать копированием
                </button>
                <button
                  class="btn-small"
                  @click="editProduct"
                  data-testid="BaseCbEd-btn-edit-product"
                >
                  Редактировать
                </button>
              </p>
            </div>
          </div>
          <TableCbed
            @unmount_set_cbed="setCbed"
            :listCbed="state.oneProductListCbed"
            data-testid="BaseCbEd-table-cbed"
          />
        </div>
        <div
          class="btn-control"
          v-if="state.hasAcess"
          data-testid="BaseCbEd-btn-control-archive"
        >
          <p data-testid="BaseCbEd-btn-control-archive-buttons">
            <button
              class="btn-small btn-add"
              @click="create"
              data-testid="BaseCbEd-btn-create"
            >
              Создать
            </button>
            <button
              class="btn-small btn-add"
              @click="createCopy"
              data-testid="BaseCbEd-btn-create-copy"
            >
              Создать копированием
            </button>
            <button
              class="btn-small"
              @click="editCbEd"
              data-testid="BaseCbEd-btn-edit-cbed"
            >
              Редактировать
            </button>
          </p>
          <p data-testid="BaseCbEd-btn-control-archive-archive">
            <button
              class="btn-small"
              @click="deleteCbEd"
              data-testid="BaseCbEd-btn-archive"
            >
              В архив
            </button>
          </p>
        </div>
      </div>
    </div>

    <div
      class="right_info_block"
      v-if="state.selectedCbEd"
      data-testid="BaseCbEd-right-info-block"
    >
      <h3 data-testid="BaseCbEd-right-info-title">
        Краткая Информация о сборочной единице
      </h3>
      <div class="block" data-testid="BaseCbEd-right-info-content">
        <p data-testid="BaseCbEd-right-info-name">
          <span class="title_span">Наименование: </span
          ><span
            style="font-weight: bold"
            npo-copy
            data-testid="BaseCbEd-right-info-name-value"
            >{{ state.selectedCbEd.name }}</span
          >
        </p>
        <p data-testid="BaseCbEd-right-info-designation">
          <span class="title_span">Обозначение: </span
          ><span
            style="font-weight: bold"
            data-testid="BaseCbEd-right-info-designation-value"
            >{{ state.selectedCbEd.designation }}</span
          >
        </p>
        <MediaSlider
          v-if="state.selectedCbEd.documents.length"
          :data="state.selectedCbEd.documents"
          :key="state.selectedCbEd.documents"
          data-testid="BaseCbEd-media-slider"
        />
        <button
          style="width: 98%"
          class="btn"
          v-if="state.selectedCbEd"
          @click="editCbEd"
          data-testid="BaseCbEd-btn-full-info"
        >
          Полная информация
        </button>
        <div data-testid="BaseCbEd-specification">
          <h3 data-testid="BaseCbEd-specification-title">
            Спецификация Сборочной единицы
          </h3>
          <TableSpetification
            :listCbed="state.listCbed"
            :listDetal="state.listDetal"
            :listPokDet="state.listPokDet"
            :materialList="state.materialList"
            :izd="state.selectedCbEd"
            :type_izd="'cbed'"
            data-testid="BaseCbEd-table-specification"
          />
        </div>
        <div
          v-if="state.selectedCbEd.characteristic"
          data-testid="BaseCbEd-characteristics"
        >
          <h3 data-testid="BaseCbEd-characteristics-title">Характеристики</h3>
          <p
            v-for="har in state.selectedCbEd.characteristic"
            :key="har"
            :data-testid="`BaseCbEd-characteristics-${toPascalCase(har.name)}`"
          >
            <span data-testid="BaseCbEd-characteristics-item-name"
              >{{ har.name }}({{ har.ez }}):
            </span>
            <span
              style="font-weight: bold"
              data-testid="BaseCbEd-characteristics-item-value"
              >{{ har.znach }}
            </span>
          </p>
        </div>
        <div
          v-if="state.selectedCbEd.parametrs"
          data-testid="BaseCbEd-parameters"
        >
          <h3 data-testid="BaseCbEd-parameters-title">Параметры</h3>
          <p
            v-for="par in state.selectedCbEd.parametrs"
            :key="par.name"
            :data-testid="`BaseCbEd-parameters-${toPascalCase(par.name)}`"
          >
            <span data-testid="BaseCbEd-parameters-item-name"
              >{{ par.name }}({{ par.ez }}):
            </span>
            <span
              style="font-weight: bold"
              data-testid="BaseCbEd-parameters-item-value"
              >{{ par.znach }}
            </span>
          </p>
        </div>
        <div data-testid="BaseCbEd-description">
          <h3 data-testid="BaseCbEd-description-title">
            Описание / Примечание
          </h3>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            :value="state.selectedCbEd.description"
            data-testid="BaseCbEd-description-textarea"
          >
          </textarea>
        </div>
        <h3
          class="link_h3"
          @click="showTechProcess"
          v-if="state.selectedCbEd.techProcesses"
          data-testid="BaseCbEd-tech-process-link"
        >
          Технологический процес
        </h3>
        <TableDocument
          :title="''"
          v-if="state.selectedCbEd.documents.length"
          :key="state.selectedCbEd.id"
          :documents="state.selectedCbEd.documents"
          data-testid="BaseCbEd-table-document"
        />
        <h3
          class="link_h3"
          @click="showModalNode"
          data-testid="BaseCbEd-modal-node-link"
        >
          Принадлежность
        </h3>
        <NodeParent
          v-if="state.selectedCbEd && state.show_node_modal"
          :izd="state.selectedCbEd"
          :key="state.key_node_modal"
          :no_show_det="'true'"
          :css="'full'"
          :title="' '"
          data-testid="BaseCbEd-node-parent"
        />
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="BaseCbEd-loader" />
    <ModalTechProcess
      v-if="state.techProcessIsShow"
      :key="state.techProcessKey"
      :entity-type="IzdType.cbed"
      :entity-id="state.selectedCbEd.id"
      :techProcessID="state.techProcessID"
      :data-testid="`BaseCbEd-Modal-TechProcess${state.techProcessID}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`BaseCbEd-Modal-Product${state.parametrs_product}`"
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

import { toPascalCase } from '@/utils';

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
