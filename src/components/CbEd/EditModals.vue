<template>
  <div :data-testid="`${props.dataTestid}-EditModals`">
    <ModalCbed
      :id="state.parametrsCbed.id"
      :data-testid="`${props.dataTestid}-ModalCbed`"
      :open="state.parametrsCbed.isShow"
      @unmount-close="unmountCloseModal"
    />
    <ModalDetal
      :id="state.parametrsDetal.id"
      :data-testid="`${props.dataTestid}-ModalDetal`"
      :open="state.parametrsDetal.isShow"
      @unmount-close="unmountCloseModal"
    />
    <ModalMaterialInformation
      :id="state.parametrsMaterial.id"
      :data-testid="`${props.dataTestid}-ModalMaterialInformation`"
      :open="state.parametrsMaterial.id"
      @unmount-close="unmountCloseModal"
    />
    <ModalComplect
      v-if="state.show_complect_modal && props.izd"
      :key="props.parametrsDetal.key"
      :data-testid="`${props.dataTestid}-ModalComplect`"
      :parametrs="{ type: props.typeIzd, entity: props.izd }"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, defineAsyncComponent } from 'vue';
import ModalComplect from '@/components/BaseProduct/ModalComplect';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { IDataTestidProp } from '@/utils/types/types';

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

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
    isShow: false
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
  state.parametrsDetal.id = null;
  state.parametrsDetal.isShow = false;
};
</script>
