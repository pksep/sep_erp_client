<template>
  <BaseModal class="modal-coming" v-bind="props" @unmount-close="unmountClose">
    <Transition name="modal-coming-main">
      <div v-if="state.isShowSelection" class="modal-coming__main">
        <YCard class="modal-coming__card" @click="handleChooseMetalloworking">
          Металлообработка
        </YCard>

        <YCard class="modal-coming__card" @click="handleChooseAssembly">
          Сборка
        </YCard>

        <YCard class="modal-coming__card" @click="handleChooseProvider">
          Поставщик
        </YCard>
      </div>
    </Transition>

    <ModalAddNewWaybill
      :open="state.isShowWaybill"
      :type="state.typeOpenedModal"
      @unmount-close="unmountCloseWaybill"
      @unmount-end-animation="unmountEndAnimationModal"
    />
  </BaseModal>
</template>

<script setup lang="ts">
import {
  IModalComingNewEmit,
  IModalComingNewProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalAddNewWaybill from '@/components/Sclad/ComingToSclad/ModalAddNewWaybill.vue';
import BaseModal from '@/UI/Modal/BaseModal.vue';
import { WaybilTypeComingEnums } from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ModalComingNew'
});

const props = defineProps<IModalComingNewProps>();
const emit = defineEmits<IModalComingNewEmit>();

const state = reactive<{
  isShowWaybill: boolean;
  isShowSelection: boolean;
  typeOpenedModal: WaybilTypeComingEnums;
}>({
  isShowWaybill: false,
  isShowSelection: true,
  typeOpenedModal: WaybilTypeComingEnums.metal
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountCloseWaybill = (): void => {
  state.isShowWaybill = false;
};

const unmountEndAnimationModal = (): void => {
  state.isShowSelection = true;
};

/**
 * Декоратор для функции открывающих модальные окна создания прихода
 */
const handleChoose = <T extends () => void>(calle: T): (() => void) => {
  return () => {
    state.isShowSelection = false;
    state.isShowWaybill = true;
    calle();
  };
};

const handleChooseMetalloworking = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.metal;
});

const handleChooseAssembly = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.cbed;
});

const handleChooseProvider = handleChoose(() => {
  state.typeOpenedModal = WaybilTypeComingEnums.provider;
});

const init = (): void => {
  state.isShowSelection = true;
  state.isShowWaybill = false;
  state.typeOpenedModal = WaybilTypeComingEnums.metal;
};

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      state.isShowSelection = false;
      state.isShowWaybill = false;
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-coming__main {
  padding: 60px 40px;

  display: flex;
  gap: 20px;

  background-color: var(--blue9);
  border-radius: 15px;
}
.modal-coming__card {
  width: 162px;
  height: 140px;
  color: var(--black3);
}

.modal-coming-main-enter-active,
.modal-coming-main-leave-active {
  transition: all 0.2s ease;
}

.modal-coming-main-enter-from,
.modal-coming-main-leave-to {
  opacity: 0;
}

.modal-coming-main-enter-to,
.modal-coming-main-leave-from {
  opacity: 1;
}
</style>
