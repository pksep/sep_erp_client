<template>
  <div>
    <ModalCbed
      :id="state.parametrsCbed.id"
      :key="state.parametrsCbed.key"
      v-if="state.parametrsCbed.id"
    />
    <ModalDetal
      :key="state.parametrsDetal.key"
      v-if="state.parametrsDetal.id"
      :id="state.parametrsDetal.id"
    />
    <ModalMaterialInformation
      :key="state.parametrsMaterial.key"
      v-if="state.parametrsMaterial.id"
      :id="state.parametrsMaterial.id"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="props.parametrsDetal.key"
      :parametrs="{ type: props.typeIzd, obj: props.izd }"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation';

const state = reactive({
  parametrsCbed: {
    id: null,
    key: random(1, 999)
  },
  parametrsDetal: {
    id: null,
    key: random(1, 999)
  },
  parametrsMaterial: {
    id: null,
    key: random(1, 999)
  },
  show_complect_modal: false,
  key_complect_modal: random(1, 999)
});

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);

/*
const openModalComplect = () => {
  state.showComplectModal = props.showComplectModal;
  state.keyComplectModal = random(1, 999);
};
*/
</script>
