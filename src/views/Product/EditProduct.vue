<template>
  <Loader v-if="state.loader" />
  <Creator
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} изделия`"
    v-model="state.obj"
    :is="ActionEntityTypes.product"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveProduct"
    :store="productStore"
  />
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { useProductStore } from '@/stores/product';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import Creator from '@/layouts/Creator.vue';

const productStore = useProductStore();
const route = useRoute();
const router = useRouter();

const state = reactive({
  id: null,
  loader: false,
  obj: null,
  dataMedia: [],
  getOneSelectProduct: computed(() => productStore.getOneSelectProduct),
  techProcesses: {},
  documentsData: []
});

const updateForEdit = async () => {
  state.obj = {
    id: state.getOneSelectProduct.id,
    name: state.getOneSelectProduct.name,
    articl: state.getOneSelectProduct.articl,
    designation: state.getOneSelectProduct.designation,
    responsible: state.getOneSelectProduct.responsibleId,
    description: state.getOneSelectProduct.description,
    parametrs: state.getOneSelectProduct.parametrs,
    characteristic: state.getOneSelectProduct.characteristic,
    attention: state.getOneSelectProduct.attention,
    discontinued: state.getOneSelectProduct.discontinued,
    is_custom: state.getOneSelectProduct.is_custom,
    list: {
      cbed: state.getOneSelectProduct.listCbed,
      detal: state.getOneSelectProduct.listDetal,
      pokDet: state.getOneSelectProduct.listPokDet,
      material: state.getOneSelectProduct.materialList,
      products: state.getOneSelectProduct.products
    },
    documents: state.getOneSelectProduct.documents
  };

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectProduct.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectProduct.id;

    const { techProcesses } = await productStore.getOneProductTechProcess(
      state.getOneSelectProduct.id
    );
    if (techProcesses) state.obj.techProcesses = techProcesses;
  }
};

const saveProduct = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  if (route.params.copy === 'false') {
    const res = await productStore.updateProduct(formData);
    if (res) {
      done();
    }
  } else {
    const res = await productStore.createNewProduct(formData);
    if (res) {
      done();
      setTimeout(() => {
        router.push({
          path: `/product/edit/false/${res.id}`
        });
      }, 1000);
    }
  }
};

const getProduct = async (id: number): Promise<void> => {
  const res = await productStore.getAllProductById({
    id,
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  productStore.setOneProduct(res);
  await updateForEdit();
};

onMounted(async () => {
  if (!route.params?.id) return router.back();
  if (route.params.copy == 'false') state.id = Number(route.params?.id);

  state.loader = true;
  await getProduct(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getProduct(Number(to.params.id));
});
</script>
