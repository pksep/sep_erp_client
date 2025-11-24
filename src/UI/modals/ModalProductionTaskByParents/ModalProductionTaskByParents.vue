<template>
  <ModalRight
    width="953px"
    class="modal-production-task-by-parents"
    :open
    :loader="state.loader"
    @unmount-close="unmountClose"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title>ПЗ по родителям</template>

    <template #default>
      <div class="modal-production-task-by-parents__content">
        <div class="modal-production-task-by-parents__block">
          <div class="modal-production-task-by-parents__label-block">
            <div class="modal-production-task-by-parents__label-title">
              Для {{ typeLabel }}:
            </div>

            <div class="modal-production-task-by-parents__label-value">
              {{ state.name }}
            </div>
          </div>

          <div class="modal-production-task-by-parents__label-block">
            <div class="modal-production-task-by-parents__label-title">
              Обозначение:
            </div>

            <div class="modal-production-task-by-parents__label-value">
              {{ state.designation }}
            </div>
          </div>

          <div class="modal-production-task-by-parents__label-block">
            <div class="modal-production-task-by-parents__label-title">
              Потребность по ПЗ родителям:
            </div>

            <div class="modal-production-task-by-parents__label-value">
              {{ state.demandByPTParents }}
            </div>
          </div>

          <div class="modal-production-task-by-parents__label-block">
            <div class="modal-production-task-by-parents__label-title">
              Дефицит по ПЗ родителям:
            </div>

            <div class="modal-production-task-by-parents__label-value">
              {{ state.deficitByPTParents }}
            </div>
          </div>

          <div class="modal-production-task-by-parents__label-block">
            <div class="modal-production-task-by-parents__label-title">
              Кол-во на складе:
            </div>

            <div class="modal-production-task-by-parents__label-value">
              {{ state.quantityOnStock }}
            </div>
          </div>
        </div>

        <div class="modal-production-task-by-parents__block">
          <div class="modal-production-task-by-parents__table-title">
            Список ПЗ
          </div>

          <TablePTByEntity :tasks="state.tasks" />
          <div class="modal-production-task-by-parents__table"></div>

          <div class="modal-production-task-by-parents__total">Всего:{{}}</div>
        </div>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import useDetal from '@/api/detal';
import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import TablePTByEntity from '@/components/ProductionTask/TablePTByEntity.vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IModalProductionTaskByParentsEmit,
  IModalProductionTaskByParentsProps
} from '@/UI/modals/ModalProductionTaskByParents/interface/interface';
import { showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { IzdType, RelativesProductionTasksType } from '@pksep/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'ModalProductionTaskByParents'
});

const {
  fetchGetRelativesProductionTask: fetchGetRelativesProductionTaskByDetal
} = useDetal();

const props = withDefaults(defineProps<IModalProductionTaskByParentsProps>(), {
  dataTestid: 'ModalProductionTaskByParents'
});
const emit = defineEmits<IModalProductionTaskByParentsEmit>();

const unmountClose = (): void => {
  emit('unmount-close');
};

const state = reactive<{
  name: string;
  designation: string;
  demandByPTParents: number;
  deficitByPTParents: number;
  quantityOnStock: number;
  loader: boolean;
  tasks: ITablePTByEntityTask[];
}>({
  name: '',
  designation: '',
  demandByPTParents: 0,
  deficitByPTParents: 0,
  quantityOnStock: 0,
  loader: false,
  tasks: []
});

const typeLabel = computed(() => {
  if (props.type === 'material') return 'материала';
  if (props.type === 'cbed') return 'сборки';
  if (props.type === 'detal') return 'детали';
  return '';
});

const init = async (): Promise<void> => {
  if (!props.type || !props.id) return unmountClose();

  try {
    state.loader = true;
    let res;
    switch (props.type) {
      case IzdType.detal:
        res = await fetchGetRelativesProductionTaskByDetal(props.id);
        break;
      default:
        break;
    }
    if (res) {
      const item = res.relativeEntity;

      state.name = item.name;
      state.designation = item.designation;
      state.demandByPTParents = item.totalNeedsByRelatives;
      state.deficitByPTParents = item.totalDeficitByRelatives;
      state.quantityOnStock = item.quantity;

      console.log('productionOperationPoses', res.productionOperationPoses);

      state.tasks = getProductionTasks(res.productionOperationPoses) || [];

      console.log(state.tasks);
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);
  } finally {
    state.loader = false;
  }
};

const getProductionTasks = (
  originTasks: RelativesProductionTasksType[]
): ITablePTByEntityTask[] => {
  const taskMap: Map<number, ITablePTByEntityTask> = new Map();

  console.log('origin', originTasks);

  for (const task of originTasks) {
    let mapItem: ITablePTByEntityTask;
    let isExist = false;

    if (!taskMap.has(task.productionTaskId)) {
      taskMap.set(task.productionTaskId, {
        id: task.productionTaskId,
        startTime: task.startTime,
        dateExecution: task.dueData,
        items: []
      });
    } else {
      isExist = true;
    }

    mapItem = taskMap.get(task.productionTaskId);
    if (!mapItem) return;

    if (isExist) {
      mapItem.startTime =
        mapItem.startTime < task.startTime ? task.startTime : mapItem.startTime;
    }

    mapItem.items.push({
      id: task.relativeId,
      deficit: task.deficitByTask,
      demand: task.needsByProductionTask,
      designation: task.relativeDesignation,
      name: task.relativeName,
      type: task.relativeType
    });

    console.log('map id', task.productionTaskId);
  }

  console.log('test');

  console.log('map', taskMap.values());

  return Array.from(taskMap.values());
};

watch(
  () => props.open,
  () => {
    console.log('props', props.open);

    if (props.open) {
      init();
    }
  }
);
</script>

<style scoped>
.modal-production-task-by-parents {
  color: var(--black3);
}
.modal-production-task-by-parents__content,
.modal-production-task-by-parents__block {
  display: flex;
  flex-direction: column;
}

.modal-production-task-by-parents__content {
  gap: 20px;
}

.modal-production-task-by-parents__block {
  gap: 15px;
}

.modal-production-task-by-parents__label-block {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 18px;
}

.modal-production-task-by-parents__label-title {
  color: var(--blue1);
}

.modal-production-task-by-parents__label-value {
}

.modal-production-task-by-parents__table-title {
  font-size: 18px;
  color: var(--black);
}

.modal-production-task-by-parents__table {
}

.modal-production-task-by-parents__total {
  color: var(--blue1);
  font-weight: 700;
}
</style>
