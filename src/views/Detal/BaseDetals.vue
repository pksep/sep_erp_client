<template>
  <div data-testid="BaseDetals">
    <h3 data-testid="BaseDetals-Title">База деталей</h3>
    <div class="main">
      <div class="main_table_control">
        <div>
          <div class="scroll-table">
            <TableProduct
              data-testid="BaseDetals-TableProduct-ProductTable"
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
            />
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button
                class="btn-small btn-add"
                @click="createProduct"
                data-testid="BaseDetals-Button-CreateProduct"
              >
                Создать
              </button>
              <button
                class="btn-small btn-confirm"
                @click="createCopyProduct"
                data-testid="BaseDetals-Button-CreateCopyProduct"
              >
                Создать копированием
              </button>
              <button
                class="btn-small"
                @click="editProduct"
                data-testid="BaseDetals-Button-EditProduct"
              >
                Редактировать
              </button>
            </p>
            <p>
              <button
                class="btn-small"
                @click="deleteProduct"
                data-testid="BaseDetals-Button-ArchiveProduct"
              >
                В архив
              </button>
            </p>
          </div>
        </div>
        <div>
          <div class="scroll-table">
            <TableCbed
              data-testid="BaseDetals-TableCbed-CbedTable"
              @unmount_set_cbed="setCbed"
              @unmount_db_set_cbed="infoModalCbed"
              :listCbed="state.oneProductListCbed"
            />
          </div>
          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button
                class="btn-small btn-add"
                @click="createCbed"
                data-testid="BaseDetals-Button-CreateCbed"
              >
                Создать
              </button>
              <button
                class="btn-small btn-confirm"
                @click="createCopyCbed"
                data-testid="BaseDetals-Button-CreateCopyCbed"
              >
                Создать копированием
              </button>
              <button
                class="btn-small"
                @click="editCbEd"
                data-testid="BaseDetals-Button-EditCbed"
              >
                Редактировать
              </button>
            </p>
            <p>
              <button
                class="btn-small"
                @click="deleteCbed"
                data-testid="BaseDetals-Button-ArchiveCbed"
              >
                В архив
              </button>
            </p>
          </div>
        </div>
        <div>
          <TableDetal
            data-testid="BaseDetals-TableDetal-DetalTable"
            @unmount_set_detal="setDetals"
            @unmount_db_set_detal="infoDetal"
            :listDetal="state.oneProductListDetal"
          />

          <div class="btn-control" v-if="state.hasAcess">
            <p>
              <button
                class="btn-small btn-add"
                @click="router.push('/detal/add')"
                data-testid="BaseDetals-Button-CreateDetal"
              >
                Создать
              </button>
              <button
                class="btn-small btn-confirm"
                @click="createCopy"
                data-testid="BaseDetals-Button-CreateCopyDetal"
              >
                Создать копированием
              </button>
              <button
                class="btn-small"
                @click="editDetal"
                data-testid="BaseDetals-Button-EditDetal"
              >
                Редактировать
              </button>
            </p>
            <p>
              <button
                class="btn-small"
                @click="deleteDetal"
                data-testid="BaseDetals-Button-ArchiveDetal"
              >
                В архив
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
    <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
      :data-testid="`BaseDetals-ModalDetal-DetalModal${state.parametrs_detal}`"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
      :data-testid="`BaseDetals-ModalCbed-CbedModal${state.parametrs_cbed}`"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
      :data-testid="`BaseDetals-ModalProduct-ProductModal${state.parametrs_product}`"
    />

    <ModalPromptMini
      v-if="state.keyPromptMini"
      :key="state.keyPromptMini"
      :text="'При архивации этой сущности, некоторые наборы станут неактуальными. Желаете продолжить?'"
      @unmount="unmountPrompt"
    />
    <Loader data-testid="BaseDetals-Loader-Loader" v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import {
  eSelectSpan,
  IzdType,
  SpetificationEntityKeys
} from '@sep-erp-server/zod-shared';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import TableCbed from '@/components/CbEd/TableCbed';
import TableDetal from '@/components/BaseDetal/TableDetal';
import TableProduct from '@/components/BaseProduct/TableProduct';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { useAssembleStore } from '@/stores/assemble';
import ModalPromptMini from '@/UI/ModalPromptMini.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();
const router = useRouter();

const state = reactive({
  selectedCbEd: null,
  selecteProduct: null,
  tr_cb: null,
  keyPromptMini: null,
  selectEntityType: IzdType.product,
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
  oneProductListCbed: [],
  oneProductListDetal: [],
  loader: false,

  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

const unmountPrompt = async (data: boolean): Promise<void> => {
  if (data) {
    switch (state.selectEntityType) {
      case IzdType.product:
        await productStore.fetchDeleteProduct(state.selecteProduct.id);
        break;
      case IzdType.cbed:
        await cbedStore.deleteCbedById(state.selectedCbEd.id);
        break;
      case IzdType.detal:
        await detalStore.deleteDetelyId(state.selectedDetal.id);
        break;
    }
  }
  state.keyPromptMini = null;
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
};

const setDetals = async ({ detal, e }) => {
  if (state.selectedDetal?.id === detal.id) return;
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  state.selectedDetal = res;
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e);
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListDetal = [];
    return (state.selectedCbEd = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selectedCbEd = res;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selecteProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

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

const deleteDetal = async () => {
  if (!state.selectedDetal) return 0;
  const entities = await assembleStore.fetchFindRelativeInKitBychild(
    state.selectedDetal.id,
    SpetificationEntityKeys.listDetal
  );
  state.loader = false;
  if (entities?.length) {
    state.selectEntityType = IzdType.detal;
    state.keyPromptMini = random(1, 999);
  } else await detalStore.deleteDetelyId(state.selectedDetal.id);
};

const deleteCbed = async () => {
  if (!state.selectedCbEd) return 0;
  const entities = await assembleStore.fetchFindRelativeInKitBychild(
    state.selectedCbEd.id,
    SpetificationEntityKeys.listCbed
  );
  state.loader = false;
  if (entities?.length) {
    state.selectEntityType = IzdType.cbed;
    state.keyPromptMini = random(1, 999);
  } else await cbedStore.deleteCbedById(state.selectedCbEd.id);
};

const deleteProduct = async () => {
  if (!state.selecteProduct) return 0;
  const count = await assembleStore.fetchСountActiveKitsById(
    state.selecteProduct.id,
    IzdType.product
  );
  state.loader = false;
  if (Number(count)) {
    state.selectEntityType = IzdType.product;
    state.keyPromptMini = random(1, 999);
  } else await productStore.fetchDeleteProduct(state.selecteProduct.id);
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
