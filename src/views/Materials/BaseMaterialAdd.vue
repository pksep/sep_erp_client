<template>
  <CreatorMaterial
    :is="ActionEntityTypes.material"
    v-model="state.entity"
    title="Создание материала"
    :action="ActionsEnum.create"
    @save="saveMaterial"
    data-tour-id="BaseMaterialAdd-Main"
    @unmount-support="startThisTour"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { baseMaterialAddTour } from './base-material-add.tour';
import { reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { ActionEntityTypes, IUnitsMeasurement } from '@pksep/zod-shared';
import { ActionsEnum } from '@/layouts/enums/enums';
import CreatorMaterial from '@/views/Materials/CreatorMaterial.vue';
import { showMessage } from '@/utils';

const authStore = useAuthStore();
const router = useRouter();
const materialStore = useMaterialStore();

const state = reactive({
  formData: null,
  entity: {
    name: '',
    deliveryTime: 0,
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
    typeMaterial: null,
    unitsMeasurement: [
      {
        unitTypeId: 1,
        convertRate: 1,
        isBase: true
      }
    ] as IUnitsMeasurement[],
    characteristics: null
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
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
