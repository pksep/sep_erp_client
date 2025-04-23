<template>
  <CreatorEquipment
    title="Создание оборудования"
    :is="ActionEntityTypes.equipment"
    :action="ActionsEnum.create"
    @save="saveEquipment"
  />
</template>
<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import CreatorEquipment from '@/views/Equipment/CreatorEquipment.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { showMessage } from '@/utils';

const equipmentStore = useEquipmentStore();
const router = useRouter();

const state = reactive({
  loader: false
});

onMounted(async () => {
  state.loader = true;
  state.loader = false;
});

const saveEquipment = async (formData: FormData): Promise<void> => {
  const res = await equipmentStore.createEquipment(formData);

  if (res) {
    showMessage('', `Оборудования успешно Создана.`, 's');

    setTimeout(() => {
      router.push({
        path: `/equipment/edit/false/${res.id}`
      });
    }, 1000);
  }
};
</script>
