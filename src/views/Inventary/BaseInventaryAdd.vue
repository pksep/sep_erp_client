<template>
  <CreatorInventary
    title="Создание техники и инвентаря"
    :is="ActionEntityTypes.inventary"
    :action="ActionsEnum.create"
    @save="saveInventary"
  />
</template>
<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { showMessage } from '@/utils';
import { useInventaryStore } from '@/stores/inventary';
import CreatorInventary from '@/views/Inventary/CreatorInventary.vue';

const inventaryStore = useInventaryStore();
const router = useRouter();

const state = reactive({
  loader: false
});

onMounted(async () => {
  state.loader = true;
  state.loader = false;
});

const saveInventary = async (formData: FormData): Promise<void> => {
  const res = await inventaryStore.createNewInventary(formData);

  if (res) {
    showMessage('', `Инвентаря успешно Создана.`, 's');

    setTimeout(() => {
      router.push({
        path: `/inventary/edit/false/${res.id}`
      });
    }, 1000);
  }
};
</script>
