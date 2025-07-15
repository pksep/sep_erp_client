<template>
  <ModalCbed
    :id="state.parametrsCbed"
    data-testid="ModalsOpen-ModalCbed"
    v-if="state.parametrsCbed"
    @unmount="state.parametrsCbed = null"
  />
  <ModalDetal
    v-if="state.parametrsDetal"
    data-testid="ModalsOpen-ModalDetal"
    :id="state.parametrsDetal"
    @unmount="state.parametrsDetal = null"
  />
  <ModalMaterialInformation
    :open="Boolean(state.materialId)"
    :id="state.materialId"
    data-testid="ModalsOpen-ModalMaterialInformation"
    @unmount-close="state.materialId = null"
  />
  <ModalComplect
    v-if="state.showComplectModal && props.izd"
    data-testid="ModalsOpen-ModalComplect"
    :key="state.keyComplectModal"
    :parametrs="{ type: props.typeIzd, entity: props.izd }"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';

interface IModalsProps {
  typeIzd: string;
  izd: any;
}

const props = withDefaults(defineProps<IModalsProps>());

const state = reactive({
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrsCbed: null,
  materialKey: random(1, 999),
  materialId: null,

  showComplectModal: false,
  keyComplectModal: random(1, 999)
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
</script>

<style scoped></style>
