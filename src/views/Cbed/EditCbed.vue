<template>
  <Loader v-if="state.loader" />
  <Creator
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создание копированием'} сборочной единицы`"
    v-model="state.obj"
    :is="ActionEntityTypes.cbed"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveCbed"
    :store="cbedStore"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useCbedStore } from '@/stores/cbed';
import { useRoute, useRouter } from 'vue-router';
import { ActionEntityTypes, ModuleInclude } from '@sep-erp-server/zod-shared';
import Creator from '@/layouts/Creator';
import Loader from '@/UI/Loader.vue';

const router = useRouter();
const route = useRoute();
const cbedStore = useCbedStore();

const state = reactive({
  loader: false,
  obj: {},
  getOneSelectCbEd: computed(() => cbedStore.getOneSelectCbEd)
});

const updateForEdit = async () => {
  state.obj = {
    id: state.getOneSelectCbEd.id,
    name: state.getOneSelectCbEd.name,
    designation: state.getOneSelectCbEd.designation,
    responsible: state.getOneSelectCbEd.responsibleId,
    description: state.getOneSelectCbEd.description,
    parametrs: state.getOneSelectCbEd.parametrs,
    characteristic: state.getOneSelectCbEd.characteristic,
    attention: state.getOneSelectCbEd.attention,
    list: {
      cbed: state.getOneSelectCbEd.listCbed,
      detal: state.getOneSelectCbEd.listDetal,
      pokDet: state.getOneSelectCbEd.listPokDet,
      material: state.getOneSelectCbEd.materialList,
      products: state.getOneSelectCbEd.products
    },
    accessory: {
      products: state.getOneSelectCbEd.products,
      cbeds: state.getOneSelectCbEd.cbed
    },
    documents: state.getOneSelectCbEd.documents
  };
};

const saveCbed = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  if (route.params.copy === 'false') {
    const res = await cbedStore.updateCbed(formData);
    if (res) {
      done();
    }
  } else {
    state.loader = true;
    const res = await cbedStore.createNewCbEd(formData);
    if (res) {
      done();
      setTimeout(() => {
        router.push({
          path: `/cbed/edit/false/${res.id}`
        });
      }, 1000);
    }
    state.loader = false;
  }
};

onMounted(async () => {
  if (!route.params?.id) return router.back();

  state.loader = true;
  const res = await cbedStore.getOneCbEdById({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  cbedStore.setOneCbed(res);
  await updateForEdit();
  state.loader = false;
});
</script>
