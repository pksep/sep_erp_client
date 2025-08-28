<template>
  <CreatorMaterial
    title="Создание материала"
    v-model="state.entity"
    :is="ActionEntityTypes.material"
    :action="ActionsEnum.create"
    @save="saveMaterial"
  />
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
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
        units_type: 1,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: true,
        min_remaining: 0
      },
      {
        units_type: 2,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 3,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 4,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      },
      {
        units_type: 5,
        shipments: 0,
        delivery: 0,
        quantity: 0,
        price: 0,
        used: false,
        min_remaining: 0
      }
    ],
    characteristics: null
  },
  hasAccess: computed(() =>
    authStore.hasRoleAccess('baseMaterial', 'changeEverything')
  ),
  getOneMaterial: computed(() => materialStore.getOneMaterial)
});

const saveMaterial = async (formData: FormData): Promise<void> => {
  const res = await materialStore.createNewMaterial(formData);
  if (res) {
    showMessage('', `Материал успешно Создана.`, 's');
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
};
</script>
