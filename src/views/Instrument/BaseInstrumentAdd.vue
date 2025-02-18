<template>
  <CreatorInstrument
    title="Создание инструмента или оснастки"
<<<<<<< Updated upstream
    :is="ActionObjectTypes.instrument"
=======
    :is="ActionEntityTypes.cbed"
>>>>>>> Stashed changes
    :action="ActionsEnum.create"
    @save="saveInstrument"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import CreatorInstrument from '@/views/Instrument/CreatorInstrument.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';

const instrumentStore = useInstrumentStore();
const router = useRouter();

const state = reactive({
  loader: false,
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument)
});

onMounted(async () => {
  state.loader = true;
  await instrumentStore.fetchAllInstrumentsType();
  instrumentStore.getInstansTools(state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstrumentsType();
    await instrumentStore.fetchAllInstrumentsSubtype();
  }
  state.loader = false;
});

const saveInstrument = async (formData: FormData): Promise<void> => {
  const res = await instrumentStore.addNameInstrument(formData);

  if (res) {
    setTimeout(() => {
      router.push({
        path: `/instrument/edit/false/${res.id}`
      });
    }, 1000);
  }
};
</script>
