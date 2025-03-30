<template>
  <Loader v-if="state.loader" />
  <CreatorInstrument
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} инструмента или оснастки`"
    v-model="state.obj"
    :is="ActionEntityTypes.instrument"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveInstrument"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorInstrument from '@/views/Instrument/CreatorInstrument.vue';
import { showMessage } from '@/utils';

const route = useRoute();
const router = useRouter();
const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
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
    providers: [],
    rootParent: null,
    parent: null,
    equipments: []
  },
  loader: false,
  hashObjet: {},
  showModalFile: false,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const saveInstrument = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await instrumentStore.updateNameInstrument(formData);
    showMessage('', `Инструмент успешно Обновлена.`, 's');
    setTimeout(() => {
      router.push({
        path: `/basetools`
      });
    }, 1000);
  } else {
    const res = await instrumentStore.addNameInstrument(formData);
    showMessage('', `Инструмент успешно Создана.`, 's');
    setTimeout(() => {
      router.push({
        path: `/instrument/edit/false/${res.id}`
      });
    }, 1000);
  }
};

const checkedUpdate = async () => {
  if (route.params.copy == 'false') {
    state.obj.id = state.getOneNameInstrument.id;
  }

  state.typeInstrument = [state.getOneNameInstrument.instrumentType];
  state.subTypeInstrument = [state.getOneNameInstrument.parent];

  state.obj.name = state.getOneNameInstrument.name;
  state.obj.deliveryTime = state.getOneNameInstrument.deliveryTime;
  state.obj.mountUsed = state.getOneNameInstrument.mountUsed;
  state.obj.min_remaining = state.getOneNameInstrument.min_remaining;
  state.obj.description = state.getOneNameInstrument.description;
  state.obj.documents = state.getOneNameInstrument.documents;
  state.obj.attention = state.getOneNameInstrument.attention;
  state.obj.responsible = state.getOneNameInstrument.responsible_id;
  state.obj.rootParentId = state.getOneNameInstrument.rootParentId;
  state.obj.parentId = state.getOneNameInstrument.parent.id;
  state.obj.rootParent = state.getOneNameInstrument.instrumentType;
  state.obj.parent = state.getOneNameInstrument.parent;
  state.obj.providers = state.getOneNameInstrument.companies;
  state.obj.equipments = state.getOneNameInstrument.equipments;
};

onMounted(async () => {
  if (!route.params?.id || !state.hasAccess) return router.back();

  state.loader = true;
  await instrumentStore.fetchOneNameInstrument(+route.params.id);
  await checkedUpdate();
  state.loader = false;
};

onMounted(async () => {
  await initFetch();
});
</script>
