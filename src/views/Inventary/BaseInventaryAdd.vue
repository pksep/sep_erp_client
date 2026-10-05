<template>
  <CreatorInventary
    :is="ActionEntityTypes.inventary"
    data-tour-id="BaseInventaryAdd-Main"
    title="Создание техники и инвентаря"
    :action="ActionsEnum.create"
    @save="saveInventary"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseInventaryAddTour } from './base-inventary-add.tour';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { useInventaryStore } from '@/stores/inventary';
import CreatorInventary from '@/views/Inventary/CreatorInventary.vue';

const inventaryStore = useInventaryStore();
const router = useRouter();

const saveInventary = async (formData: FormData): Promise<void> => {
  const res = await inventaryStore.createNewInventary(formData);

  if (res) {
    showMessage('', `Техника и инвентарь успешно созданы.`, 's');

    setTimeout(() => {
      router.push({
        name: 'inventary-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};

const { startThisTour } = useTour(
  'base-inventary-add-tour',
  baseInventaryAddTour
);
</script>
