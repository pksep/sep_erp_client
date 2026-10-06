<template>
  <CreatorEquipment
    :is="ActionEntityTypes.equipment"
    data-tour-id="BaseEquipmentAdd-Main"
    title="Создание оборудования"
    :action="ActionsEnum.create"
    @save="saveEquipment"
    @unmount-support="startThisTour"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseEquipmentAddTour } from './base-equipment-add.tour';
import { ActionEntityTypes } from '@pksep/zod-shared';
import CreatorEquipment from '@/views/Equipment/CreatorEquipment.vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { useRouter } from 'vue-router';
import { useEquipmentStore } from '@/stores/equipment';
import { showMessage } from '@/utils';

const equipmentStore = useEquipmentStore();
const router = useRouter();

const saveEquipment = async (formData: FormData): Promise<void> => {
  const res = await equipmentStore.createEquipment(formData);

  if (res) {
    showMessage('', `Оборудовани успешно создано.`, 's');

    setTimeout(() => {
      router.push({
        name: 'equipment-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  }
};

const { startThisTour } = useTour(
  'base-equipment-add-tour',
  baseEquipmentAddTour
);
</script>
