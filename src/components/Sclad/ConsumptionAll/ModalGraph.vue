<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalGraph-destroyModalLeft"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalGraph-destroyModalRight">
      <div :style="hiddens" data-testid="ModalGraph-hiddens">
        <h3>График потребления</h3>

        <div class="head_block" data-testid="ModalGraph-head_block">
          <span>Для: </span>
          <span style="font-weight: bold">Круг</span>
          <span style="font-weight: bold">Сталь</span>
          <span style="font-weight: bold">Круг</span>
        </div>

        <div
          class="block header_block"
          data-testid="ModalGraph-block-header_block"
        >
          <DatePicterRange
            @unmount="changeDatePicterRange"
            data-testid="ModalGraph-DatePicterRange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /consumptionall Среднестатистическое потребление
 * [DiscoveryConditions]:
 * Кликнул на  "График потребления"
 */

import DatePicterRange from '@/UI/DatePicterRange.vue';
import { useModal } from '@/extensions/use-modal';
import type { IDataTestidProp } from '@/utils/types/types';

const emit = defineEmits(['unmount']);
const { destroyModalLeft, hiddens, destroyModalRight, destroyModalF } =
  useModal(emit);

const props = defineProps<IDataTestidProp>();

/**
 * @TODO функция не реализована.
 * @date 22.07.2024
 */
const changeDatePicterRange = val => {
  console.log(val);
};
</script>

<style scoped>
.block {
  margin-top: 15px;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 50%;
}
.left-block-modal {
  width: 50%;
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
    width: 50%;
  }
}
@keyframes width-right {
  from {
    width: 0%;
  }
  to {
    width: 50%;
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
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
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
