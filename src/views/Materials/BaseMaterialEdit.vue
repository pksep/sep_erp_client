<template>
  <Loader v-if="state.loader" />
  <CreatorMaterial
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} материала`"
    v-model="state.obj"
    :is="ActionEntityTypes.material"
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
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { showMessage } from '@/utils';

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
    deliveryTime: 0,
    mountUsed: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    unitsMeasurement: [],
    characteristics: null,
    accessory: {},
    typeMaterial: null
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const saveMaterial = async (formData: FormData): Promise<void> => {
  const res = await materialStore.createNewMaterial(formData);
  if (res) {
    if (route.params.copy === 'false') {
      showMessage('', `Материал успешно Обновлена.`, 's');
      setTimeout(() => {
        router.push({
          path: `/basematerial`
        });
      }, 1000);
    } else {
      showMessage('', `Материал успешно Создана.`, 's');
      setTimeout(() => {
        router.push({
          path: `/material/edit/false/${res.id}`
        });
      }, 1000);
    }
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
    includes: ['documents', 'companies', 'detals', 'cbeds', 'products']
  });
  state.loader = false;

  state.obj.id = state.getOneMaterial.id;
  state.obj.name = state.getOneMaterial.name;
  state.obj.description = state.getOneMaterial.description;
  state.obj.parentId = state.getOneMaterial.subtypeMaterial.id;
  state.obj.rootParentId = state.getOneMaterial.typeMaterial.id;
  state.obj.deliveryTime = state.getOneMaterial.deliveryTime;
  state.obj.attention = state.getOneMaterial.attention;
  state.obj.unitsMeasurement = state.getOneMaterial.units_measurement;
  state.obj.characteristics = state.getOneMaterial.characteristics;
  state.obj.typeMaterial = state.getOneMaterial.typeMaterial;

  state.obj.documents = includes.documents;
  state.obj.providers = includes.companies;
  state.obj.accessory = {
    buyers: includes.companies,
    detals: includes.detals,
    cbeds: includes.cbeds,
    products: includes.products
  };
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
