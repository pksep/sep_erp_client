<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalListBuyer-destroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalListBuyer-destroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalListBuyer-hiddens">
        <h3 data-testid="ModalListBuyer-add-BuyerTitle">Добавить покупателя</h3>
        <h4 data-testid="ModalListBuyer-base-BuyersTitle">База Покупателей</h4>
        <TableBuyer
          @unmount="setBuyer"
          :attention="true"
          data-testid="ModalListBuyer-TableBuyer"
        />
        <div
          class="container__out-btn-control"
          data-testid="ModalListBuyer-container-OutBtnsControl"
        >
          <div
            class="btn-control out-btn-control"
            v-if="state.hasAcess"
            data-testid="ModalListBuyer-control-OutBtnsControl"
          >
            <button
              class="btn-status"
              @click="destroyModalF('unmount')"
              data-testid="ModalListBuyer-cancel-button"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="addBuyer"
              data-testid="ModalListBuyer-add-button"
            >
              Добавить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на ссылку "Покупатель селект"
 */

import TableBuyer from '@/components/BaseBuyer/TableBuyer';
import { useModal } from '@/extensions/use-modal';
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { IModalListBuyerProps } from './interfaces/interfaces';

const emits = defineEmits(['unmount']);

const props = defineProps<IModalListBuyerProps>();

const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  buyer: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  )
});

const setBuyer = buyer => {
  state.buyer = buyer;
};

const addBuyer = () => {
  emits('unmount', state.buyer);
  destroyModalF();
};
</script>
<style scoped>
.tr-select {
  background-color: #d3d3d3;
}
.inn_td {
  width: 30%;
}
table {
  width: 100%;
}
p {
  display: flex;
  flex-direction: column;
}
p input {
  width: 90%;
}
p textarea {
  width: 90%;
}
.right-menu-p > input {
  width: 70%;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 64%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 36%;
  float: left;
  height: 190px;
}
.out-btn-control {
  margin-top: 10px;
}
.span-type-files {
  width: 100%;
  display: flex;
  height: 100%;
  justify-content: center;
  align-items: center;
  font-size: 70px;
  color: #606060;
  background: #a4a4a4;
}
.imgShow-modal {
  height: 100%;
  width: 100%;
}
.imgShow-modal-div {
  display: flex;
  justify-content: center;
  widows: 100%;
  height: 100%;
}
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 40vw;
}
.left-block-modal {
  width: 60vw;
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
    width: 40vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 60vw;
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
    width: 60vw;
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
