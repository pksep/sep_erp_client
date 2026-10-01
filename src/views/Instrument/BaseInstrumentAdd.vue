<template>
  <CreatorInstrument
    :is="ActionEntityTypes.instrument"
    title="Создание инструмента или оснастки"
    :action="ActionsEnum.create"
    @save="saveInstrument"
    data-tour-id="BaseInstrumentAdd-Main"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseInstrumentAddTour } from './base-instrument-add.tour';
import { computed, onMounted, reactive } from 'vue';
import { useInstrumentStore } from '@/stores/instrument';
import CreatorInstrument from '@/views/Instrument/CreatorInstrument.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { ActionEntityTypes } from '@pksep/zod-shared';

const instrumentStore = useInstrumentStore();
const router = useRouter();

const state = reactive({
  getLinkIdInstrument: computed(() => instrumentStore.getLinkIdInstrument)
});

onMounted(async () => {
  await instrumentStore.fetchAllInstrumentsType();
  instrumentStore.getInstansTools(state.getLinkIdInstrument || 0);
  if (!state.getLinkIdInstrument) {
    await instrumentStore.fetchAllInstrumentsType();
    await instrumentStore.fetchAllInstrumentsSubtype();
  }
});

const saveInstrument = async (formData: FormData): Promise<void> => {
  const res = await instrumentStore.addNameInstrument(formData);

  if (res) {
    setTimeout(() => {
      router.push({
        name: 'instrument-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};

const { startThisTour } = useTour(
  'base-instrument-add-tour',
  baseInstrumentAddTour
);
</script>
