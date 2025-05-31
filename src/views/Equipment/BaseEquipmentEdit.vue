<template>
  <Loader v-if="state.loader" />
  <CreatorEquipment
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} оборудования`"
    v-model="state.obj"
    :is="ActionEntityTypes.equipment"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveEquipment"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { showMessage } from '@/utils';
import CreatorEquipment from '@/views/Equipment/CreatorEquipment.vue';
import { useEquipmentStore } from '@/stores/equipment';

const route = useRoute();
const router = useRouter();
const equipmentStore = useEquipmentStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  obj: {
    name: '',
    deliveryTime: '',
    invNymber: '',
    min_remaining: '',
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    nameInstrument: [],
    rootParent: null,
    parent: null
  },
  loader: false,
  hashObjet: {},
  showModalFile: false,
  getOneNameEquipment: computed(() => equipmentStore.equipment),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseEquipment', 'changeEverything')
  )
});

const saveEquipment = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await equipmentStore.updateEquipment(formData);
    showMessage('', `Оборудования успешно Обновлена.`, 's');
    setTimeout(() => {
      router.push({
        path: `/baseEquipment`
      });
    }, 1000);
  } else {
    const res = await equipmentStore.createEquipment(formData);
    showMessage('', `Оборудования успешно Создана.`, 's');

    router.push({
      path: `/equipment/edit/false/${res.id}`
    });
  }
};

const checkedUpdate = async () => {
  if (route.params.copy == 'false') {
    state.obj.id = state.getOneNameEquipment.id;
  }

  state.obj.name = state.getOneNameEquipment.name;
  state.obj.deliveryTime = state.getOneNameEquipment.deliveryTime;
  state.obj.invNymber = state.getOneNameEquipment.invNymber;
  state.obj.min_remaining = state.getOneNameEquipment.min_remaining;
  state.obj.description = state.getOneNameEquipment.description;
  state.obj.documents = state.getOneNameEquipment.documents;
  state.obj.attention = state.getOneNameEquipment.attention;
  state.obj.responsible = state.getOneNameEquipment.responsibleId;
  state.obj.rootParentId = state.getOneNameEquipment.rootParentId;
  state.obj.parentId = state.getOneNameEquipment.equipmentPTypeId;
  state.obj.rootParent = state.getOneNameEquipment.equipmentType;
  state.obj.parent = state.getOneNameEquipment.equipmentPType;
  state.obj.providers = state.getOneNameEquipment.companies;
  state.obj.nameInstrument = state.getOneNameEquipment.nameInstrument;
};

const getEquipment = async (id: number): Promise<void> => {
  await equipmentStore.fetchOneEquipment(id);
  await checkedUpdate();
};

onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await getEquipment(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  await getEquipment(Number(to.params?.id));
});
</script>
