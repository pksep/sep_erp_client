<template>
  <Creator
    title="Редактирование сборочной единицы"
    v-model="state.obj"
    :loader="state.loader"
    :is="EditorsEnum.cbed"
  />
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue';
import Creator from '@/layouts/Creator';
import { EditorsEnum } from '@/layouts/enums/enums';
import { useCbedStore } from '@/stores/cbed';
import { useRouter, useRoute } from 'vue-router';
import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';

const state = reactive({
  loader: false,
  obj: {},
  dataMedia: [],
  getOneSelectCbEd: computed(() => cbedStore.getOneSelectCbEd)
});

const router = useRouter();
const route = useRoute();
const cbedStore = useCbedStore();

const updateForEdit = async () => {
  state.obj = {
    name: state.getOneSelectCbEd.name,
    designation: state.getOneSelectCbEd.designation,
    responsible: state.getOneSelectCbEd.responsibleId,
    description: state.getOneSelectCbEd.description,
    parametrs: state.getOneSelectCbEd.parametrs,
    characteristic: state.getOneSelectCbEd.characteristic,
    attention: state.getOneSelectCbEd.attention
  };
  state.materialList = state.getOneSelectCbEd.materialList;
  state.listPokDet = state.getOneSelectCbEd.listPokDet;
  state.listDetal = state.getOneSelectCbEd.listDetal;
  state.listCbed = state.getOneSelectCbEd.listCbed;

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectCbEd.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectCbEd.id;

    const { techProcesses } = await cbedStore.getOneCbedTechProcess(
      state.getOneSelectCbEd.id
    );
    if (techProcesses) state.techProcesses = techProcesses;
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
