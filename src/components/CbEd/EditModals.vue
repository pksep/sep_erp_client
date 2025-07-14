<template>
  <div :data-testid="`${props.dataTestid}-EditModals`">
    <ModalCbed
      :id="state.parametrsCbed.id"
      :key="state.parametrsCbed.key"
      v-if="state.parametrsCbed.id"
      :data-testid="`${props.dataTestid}-ModalCbed`"
    />
    <ModalDetal
      :key="state.parametrsDetal.key"
      v-if="state.parametrsDetal.id"
      :id="state.parametrsDetal.id"
      :data-testid="`${props.dataTestid}-ModalDetal`"
    />
    <ModalMaterialInformation
      :open="state.parametrsMaterial.id"
      :id="state.parametrsMaterial.id"
      :data-testid="`${props.dataTestid}-ModalMaterialInformation`"
      @unmount-close="unmountCloseModal"
    />
    <ModalComplect
      v-if="state.showComplectModal && props.izd"
      :key="props.parametrsDetal.key"
      :parametrs="{ type: props.typeIzd, entity: props.izd }"
      :data-testid="`${props.dataTestid}-ModalComplect`"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { IDataTestidProp } from '@/utils/types/types';

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'EditModals'
});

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
    id: null
  },
  showComplectModal: false,
  keyComplectModal: random(1, 999)
});

const unmountCloseModal = (): void => {
  state.parametrsMaterial.id = null;
};

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
</script>
