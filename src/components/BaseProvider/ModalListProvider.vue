<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalListProvider-LeftBlockModal-Background"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalListProvider-ContentModalRight-Container"
    >
      <div :style="hiddens">
        <h3 data-testid="ModalListProvider-Title-AddProvider">
          Добавить поставщика
        </h3>
        <h4 data-testid="ModalListProvider-Subtitle-ProvidersBase">
          База поставщиков
        </h4>
        <TableProvider
          @unmount="unmount_provider"
          data-testid="ModalListProvider-TableProvider-Component"
        />

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control" v-if="state.hasAcess">
            <button
              class="btn-status"
              @click="destroyModalF('unmount')"
              data-testid="ModalListProvider-Button-Cancel"
            >
              Отменить
            </button>
            <button
              class="btn-status btn-black"
              @click="addProvider"
              data-testid="ModalListProvider-Button-AddProvider"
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
 * /filebase
 * [DiscoveryConditions]:
 * Кликнул на 'Присвоить к...' -> Присвоить к Поставщику
 */

import { useModal } from '@/extensions/use-modal';
import TableProvider from '@/components/BaseProvider/TableProvider';
import { computed, onMounted, reactive } from 'vue';
import { useProvidersStore } from '@/stores/providers';
import { useAuthStore } from '@/stores/auth';
import type { IDataTestidProp } from '@/utils/types/types';

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const providerStore = useProvidersStore();

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  provider: null,
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseProvider', 'changeEverything')
  )
});

const props = defineProps<IDataTestidProp>();

const unmount_provider = prov => {
  state.provider = prov;
};
const addProvider = () => {
  emits('unmount', state.provider);
  destroyModalF();
};

onMounted(async () => {
  await providerStore.fetchGetProviders();
});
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
.scroll-table {
  width: 98%;
  height: 78vh;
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
