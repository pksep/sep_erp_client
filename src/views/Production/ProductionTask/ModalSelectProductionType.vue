<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalSelectProductionType-Modal-ModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalSelectProductionType-Modal-ModalRight"
    >
      <div
        :style="hiddens"
        data-testid="ModalSelectProductionType-Modal-Hiddens"
      >
        <div
          data-testid="ModalSelectProductionType-Type-OperationContainer"
          class="content"
        >
          <div
            class="type-operation"
            data-testid="ModalSelectProductionType-Type-OperationMetalloworking"
            @click="destroyModalF('click', StockOrderType.metall)"
          >
            <img
              src="@/assets/icons/Production.png"
              alt=""
              class="icon-li"
              data-testid="ModalSelectProductionType-Type-OperationMetalloworkingImage"
            />
            Металлообработка
          </div>
          <div
            class="type-operation"
            data-testid="ModalSelectProductionType-TypeOperation-Assembly"
            @click="destroyModalF('click', StockOrderType.ass)"
          >
            <img
              src="@/assets/icons/Аssembly.png"
              alt=""
              class="icon-li"
              data-testid="ModalSelectProductionType-TypeOperationAssembly-Image"
            />
            Сборка
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Приход на склад от поставщика и производства
 * [DiscoveryConditions]:
 * Кликнул на "создать приход"
 */
import { useModal } from '@/extensions/use-modal';
import { StockOrderType } from '@sep-erp-server/zod-shared';

interface IModalSelectProductProps {
  dataTestid: string;
}

const emits = defineEmits(['click']);
const props = defineProps<IModalSelectProductProps>();

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);
</script>

<style scoped>
.content {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
  overflow: hidden;
}
.left-block-modal {
  width: 50vw;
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
    width: 1vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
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
