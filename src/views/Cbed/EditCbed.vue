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
import { onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { ActionEntityTypes, ModuleInclude } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import Creator from '@/layouts/Creator';
import Loader from '@/UI/Loader.vue';

const state = reactive({
  id: null,
  loader: false,
  obj: {},
  dataMedia: [],
  getOneSelectCbEd: computed(() => cbedStore.getOneSelectCbEd),
  techProcesses: {}
});

const router = useRouter();
const route = useRoute();
const cbedStore = useCbedStore();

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
    discontinued: state.getOneSelectCbEd.discontinued,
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

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectCbEd.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    if (route.params.copy == 'false') state.id = state.getOneSelectCbEd.id;

    const { techProcesses } = await cbedStore.getOneCbedTechProcess(
      state.getOneSelectCbEd.id
    );
    if (techProcesses) state.obj.techProcesses = techProcesses;
  }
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

const getCbed = async (id: number): Promise<void> => {
  const res = await cbedStore.getOneCbEdById({
    id: Number(id),
    modelsInclude: [
      ModuleInclude.detal,
      ModuleInclude.product,
      ModuleInclude.document
    ]
  });
  cbedStore.setOneCbed(res);
  await updateForEdit();
};
onMounted(async () => {
  if (!route.params?.id) return router.back();

  state.loader = true;
  await getCbed(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getCbed(Number(to.params?.id));
});
</script>
