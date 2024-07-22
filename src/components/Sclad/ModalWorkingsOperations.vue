<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          {{ props.is_type === 'ass' ? 'Сборочные единицы' : 'Детали' }} по
          операциям
        </h3>
        <span>Всего: {{ state.operation_stack.length }}</span>
        <div class="operation-block">
          <div
            class="type-operation"
            v-for="oper of state.operation_stack"
            :key="oper"
            @click="showOperation(oper)"
          >
            <span>{{ oper.id }}.</span>
            <span
              >{{ oper.name }} <span>({{ oper.couns_working }})</span></span
            >
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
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
  parametrs: () => [],
  working_arr: () => [],
  onlySelected: false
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

const operationFilter = () => {
  if (!state.operation_stack.length) return false;
  for (const inx in state.operation_stack) {
    for (const j in state.operation_stack) {
      if (state.operation_stack[inx].id < state.operation_stack[j].id) {
        const variabl = state.operation_stack[inx];
        state.operation_stack[inx] = state.operation_stack[j];
        state.operation_stack[j] = variabl;
      }
    }
  }
};

const filterOperation = () => {
  for (const item of props.working_arr) {
    if (!item.tech_process || !item.tech_process.operations) continue;

    for (const oper of item.tech_process.operations) {
      for (const ot of state.getTypeOperations) {
        if (oper.name == ot.id) {
          let check = true;
          for (const os of state.operation_stack) {
            if (os.id == ot.id) check = false;
          }

          if (check) state.operation_stack.push(ot);
          else check = true;
        }
      }
    }
  }
  operationFilter();
};

onMounted(async () => {
  state.loader = true;

  await operationStore.getAllTypeOperationsStatic({
    forWorking: props.is_type
  });

  state.loader = false;

  if (props.working_arr.length) filterOperation();
  else if (props.parametrs.length) state.operation_stack = props.parametrs;
  else state.operation_stack = state.getTypeOperations;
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
