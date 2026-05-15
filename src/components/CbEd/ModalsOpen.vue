<template>
  <ModalCbed
    v-if="state.parametrsCbed"
    :id="state.parametrsCbed"
    data-testid="ModalsOpen-ModalCbed"
    @unmount="state.parametrsCbed = null"
  />
  <ModalDetal
    :id="state.parametrsDetal"
    data-testid="ModalsOpen-ModalDetal"
    :open="state.isShowDetalModal"
    @unmount-close="unmountCloseModal"
  />
  <ModalMaterialInformation
    :id="state.materialId"
    data-testid="ModalsOpen-ModalMaterialInformation"
    :open="Boolean(state.materialId)"
    @unmount-close="state.materialId = null"
  />
  <ModalComplect
    v-if="state.showComplectModal && props.izd"
    :key="state.keyComplectModal"
    data-testid="ModalsOpen-ModalComplect"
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

const props = withDefaults(defineProps<IModalsProps>(), {});

const state = reactive({
  parametrsDetal: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  isShowDetalModal: false,

  parametrsCbed: null,
  materialKey: random(1, 999),
  materialId: null,

  showComplectModal: false,
  keyComplectModal: random(1, 999)
});

const unmountCloseModal = (): void => {
  state.isShowDetalModal = false;
};

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
</script>

<style scoped></style>
