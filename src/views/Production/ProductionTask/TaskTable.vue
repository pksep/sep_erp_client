<template>
  <YTable
    data-testid="TaskTable-Table"
    @unmount-scroll="callPagination"
    class="task-table"
  >
    <template #colspan>
      <col style="width: 70px" />
      <col style="width: 100px" />
      <col style="width: 80px" />
      <col style="width: 110px" />
      <col style="width: 110px" />
      <col style="width: 182px" />
      <col style="width: 150px" />
      <col style="width: 151px" />
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskTable-Tr">
        <YTableTh data-testid="TaskTable-Th-NumberPZ">Номер ПЗ</YTableTh>
        <YTableTh data-testid="TaskTable-Th-DateCreate">Дата создания</YTableTh>
        <YTableTh data-testid="TaskTable-Th-TypePZ">ПЗ на Сборку/МО</YTableTh>
        <YTableTh data-testid="TaskTable-Th-TimeExecution">
          Время выполнения, мин./ч
        </YTableTh>
        <YTableTh data-testid="TaskTable-Th-PrecentExecution">
          Общий % выполнения
        </YTableTh>
        <YTableTh data-testid="TaskTable-Th-DateDone">Дата выполнения</YTableTh>
        <YTableTh data-testid="TaskTable-Th-Description">Описание</YTableTh>
        <YTableTh v-if="props.showStatus" data-testid="TaskTable-Th-Status">
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <YTableRow
        v-for="(item, inx) of state.getProductionTask"
        :key="inx"
        :class="{
          'td-row': true,
          'td-row-all': item.id === state.selectItem?.id,
          tooltip: true
        }"
        @dblclick="dbClick(item)"
        @click="click(item)"
        data-testid="TaskTable-Tbody-Tr"
      >
        <YTableTd class="center" data-testid="TaskTable-Td-NumberPZ">
          {{ item.id }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskTable-Td-DateCreate">
          {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskTable-Td-TaskType">
          {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskTable-Td-ExecutionTime">
          {{ item.commonTimeExecution }}
        </YTableTd>
        <YTableTd
          class="center"
          data-testid="TaskTable-Td-CompletionPercentage"
        />
        <YTableTd class="center" data-testid="TaskTable-Td-DueDate">
          <span v-if="!props.showStatus">
            {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}</span
          >
          <DueCalendar
            v-else
            :date="item.due_data"
            :production-task-id="item.id"
            data-testid="TaskTable-Td-DueCalendar"
          />
        </YTableTd>
        <YTableTd class="center">{{ item.description }}</YTableTd>
        <YTableTd
          class="center"
          v-if="props.showStatus"
          data-testid="TaskTable-Td-Status"
        >
          <select
            class="select"
            v-model="item.status"
            @change="changeStatus(item)"
            data-testid="TaskTable-Td-StatusSelect"
          >
            <option
              v-for="status in Object.values(StatusProductionTaskEnum)"
              :key="status"
              :value="status"
              data-testid="TaskTable-Td-StatusOption"
            >
              {{ status }}
            </option>
          </select>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  GetProductionTaskDtoZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { computed, nextTick, onMounted, reactive, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { useProductionTaskStore } from '@/stores/production-task';
import DueCalendar from '@/views/Production/ProductionTask/DueCalendar.vue';
import { isArray } from 'lodash';

interface ITaskTableProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;
}

const productionTaskStore = useProductionTaskStore();

const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true,
  status: StatusProductionTaskEnum.active
});

const state = reactive({
  selectItem: null,
  currentPage: 0,
  getProductionTask: computed(() => productionTaskStore.getProductionTask),
  getProductTaskCount: computed(
    () => productionTaskStore.getProductionTaskCount
  )
});

const emits = defineEmits([
  'unmount-click',
  'change-status',
  'unmount-dbclick',
  'update-data'
]);

watch(
  () => props.status,
  async (lastVal, newVal) => {
    if (lastVal !== newVal) {
      state.currentPage = 0;
      productionTaskStore.cleanProductionTask();
      await fetchTaskList();
    }
  }
);

watch(
  () => props.productionOperationType,
  async (lastVal, newVal) => {
    if (lastVal !== newVal) {
      state.currentPage = 0;
      productionTaskStore.cleanProductionTask();
      await nextTick();
      await fetchTaskList();
    }
  },
  { deep: true }
);

watch(
  () => props.responsibleUserIds,
  async () => {
    state.currentPage = 0;
    productionTaskStore.cleanProductionTask();
    await nextTick();
    await fetchTaskList();
  },
  { deep: true }
);

const changeStatus = item => emits('change-status', item);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-dbclick', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmount-click', item);
};

const paginationFetch = async () => {
  state.currentPage += 1;
  await fetchTaskList();
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getProductTaskCount,
    itemsLength: state.getProductionTask.length,
    state: state,
    scrollElement: '.table-container'
  });
};

const fetchTaskList = async () => {
  const params: GetProductionTaskDtoZodType = {
    page: state.currentPage,
    status: props.status,
    responsibleUserIds: []
  };

  if (isArray(props.responsibleUserIds) && props.responsibleUserIds.length)
    params.responsibleUserIds = props.responsibleUserIds;

  if (props.productionOperationType)
    params.productionOperationType = props.productionOperationType;

  await productionTaskStore.fetchGetProductionTaskPagination(params);

  if (state.getProductionTask.length < 20 && state.currentPage < 5) {
    await paginationFetch();
  } else {
    emits('update-data');
  }
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();
});
</script>

<style scoped>
.task-table {
  height: calc(100vh - 400px);
}

.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}
</style>
