<template>
  <Loader v-if="state.loader" />
  <Creator
    v-else
    v-model="state.obj"
    title="Редактирование детали"
    :is="ActionObjectTypes.detal"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveDetal"
    :store="detalStore"
    :state="state"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDetalStore } from '@/stores/detal';
import { ActionsEnum } from '@/layouts/enums/enums';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { ActionObjectTypes, ModuleInclude } from '@sep-erp-server/zod-shared';

import Creator from '@/layouts/Creator';
import Loader from '@/UI/Loader.vue';

const state = reactive({
  id: null,
  dataMedia: [],
  loader: false,
  obj: {},
  getOneSelectDetal: computed(() => detalStore.getOneSelectDetal),
  techProcesses: {}
});

const route = useRoute();
const router = useRouter();
const detalStore = useDetalStore();

const updateForEditDetal = async () => {
  state.obj = {
    id: state.getOneSelectDetal.id,
    name: state.getOneSelectDetal.name,
    designation: state.getOneSelectDetal.designation,
    description: state.getOneSelectDetal.description,
    responsible: state.getOneSelectDetal.responsibleId,
    parametrs: state.getOneSelectDetal.parametrs,
    attention: state.getOneSelectDetal.attention,
    characteristic: state.getOneSelectDetal.characteristic,
    workpiece_characterization:
      state.getOneSelectDetal.workpiece_characterization,
    documents: state.getOneSelectDetal.documents,
    list: {
      cbed: [],
      detal: [],
      pokDet: [],
      material: []
    }
  };

  if (route.params.copy == 'false') {
    state.documentsData = state.getOneSelectDetal.documents;

    state.documentsData.forEach(file =>
      state.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
    );
    state.id = state.getOneSelectDetal.id;

    const { techProcesses } = await detalStore.getOneDetalTechProcess(
      state.getOneSelectDetal.id
    );
    if (techProcesses) state.obj.techProcesses = techProcesses;
  }
};

const saveDetal = async formData => await detalStore.fecthUpdateCbed(formData);

onMounted(async () => {
  if (!route.params?.id) return router.back();
  state.loader = true;
  const res = await detalStore.getOneDetal({
    id: Number(route.params.id),
    modelsInclude: [
      ModuleInclude.user,
      ModuleInclude.document,
      ModuleInclude.product,
      ModuleInclude.cbed,
      ModuleInclude.material
    ]
  });
  detalStore.addOneSelectDetal(res);
  await updateForEditDetal();
  state.loader = false;
});
</script>
