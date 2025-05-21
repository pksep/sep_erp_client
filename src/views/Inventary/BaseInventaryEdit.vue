<template>
  <Loader v-if="state.loader" />
  <CreatorInventary
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} техники и инвентаря`"
    v-model="state.obj"
    :is="ActionEntityTypes.inventary"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveInventary"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute, onBeforeRouteUpdate } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { showMessage } from '@/utils';
import { useInventaryStore } from '@/stores/inventary';
import CreatorInventary from '@/views/Inventary/CreatorInventary.vue';

const route = useRoute();
const router = useRouter();
const inventaryStore = useInventaryStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  obj: {
    name: '',
    deliveryTime: 0,
    minRemaining: 0,
    mountUsed: 0,
    description: '',
    id: null,
    documents: [],
    attention: false,
    responsible: null,
    rootParentId: 0,
    parentId: 0,
    providers: [],
    rootParent: null,
    parent: null
  },
  loader: false,
  hashObjet: {},
  showModalFile: false,
  getOneNameInventary: computed(() => inventaryStore.getOneInventary),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTech', 'changeEverything')
  )
});

const saveInventary = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await inventaryStore.fetchUpdateInventary(formData);
    showMessage('', `Техники и инвентаря успешно Обновлена.`, 's');
    setTimeout(() => {
      router.push({
        path: `/inventary`
      });
    }, 1000);
  } else {
    const res = await inventaryStore.createNewInventary(formData);
    showMessage('', `Техники и инвентаря успешно Создана.`, 's');

    router.push({
      path: `/inventary/edit/false/${res.id}`
    });
  }
};

const checkedUpdate = async () => {
  if (route.params.copy == 'false') {
    state.obj.id = state.getOneNameInventary.id;
  }

  state.obj.name = state.getOneNameInventary.name;
  state.obj.deliveryTime = state.getOneNameInventary.delivery_time;
  state.obj.minRemaining = state.getOneNameInventary.min_remaining;
  state.obj.mountUsed = state.getOneNameInventary.mount_used;
  state.obj.description = state.getOneNameInventary.description;
  state.obj.documents = state.getOneNameInventary.documents;
  state.obj.attention = state.getOneNameInventary.attention;
  state.obj.responsible = state.getOneNameInventary.responsible_id;
  state.obj.rootParentId = state.getOneNameInventary.parent_t_id;
  state.obj.parentId = state.getOneNameInventary.parent_pt_id;
  state.obj.rootParent = state.getOneNameInventary.parent_type;
  state.obj.parent = state.getOneNameInventary.parent_pt;
  state.obj.providers = state.getOneNameInventary.companies;
};

const getInventory = async (id: number): Promise<void> => {
  await inventaryStore.fetchOneInventary(id);
  await checkedUpdate();
};

onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await getInventory(Number(route.params?.id));
  state.loader = false;
});

onBeforeRouteUpdate(async to => {
  getInventory(Number(to.params?.id));
});
</script>
