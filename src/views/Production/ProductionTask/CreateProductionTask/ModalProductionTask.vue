<template>
  <ModalRight
    v-bind="props"
    width="905px"
    :data-tour-id="props.open ? 'ModalProductionTask-Main' : undefined"
    :loader="state.loader"
    :on-unmount-support="startThisTour"
    @unmount-close="closeModal"
  >
    <template #title>Действующие производственные задания</template>

    <FilterStatus
      data-tour-id="ModalProductionTask-Filter-Filtr1-1"
      :selected-values="[stateTaskTable.status]"
      @change="unmountChangeStatus"
    />

    <div
      class="modal-production-task-content"
      data-testid="ModalProductionTask-ContentWrapper"
    >
      <YSwitch
        data-testid="ModalProductionTask-MiniNavigation"
        data-tour-id="ModalProductionTask-TypeSwitch"
        style="width: fit-content; margin-bottom: 10px"
        :default-value="selecteSwitchLabel"
        :items="types"
        @change="unmountNavOrder"
      />

      <TaskTable
        data-testid="ModalProductionTask-TaskTable"
        in-modal
        is-search
        :is-error-fetch="stateTaskTable.isErrorFetch"
        :production-operation-type="stateTaskTable.productionOperationType"
        :production-task-count="stateTaskTable.count"
        :production-tasks="stateTaskTable.items"
        :show-status="true"
        @unmount-click="selectRows"
        @unmount-refresh="unmountRefresh"
        @unmount-scroll="callPagination"
        @unmount-search="unmountSearchValue"
      />
    </div>
    <div
      class="action-buttons center_block"
      data-testid="ModalProductionTask-ButtonControl"
    >
      <YButton
        data-testid="ModalProductionTask-SaveButton"
        data-tour-id="ModalProductionTask-Button-Otmenit-1"
        type="outline"
        @click="closeModal"
      >
        Отменить
      </YButton>
      <YButton
        data-testid="ModalProductionTask-SaveButton"
        data-tour-id="ModalProductionTask-Button-Dobavit-2"
        :disabled="!state.selectProductionTask"
        @click="selectProductionTask"
      >
        Добавить
      </YButton>
    </div>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalProductionTaskTour } from './modal-production-task.tour';
/**
 * [TemplateDiscovery]:
 * /create-production-task
 * [DiscoveryConditions]:
 * Кликнуть на фильтр Формируем список сборок/Деталей
 */
import { nextTick, reactive, watch } from 'vue';
import TaskTable from '@/views/Production/ProductionTask/TaskTable.vue';
import { ModelProductionTask, StockOrderType } from '@pksep/zod-shared';
import { IModalProductionTaskProps } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import ModalRight from '@/UI/ModalRight.vue';
import useTaskTable from '@/components/ProductionTask/extensions/use-task-table';
import { ISwitchEmitItem } from '@/extensions/interface/interface';
import FilterStatus from '@/views/Production/ProductionTask/FilterStatus.vue';

const {
  callPagination,
  fetchProductionTask,
  paginationFetch,
  state: stateTaskTable,
  unmountSearchValue,
  unmountChangeStatus,
  unmountRefresh,
  selecteSwitchLabel,
  reset,
  types
} = useTaskTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          const res = await calle();
          // Не запускаем автопагинацию после ошибки текущего запроса.
          if (stateTaskTable.isErrorFetch) return res;

          if (stateTaskTable.items.length <= 20 && stateTaskTable.page < 5) {
            return await paginationFetch();
          }

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const props = defineProps<IModalProductionTaskProps>();
const emits = defineEmits(['select', 'unmount-close']);

const state = reactive({
  selectProductionTask: null,
  loader: false
});

/**
 * Запоминает выбранное производственное задание из таблицы
 * @param item - выбранное производственное задание
 */
const selectRows = (item: ModelProductionTask): void => {
  state.selectProductionTask = item;
};

/**
 * Закрывает модальное окно и сбрасывает выбранное задание
 */
const closeModal = () => {
  emits('unmount-close');
  state.selectProductionTask = null;
};

/**
 * Передает выбранное производственное задание родительскому компоненту
 */
const selectProductionTask = (): void => {
  emits('select', state.selectProductionTask);
  closeModal();
};

/**
 * Меняет фильтр типа производственного задания и перезагружает список
 * @param data - выбранный пункт переключателя
 */
const unmountNavOrder = async (
  data: ISwitchEmitItem<number>
): Promise<void> => {
  // Сохраняем текущие строки до успешной загрузки нового типа ПЗ.
  stateTaskTable.page = 0;
  await nextTick();
  if (data.index === 1)
    stateTaskTable.productionOperationType = StockOrderType.ass;
  else if (data.index === 2)
    stateTaskTable.productionOperationType = StockOrderType.metall;
  else stateTaskTable.productionOperationType = null;

  await init();
};

/**
 * Очищает пагинацию и загружает первую страницу производственных заданий
 */
const init = async (): Promise<void> => {
  // Первая страница заменит текущие строки только после успешного ответа.
  stateTaskTable.page = 0;
  await fetchProductionTask();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  }
);

const { startThisTour } = useTour(
  'modal-production-task-tour',
  modalProductionTaskTour
);
</script>

<style scoped>
.modal-production-task-content {
  height: calc(100vh - 284px);
  padding: 15px;
  border-radius: 5px;
  background-color: var(--surface-input-secondary);
}

.action-buttons {
  margin-top: 30px;
  box-shadow: 0 0 22px 0 #00000012;
  gap: 20px;
  padding: 15px;
  border-radius: 10px;
}

:deep(.task-table) {
  height: calc(100vh - 374px);
}
</style>
