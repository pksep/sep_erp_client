<template>
  <CreatorMaterial
    :is="ActionEntityTypes.material"
    v-model="state.entity"
    data-tour-id="BaseMaterialAdd-Main"
    title="Создание материала"
    :action="ActionsEnum.create"
    @save="saveMaterial"
    @unmount-support="startThisTour"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseMaterialAddTour } from './base-material-add.tour';
import { reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useMaterialStore } from '@/stores/material';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { createMaterialDraft } from '@/views/Materials/extensions/create-material-draft';
import { showMessage } from '@/utils';

const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  entity: createMaterialDraft(),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const saveMaterial = async (formData: FormData): Promise<void> => {
  try {
    const res = await materialStore.createNewMaterial(formData);
    if (res) {
      showMessage('', `Материал успешно cоздан.`, 's');
      setTimeout(() => {
        router.push({
          name: 'material-edit',
          params: {
            copy: 'false',
            id: res.id
          }
        });
      }, 1000);
    }
  } catch (error) {
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Произошла ошибка при сохранении материала',
      'e'
    );
  }
};

const { startThisTour } = useTour(
  'base-material-add-tour',
  baseMaterialAddTour
);
</script>
