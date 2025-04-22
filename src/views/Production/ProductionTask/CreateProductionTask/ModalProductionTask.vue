<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalProductionTask-LeftOverlay"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalProductionTask-RightContent"
    >
      <div :style="hiddens" data-testid="ModalProductionTask-HiddenContent">
        <div data-testid="ModalProductionTask-ContentWrapper">
          <h3 data-testid="ModalProductionTask-Title">
            Действующие производственные задания
          </h3>

          <MiniNavigation
            @unmount="unmountNavOrder"
            :arr-data="['Сборки', 'МО']"
            data-testid="ModalProductionTask-MiniNavigation"
          />

          <TaskTable
            :items="state.getProductionTask"
            @unmount-click="selectRows"
            :show-status="false"
            data-testid="ModalProductionTask-TaskTable"
          />

          <div
            class="btn-control out-btn-control wh_40p"
            v-if="state.selectProductionTask"
            data-testid="ModalProductionTask-ButtonControl"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="selectProductionTask"
              data-testid="ModalProductionTask-SaveButton"
            >
              Выбрать
            </button>
          </div>
        </div>
        <Loader v-if="state.loader" data-testid="ModalProductionTask-Loader" />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /create-production-task
 * [DiscoveryConditions]:
 * Кликнуть на фильтр Формируем список сборок/Деталей
 */
import MiniNavigation from '@/UI/MiniNavigation';
import { useModal } from '@/extensions/use-modal';
import { computed, onMounted, reactive } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TaskTable from '@/views/Production/ProductionTask/TaskTable';
import { StatusProductionTask } from '@/stores/enums/production-task';
import { IGetProductionTaskPafination } from '@/stores/interfaces/production-task';
import { StockOrderType } from '@sep-erp-server/zod-shared';

interface IModalProductionTaskProps {
  productionOperationType?: StockOrderType.ass | StockOrderType.metall;
}

const productionTaskStore = useProductionTaskStore();

const props = defineProps<IModalProductionTaskProps>();
const emits = defineEmits(['select']);

const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const state = reactive({
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  selectProductionTask: null,
  loader: true,
  typeMenuInx: 1
});

const selectRows = (item): void => {
  state.selectProductionTask = item;
};

const selectProductionTask = (): void => {
  if (!state.selectProductionTask) return;
  emits('select', state.selectProductionTask.id);
  destroyModalF();
};

const unmountNavOrder = async (inx: number): Promise<void> => {
  if (state.typeMenuInx === inx) return;
  state.typeMenuInx = inx;

  state.loader = true;
  await getProducitonTask();
  state.loader = false;
};

const getProducitonTask = async (): Promise<void> => {
  productionTaskStore.cleanProductionTask();

  const params: IGetProductionTaskPafination = {
    page: 0,
    status: StatusProductionTask.active
  };

  if (state.typeMenuInx === 2)
    params.productionOperationType = StockOrderType.ass;
  if (state.typeMenuInx === 3)
    params.productionOperationType = StockOrderType.metall;

  await productionTaskStore.fetchGetProductionTaskPagination(params);
};

onMounted(async () => {
  await getProducitonTask();

  state.loader = false;
});
</script>

<style scoped>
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
</style>
