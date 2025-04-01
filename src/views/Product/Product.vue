<template>
  <div class="main_product_block" data-testid="Product-mainProductBlock">
    <div class="block_product" data-testid="Product-blockProduct">
      <h3 data-testid="Product-Title-Products">Изделия</h3>
      <TableProduct
        @unmount_set_product="setProduct"
        data-testid="Product-TableProduct"
      />
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="Product-btnControl"
      >
        <p>
          <button
            class="btn-small btn-add"
            @click="createProduct"
            data-testid="Product-Button-CreateProduct"
          >
            Создать
          </button>
          <button
            class="btn-small btn-add"
            @click="createCopy"
            data-testid="Product-Button-CreateCopy"
          >
            Создать копированием
          </button>
          <button
            class="btn-small"
            @click="editProduct"
            data-testid="Product-Button-EditProduct"
          >
            Редактировать
          </button>
        </p>
        <p>
          <button
            class="btn-small"
            @click="deleteProduct"
            data-testid="Product-Button-Archive"
          >
            В архив
          </button>
        </p>
      </div>
    </div>
    <div
      class="right_info_block"
      v-if="state.selecteProduct"
      data-testid="Product-rightInfoBlock"
    >
      <h3 data-testid="Product-Title-BriefInformation">
        Краткая Информация о изделии
      </h3>
      <div class="block" data-testid="Product-Block">
        <p data-testid="Product-Paragraph-Name">
          <span class="title_span" data-testid="Product-Text-Name"
            >Наименование:
          </span>
          <span
            style="font-weight: bold"
            npo-copy
            data-testid="Product-Text-name"
            >{{ state.selecteProduct.name }}</span
          >
        </p>
        <p>
          <span class="title_span" data-testid="Product-Text-Article"
            >Артикул:
          </span>
          <span
            style="font-weight: bold"
            npo-copy
            data-testid="Product-Text-article"
            >{{ state.selecteProduct.articl }}</span
          >
        </p>
        <p>
          <span class="title_span" data-testid="Product-Text-Responsible"
            >Ответственный:
          </span>
          <span style="font-weight: bold" data-testid="Product-Text-user">{{
            state.selecteProduct.user ? state.selecteProduct.user.login : ''
          }}</span>
        </p>
        <MediaSlider
          v-if="state.selecteProduct.documents.length"
          :data="state.selecteProduct.documents"
          :key="state.selecteProduct.documents"
          data-testid="Product-MediaSlider"
        />
        <button
          style="width: 98%"
          class="btn"
          @click="editProduct"
          data-testid="Product-Button-FullInformation"
        >
          Полная информация
        </button>
        <div>
          <h3 data-testid="Product-Title-Specification">
            Спецификация Изделия
          </h3>
          <TableSpetification
            :listCbed="state.listCbed"
            :listDetal="state.listDetal"
            :listPokDet="state.listPokDet"
            :materialList="state.materialList"
            :izd="state.selecteProduct"
            :type_izd="'izd'"
            data-testid="Product-TableSpecification"
          />
        </div>
        <div
          v-if="state.selecteProduct.characteristic"
          data-testid="Product-Block-Characteristics"
        >
          <h3>Характеристики</h3>
          <p
            v-for="har in state.selecteProduct.characteristic"
            :key="har"
            :data-testid="`Product-Paragraph-Characteristic${har.name}`"
          >
            <span>{{ har?.name }}({{ har?.ez }}): </span>
            <span style="font-weight: bold">{{ har?.znach }} </span>
          </p>
        </div>
        <div
          v-if="state.selecteProduct.parametrs"
          data-testid="Product-Block-Parameters"
        >
          <h3>Параметры</h3>
          <p
            v-for="par in state.selecteProduct.parametrs"
            :key="par"
            :data-testid="`Product-Paragraph-Parameter${par.name}`"
          >
            <span>{{ par?.name }}({{ par?.ez }}): </span>
            <span style="font-weight: bold">{{ par?.znach }} </span>
          </p>
        </div>
        <h3
          class="link_h3"
          @click="showTechProcess"
          v-if="state.selecteProduct?.techProcesses"
          data-testid="Product-Title-TechnologyProcess"
        >
          Технологический процес
          <span style="font-size: 12px" data-testid="Product-Text-Operations">
            ({{
              state.selecteProduct?.techProcesses?.operations?.length || 0
            }}
            операции)</span
          >
        </h3>
        <h3
          v-else
          class="link_h3"
          @click="createTechProcess"
          data-testid="Product-Title-AddTechnologyProcess"
        >
          Добавить технологический процесс
        </h3>
        <div data-testid="Product-Block-Description">
          <span data-testid="Product-Description">Description / Note</span>
          <textarea
            maxlength="250"
            style="width: 90%; height: 120px"
            cols="30"
            rows="10"
            :value="state.selecteProduct.description"
            data-testid="Product-Textarea-Description"
          >
          </textarea>
        </div>
        <TableDocument
          v-if="state.selecteProduct.documents.length"
          :documents="state.selecteProduct.documents"
          :key="state.selecteProduct.id"
          :title="''"
          data-testid="Product-TableDocument"
        />
        <h3
          class="link_h3"
          @click="showModalNode"
          data-testid="Product-Title-Belonging"
        >
          Принадлежность
        </h3>
        <NodeParent
          v-if="state.selecteProduct && state.show_node_modal"
          :izd="state.selecteProduct"
          :key="state.key_node_modal"
          :no_show_det="'true'"
          :no_show_cb="'true'"
          :css="'full'"
          :title="' '"
          data-testid="Product-NodeParent"
        />
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="Product-Loader" />
    <ModalTechProcess
      v-if="state.techProcessKey"
      :key="state.techProcessKey"
      :entity-id="state.selecteProduct?.id"
      :entity-type="IzdType.product"
      :documents="state.selecteProduct.documents"
      @unmount="unmount_tech_process"
      :techProcessID="state.selecteProduct?.techProcesses?.id"
      :data-testid="`Product-ModalTechProcess${state.selecteProduct?.techProcesses?.id}`"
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
import TableSpetification from '@/components/CbEd/TableSptification';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import TableProduct from '@/components/BaseProduct/TableProduct';
import { useProductStore } from '@/stores/product';
import { IzdType } from '@sep-erp-server/zod-shared';
import { ModuleInclude } from '@sep-erp-server/zod-shared';

