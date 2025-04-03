<template>
  <ModalCbed
    :id="state.parametrsCbed"
    :key="state.cbedModalKey"
    v-if="state.parametrsCbed"
  />
  <ModalDetal
    :key="state.detalModalKey"
    v-if="state.parametrsDetal"
    :id="state.parametrsDetal"
  />
  <ModalMaterialInformation
    :key="state.materialKey"
    v-if="state.materialId"
    :id="state.materialId"
  />
  <ModalComplect
    v-if="state.showComplectModal && props.izd"
    :key="state.keyComplectModal"
    :parametrs="{ type: props.typeIzd, obj: props.izd }"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';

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
