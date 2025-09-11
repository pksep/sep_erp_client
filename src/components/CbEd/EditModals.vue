<template>
  <div :data-testid="`${props.dataTestid}-EditModals`">
    <ModalCbed
      :id="state.parametrsCbed.id"
      :open="state.parametrsCbed.isShow"
      :data-testid="`${props.dataTestid}-ModalCbed`"
      @unmount="unmountCloseModal"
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
      v-if="state.show_complect_modal && props.izd"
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
    isShow: false
  },
  parametrsDetal: {
    id: null,
    key: random(1, 999)
  },
  parametrsMaterial: {
    id: null
  },
  show_complect_modal: false,
  key_complect_modal: random(1, 999)
});

const unmountCloseModal = (): void => {
  state.parametrsMaterial.id = null;
  state.parametrsCbed.isShow = false;
};

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed')
);
</script>
