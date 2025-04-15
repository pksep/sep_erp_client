<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalWorkingsOperations-DestroyModalLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalWorkingsOperations-DestroyModalRight"
    >
      <div :style="hiddens" data-testid="ModalWorkingsOperations-Hiddens">
        <h3 data-testid="ModalWorkingsOperations-Title">
          {{ props.is_type === 'ass' ? 'Сборочные единицы' : 'Детали' }} по
          операциям
        </h3>
        <div
          class="operation-block"
          data-testid="ModalWorkingsOperations-OperationBlock"
        >
          <div
            class="type-operation"
            v-for="oper of state.getTypeOperations"
            :key="oper"
            @click="showOperation(oper)"
            :data-testid="`ModalWorkingsOperations-Type-Operation${oper.id}`"
          >
            <span data-testid="ModalWorkingsOperations-Type-OperationId"
              >{{ oper.id }}.</span
            >
            <span data-testid="ModalWorkingsOperations-Type-OperationName">
              <span
                npo-copy
                data-testid="ModalWorkingsOperations-Type-OperationNameCopy"
              >
                {{ oper.name }}
              </span>
              <span
                data-testid="ModalWorkingsOperations-Type-OperationCounsWorking"
                >({{ oper.couns_working }})</span
              >
            </span>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalWorkingsOperations-Loader" />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Сборка => Сборка по операциям
 * [DiscoveryConditions]:
 * Кликнул на "Сборка по операциям" => "список операций"
 */

import { reactive, onMounted, computed } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useRouter } from 'vue-router';
import { useOperationStore } from '@/stores/operation';
import { IModalWorkingsOperationsProps } from '@/components/Sclad/interfaces/interfaces';

const operationStore = useOperationStore();
const router = useRouter();
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(defineProps<IModalWorkingsOperationsProps>(), {
  working_arr: () => []
});

const state = reactive({
  operation_stack: [],
  loader: false,
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const showOperation = oper => {
  if (props.onlySelected) {
    emit('unmount', oper);
    return destroyModalF();
  }

  if (props.is_type === 'ass')
    router.replace({
      path: `/assembly/operation-assemble/${oper.id}/${oper.name}`
    });
  if (props.is_type === 'metall')
    router.replace({
      path: `/metalloworking/operation-metall/${oper.id}/${oper.name}`
    });
};

onMounted(async () => {
  state.loader = true;

  await operationStore.getAllTypeOperationsStatic({
    forWorking: props.is_type
  });

  state.loader = false;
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