const productStore = useProductStore();
const authStore = useAuthStore();
const router = useRouter();
const state = reactive({
  selecteProduct: null,
  tr: null,
  techProcessID: null,
  techProcessKey: null,
  show_node_modal: false,
  key_node_modal: random(1, 999),

  materialList: [],
  listPokDet: [],
  listDetal: [],
  listCbed: [],

  loader: false,

  allProduct: computed(() => productStore.allProduct),
  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProduct', 'changeEverything')
  )
});

const unmount_tech_process = tp => {
  if (!tp?.id) return false;

  state.selecteProduct.techProcesses = tp;
  state.selecteProduct.techProcesses.operations = tp.opers;
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id === product.id) return;
  state.loader = true;

  state.show_node_modal = false;
  if (!product) return false;
  const res = await productStore.getAllProductById({
    id: product.id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.cbed,
      ModuleInclude.document,
      ModuleInclude.material
    ]
  });
  if (!res) return false;

  state.selecteProduct = res;
  productStore.setOneProduct(res);
  parseLocalSpetification(res);

  const { techProcesses } = await productStore.getOneProductTechProcess(res.id);
  if (techProcesses) state.selecteProduct.techProcesses = techProcesses;

  state.tr = eSelectSpan(state.tr, e);
  state.loader = false;
};

const createTechProcess = () => (state.techProcessKey = random(1, 999));

const showModalNode = () => {
  state.show_node_modal = !state.show_node_modal;
  state.key_node_modal = random(1, 999);
};

const parseLocalSpetification = obj => {
  state.materialList = obj.materialList;
  state.listPokDet = obj.listPokDet;
  state.listDetal = obj.listDetal;
  state.listCbed = obj.listCbed;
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

  await productStore.fetchDeleteProduct(state.selecteProduct.id);
};

const showTechProcess = () => {
  if (isEmpty(state.selecteProduct)) return false;
  if (!state.selecteProduct.techProcesses) return false;
  state.techProcessID = state.selecteProduct.techProcesses.id;
  state.techProcessKey = random(1, 999);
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
