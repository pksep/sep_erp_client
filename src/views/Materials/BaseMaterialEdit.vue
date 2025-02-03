<template>
  <Loader v-if="state.loader" />
  <CreatorMaterial
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} материала`"
    v-model="state.obj"
    :is="ActionObjectTypes.material"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveMaterial"
  />
</template>
<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  arrFileGet: [],
  isEditTypeSubtype: false,
  idWithThisName: 0,
  attention: false,
  loader: false,
  obj: {
    name: '',
    deliveryTime: '',
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: []
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const saveMaterial = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await materialStore.createNewMaterial(formData);
  } else {
    const res = await materialStore.createNewMaterial(formData);

    // setTimeout(() => {
    //   router.push({
    //     path: `/material/add/edit/${res.id}`
    //   });
    // }, 1000);
  }
};

const exit = () => router.back();

const checkedUpdate = async () => {
  state.loader = true;
  state.isEditTypeSubtype = false;
  const material = await materialStore.fetchGetOneMaterial({
    id: +route.params.id,
    light: true
  });
  state.loader = false;
  if (!material) return exit();

  state.loader = true;
  const includes = await materialStore.getIncludeForMaterial({
    id: material.id,
    includes: ['documents', 'providers']
  });
  state.loader = false;

  state.obj.name = state.getOneMaterial.name;
  state.obj.description = state.getOneMaterial.description;

  state.obj.documents = includes.documents;
  state.obj.providers = includes.providers;

  console.log(state.getOneMaterial);
  console.log(includes);
};
/**
 * Показываем характеристику по ключу
 */
onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await materialStore.fetchGetOneMaterial({
    id: +route.params.id,
    light: true
  });
  await checkedUpdate();
  state.loader = false;
});
</script>
