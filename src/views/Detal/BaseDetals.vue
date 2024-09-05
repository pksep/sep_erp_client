<template>
  <main class="detailsdb">
    <div class="detailsdb__header">
      <h3 class="detailsdb__title">База изделий, сборок и деталей</h3>
      <div class="detailsdb__filters">
        <YButton
          class="detailsdb__btn"
          type="secondary"
          size="small"
          backgroundColor="#fff"
        >
          Сортировать по отметке
        </YButton>
        <YButton
          class="detailsdb__btn"
          type="secondary"
          size="small"
          backgroundColor="#fff"
        >
          Сортировать по дате создания
        </YButton>
        <YButton
          class="detailsdb__btn"
          type="secondary"
          size="small"
          backgroundColor="#fff"
        >
          Показать мои
        </YButton>
        <YButton
          class="detailsdb__btn"
          type="secondar"
          size="small"
          disabled
        >
            Сбросить
        </YButton>

      </div>
    </div>
    <section class="detailsdb__tables">
    <TableProduct
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
    />

    <TableCbed
      @unmount_set_cbed="setCbed"
      @unmount_db_set_cbed="infoModalCbed"
      :listCbed="state.oneProductListCbed"
    />
    <TableDetal
      @unmount_set_detal="setDetals"
      @unmount_db_set_detal="infoDetal"
      :listDetal="state.oneProductListDetal"
    />
    </section>
  <div class="detailsdb__editing" v-if="state.hasAcess">
    <YButton size="small" @click="router.push('/detal/add')">
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>
      Создать
    </YButton>
    <YButton size="small" disabled @click="createCopy">
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="plus" />
      </template>

      Создать копированием
    </YButton>
    <YButton size="small" disabled @click="editDetal">
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="editing" />
      </template>
      Редактировать
    </YButton>
    <YButton size="small" disabled @click="deleteDetal">
      <template v-slot:left-icon>
        <YIcon width="16" height="16" name="archive" />
      </template>
      В архив
    </YButton>
  </div>
  </main>

  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrs_detal"
    :id="state.parametrs_detal"
  />
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
  />
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@/utils/methods';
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
import { ModuleInclude } from '@/utils/enums/common';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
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
  oneProductListCbed: [],
  oneProductListDetal: [],
  loader: false,

  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  )
});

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

  state.tr = eSelectSpan(state.tr, e, 'active');
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async ({ cbed, e }) => {
  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('passive');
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

  state.tr_cb = eSelectSpan(state.tr_cb, e, 'passive');
};

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('passive');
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

  state.tr_product = eSelectSpan(state.tr_product, e, 'passive');
};

const editDetal = () => {
  if (!state.selectedDetal) return 0;
  router.push({ path: `/detal/edit/false/${state.selectedDetal.id}` });
};

const createCopy = () => {
  if (!state.selectedDetal) return 0;
  router.push({ path: `/detal/edit/true/${state.selectedDetal.id}` });
};

/*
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
  await detalStore.deleteDetelyId(state.selectedDetal.id);
};

const deleteCbed = async () => {
  if (!state.selectedCbEd) return 0;
  await cbedStore.deleteCbedById(state.selectedCbEd.id);
};

const deleteProduct = async () => {
  if (!state.selecteProduct) return 0;
  await productStore.fetchDeleteProduct(state.selecteProduct.id);
};
*/
</script>

<style scoped>


:global(.container) {
    margin-left: 240px;
}
.detailsdb {
    display: grid;
}

:global(tr.table-yui-kit__tr.passive) {
  background: #F8F8F9;
}

.button-yui-kit {
  border: none;
  height: 40px;
}

.detailsdb__filters {
    display: flex;
    flex-direction: row;
    column-gap: 10px;
}

.detailsdb__title {
    margin: 15px 0;
}

.detailsdb__tables {
    display: grid;
    grid-template-columns: repeat(3,0.9fr);
    justify-items: center;
    justify-content: center;
    gap: 10px;
}

.detailsdb__editing {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
