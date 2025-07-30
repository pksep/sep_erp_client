<template>
  <div
    class="table-container scroll-table"
    data-testid="TaskTable-Container"
    @scroll="callPagination"
    :style="`${props.style}`"
  >
    <table data-testid="TaskTable-Table">
      <thead class="fixed_table" data-testid="TaskTable-Header">
        <tr data-testid="TaskTable-Tr">
          <th data-testid="TaskTable-Th-Number">№</th>
          <th data-testid="TaskTable-Th-NumberPZ">Номер ПЗ</th>
          <th data-testid="TaskTable-Th-DateCreate">Дата создания</th>
          <th data-testid="TaskTable-Th-TypePZ">ПЗ на Сборку/МО</th>
          <th data-testid="TaskTable-Th-TimeExecution">
            Время выполнения, ч/мин.
          </th>
          <th data-testid="TaskTable-Th-PrecentExecution">
            Общий % выполнения
          </th>
          <th data-testid="TaskTable-Th-DateDone">Дата выполнения</th>
          <th data-testid="TaskTable-Th-Description">Описание</th>
          <th v-if="props.showStatus" data-testid="TaskTable-Th-Status">
            Статус
          </th>
        </tr>
      </thead>
      <tbody data-testid="TaskTable-Body">
        <tr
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
          <td class="center" data-testid="TaskTable-Td-Number">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="TaskTable-Td-NumberPZ">
            {{ item.id }}
          </td>
          <td class="center" data-testid="TaskTable-Td-DateCreate">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center" data-testid="TaskTable-Td-TaskType">
            {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
          </td>
          <td class="center" data-testid="TaskTable-Td-ExecutionTime">
            {{ Number((item.commonTimeExecution / 60).toFixed(2)) }}/{{
              item.commonTimeExecution
            }}
          </td>
          <td
            class="center"
            data-testid="TaskTable-Td-CompletionPercentage"
          ></td>
          <td class="center" data-testid="TaskTable-Td-DueDate">
            <span v-if="!props.showStatus">
              {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}</span
            >
            <DueCalendar
              v-else
              :date="item.due_data"
              :production-task-id="item.id"
              data-testid="TaskTable-Td-DueCalendar"
            />
          </td>
          <td class="center">{{ item.description }}</td>
          <td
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
          </td>
        </tr>
      </tbody>
    </table>
  </div>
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

<style soped>
.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}

thead.fixed_table {
  z-index: 2;
  background-color: #b6b6b6;
}

.fixed_table:after {
  content: '';
  display: block;
  position: absolute;
  width: 100%;
  height: 32px;
  background-color: #b6b6b6;
  border-bottom: 1px solid rgb(211, 211, 211);
  top: -1px;
  left: 0;
  z-index: -1;
}
</style>
