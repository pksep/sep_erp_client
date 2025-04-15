<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalOneProductionTask-LeftOverlay"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalOneProductionTask-RightContent"
    >
      <div :style="hiddens" data-testid="ModalOneProductionTask-HiddenContent">
        <div data-testid="ModalOneProductionTask-ContentWrapper">
          <h3 data-testid="ModalOneProductionTask-Title">
            Произодственная операция
          </h3>

          <div
            class="container__out-btn-control"
            data-testid="ModalOneProductionTask-ButtonControlContainer"
          >
            <div
              class="btn-control out-btn-control wh_60p"
              v-if="!props.get_one"
              data-testid="ModalOneProductionTask-ButtonControl"
            >
              <button
                class="btn-status btn-black"
                style="height: 0px"
                @click="returnCbedList"
                v-if="state.cbedList"
                data-testid="ModalOneProductionTask-SaveButton"
              >
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task
 * [DiscoveryConditions]:
 * Кликнуть на кнопку "Сформировать список операций"
 */
import { reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import type { IDataTestidProp } from '@/utils/types/types';

const emits = defineEmits(['unmount', 'responsCbed']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps<IDataTestidProp>();

const state = reactive({
  cbedList: null
});
</script>

<style scoped>
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 70%;
}
.left-block-modal {
  width: 30%;
  height: 10000px;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
}
@keyframes width {
  from {
    width: 1%;
  }
  to {
    width: 70%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 30%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 30vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 70vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
