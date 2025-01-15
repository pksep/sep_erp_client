<template>
  <Creator
    title="Создать деталь"
    :is="ActionObjectTypes.detal"
    :action="ActionsEnum.create"
    :store="detalStore"
    @save="saveDetal"
  />
</template>
<script setup lang="ts">
import Creator from '@/layouts/Creator';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionObjectTypes } from '@sep-erp-server/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useRouter } from 'vue-router';

const detalStore = useDetalStore();
const router = useRouter();

const saveDetal = async (formData: FormData): Promise<void> => {
  const res = await detalStore.createNewDetal(formData);

  setTimeout(() => {
    router.push({
      path: `/detal/edit/false/${res.id}`
    });
  }, 1000);
};
</script>
