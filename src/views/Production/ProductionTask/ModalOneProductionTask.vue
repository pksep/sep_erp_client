<template>
  <div
    class="right-menu-modal"
    data-testid="ModalOneProductionTask-RightMenuModal"
  >
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalOneProductionTask-LeftDestroyModal"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalOneProductionTask-RightDestroyModal"
    >
      <div :style="hiddens" data-testid="ModalOneProductionTask-Hiddens">
        <h3 data-testid="ModalOneProductionTask-Title">
          Производственное задание № {{ state.productionTask?.id }}
        </h3>

        <div v-if="state.productionTask">
          <h3 data-testid="ModalOneProductionTask-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <CommonTable
            v-if="state.productionTask.workingPosition.length"
            :items="state.productionTask.workingPosition"
            :key="state.productionTask.workingPosition.length"
            :type-working="state.productionTask.working_type"
            :changePrioryIdx="true"
            :delite-position="true"
            @unmount-change-position="unmountChangePosition"
            data-testid="ModalOneProductionTask-CommonTable"
          />
        </div>

        <div
          v-if="props.details_filters"
          data-testid="ModalOneProductionTask-DetailsFilters"
        ></div>

        <div
          class="container__out-btn-control"
          data-testid="ModalOneProductionTask-ButtonControlContainer"
        >
          <div
            class="btn-control out-btn-control wh_40p"
            data-testid="ModalOneProductionTask-ButtonControl"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="updateProductionTask"
              data-testid="ModalOneProductionTask-UpdateButton"
            >
              Обновить производственное задание
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalOneProductionTask-Loader" />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /production-task Производственные задания
 * [DiscoveryConditions]:
 * Кликнуть на ячейку в таблице Детали по фильтрации
 */
import { useModal } from '@/extensions/use-modal';
import { useProductionTaskStore } from '@/stores/production-task';
import { onMounted, reactive } from 'vue';
import CommonTable from '@/views/Production/ProductionTask/CreateProductionTask/CommonTable';

import { IModalProductionTaskOneProps } from './interfaces/production-task';
import { showMessage } from '@/utils';

const productionTaskStore = useProductionTaskStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalProductionTaskOneProps>(), {});
const state = reactive({
  loader: false,
  productionTask: null
});

console.log('props/details_filters', props.productionTaskId);

const updateProductionTask = async () => {
  state.loader = true;

  const productionOperationPos = [];
  for (const productionOperation of state.productionTask.workingPosition) {
    const findPosition = state.productionTask.production_operation_pos.find(
      el => el.id === productionOperation.id
    );

    if (findPosition) {
      findPosition.idx = productionOperation.idx;
      findPosition.quantity =
        productionOperation.myQuantity || findPosition.quantity;

      productionOperationPos.push(findPosition);
    }
  }
  const result = await productionTaskStore.fetchUpdateProductionTask({
    production_operation_pos: productionOperationPos,
    productionTaskId: props.productionTaskId
  });
  result
    ? showMessage('', 'Успешно обновлено', 's')
    : showMessage('', 'Произошла ошибка при обновлении', 'e');

  state.loader = false;
};

const unmountChangePosition = ({ items: deliteItems }) => {
  state.productionTask.workingPosition =
    state.productionTask.workingPosition.filter(
      item => !deliteItems.find(delItem => delItem.id === item.id)
    );
};

onMounted(async () => {
  state.loader = true;
  state.productionTask = await productionTaskStore.fetchProductionTaskById(
    props.productionTaskId
  );

  console.log('productionTask: ', state.productionTask);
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
  width: 50%;
}
.left-block-modal {
  width: 50%;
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
    width: 50%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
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
    width: 50%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 5040%;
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
