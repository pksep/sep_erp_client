<template>
  <Loader v-if="state.loader" />
  <CreatorInstrument
    v-else
    :title="`${route.params.copy === 'false' ? 'Редактирование' : 'Создать копирвание'} инструмента или оснастки`"
    v-model="state.obj"
    :is="ActionObjectTypes.instrument"
    :action="
      route.params.copy === 'false' ? ActionsEnum.update : ActionsEnum.copy
    "
    @save="saveInstrument"
  />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorInstrument from '@/views/Instrument/CreatorInstrument.vue';

const route = useRoute();
const router = useRouter();
const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  formData: null,
  itemFiles: null,
  showProvider: false,
  keyWhenModalListProvider: random(10, 999),
  providers: [],
  providersId: [],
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
    typeInstrumentId: 0,
    parentInstrumentId: 0
  },
  idWithThisName: Number(route.params.id),
  loader: false,
  hashObjet: {},
  fileModalKey: random(1, 999),
  showModalFile: false,
  allTypeInstrument: computed(() => instrumentStore.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentStore.allSubtypeInstrument),
  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const saveInstrument = async (formData: FormData): Promise<void> => {
  if (route.params.copy === 'false') {
    await instrumentStore.updateNameInstrument(formData);
  } else {
    const res = await instrumentStore.addNameInstrument(formData);

    setTimeout(() => {
      router.push({
        path: `/instrument/edit/false/${res.id}`
      });
    }, 1000);
  }
};

const checkedUpdate = async () => {
  if (route.params.copy == 'false') {
    instrumentStore.filterAllInstrumentNyId({
      type: state.getOneNameInstrument.rootParentId,
      pType: state.getOneNameInstrument.parent.id
    });

    state.obj.id = state.getOneNameInstrument.id;
  }

  state.obj.name = state.getOneNameInstrument.name;
  state.obj.deliveryTime = state.getOneNameInstrument.deliveryTime;
  state.obj.mountUsed = state.getOneNameInstrument.mountUsed;
  state.obj.min_remaining = state.getOneNameInstrument.min_remaining;
  state.obj.description = state.getOneNameInstrument.description;
  state.obj.documents = state.getOneNameInstrument.documents;
  state.obj.attention = state.getOneNameInstrument.attention;
  state.obj.responsible = state.getOneNameInstrument.responsible_id;
  state.obj.typeInstrumentId = state.getOneNameInstrument.rootParentId;
  state.obj.parentInstrumentId = state.getOneNameInstrument.parent.id;

  state.providers = state.getOneNameInstrument.providers;
  state.providers.forEach(provider => {
    state.providersId.push({ id: provider.id });
  });
};

onMounted(async () => {
  if (!route.params?.id) return router.back();

  state.loader = true;
  await instrumentStore.fetchOneNameInstrument(+route.params.id);
  await checkedUpdate();
  state.loader = false;
});
</script>
