<template>
  <YTable
    data-testid="TaskTable-Table"
    @unmount-scroll="callPagination"
    class="task-table"
  >
    <template #colspan>
      <col v-if="props.inModal" style="width: 50px" />
      <col v-if="props.inModal" style="width: 65px" />
      <col :style="{ width: props.inModal ? '75px' : '70px' }" />
      <col :style="{ width: props.inModal ? '90px' : '100px' }" />
      <col :style="{ width: props.inModal ? '70px' : '80px' }" />
      <col :style="{ width: props.inModal ? '110px' : '110px' }" />
      <col :style="{ width: props.inModal ? '115px' : '110px' }" />
      <col :style="{ width: props.inModal ? '110px' : '182px' }" />
      <col :style="{ width: props.inModal ? '350px' : '150px' }" />
      <col
        v-if="props.showStatus"
        :style="{ width: props.inModal ? '128px' : '154px' }"
      />
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskTable-Tr">
        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Checkbox" />
        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Number"
          >№</YTableTh
        >
        <YTableTh
          data-testid="TaskTable-Th-NumberPZ"
          :style="{ 'padding-inline': props.inModal ? '10px' : 0 }"
          >Номер ПЗ</YTableTh
        >
        <YTableTh data-testid="TaskTable-Th-DateCreate">Дата создания</YTableTh>
        <YTableTh data-testid="TaskTable-Th-TypePZ" style="padding-inline: 10px"
          >ПЗ на СБ/МО</YTableTh
        >
        <YTableTh
          data-testid="TaskTable-Th-TimeExecution"
          style="padding-inline: 10px"
        >
          Время выполнения ч/мин
        </YTableTh>
        <YTableTh data-testid="TaskTable-Th-PrecentExecution">
          Общий % выполнения
        </YTableTh>
        <YTableTh
          data-testid="TaskTable-Th-DateDone"
          :style="{ 'padding-inline': props.inModal ? 0 : '40px' }"
          >Дата выполнения</YTableTh
        >
        <YTableTh data-testid="TaskTable-Th-Description">Примечание</YTableTh>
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
        <YTableTd
          v-if="props.inModal"
          class="center"
          data-testid="TaskTable-Td-Number"
          @click.stop
        >
          <YCheckbox
            size="small"
            :model-value="state.selectItem?.id === item.id"
            @update:model-value="() => click(item)"
          />
        </YTableTd>
        <YTableTd
          v-if="props.inModal"
          class="center"
          data-testid="TaskTable-Td-Number"
        >
          {{ inx + 1 }}
        </YTableTd>
        <YTableTd class="center" data-testid="TaskTable-Td-NumberPZ">
          {{ item.id }}
        </YTableTd>
        <YTableTd
          class="center"
          data-testid="TaskTable-Td-DateCreate"
          style="padding-inline: 0"
        >
          {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
        </YTableTd>

        <YTableTd data-testid="TaskTable-Td-TaskType">
          <div class="center_block">
            <YBadges
              :text="item.working_type === StockOrderType.metall ? 'МО' : 'СБ'"
              type="contrast-blue"
              readonly
              disabled
            />
          </div>
        </YTableTd>

        <YTableTd class="center" data-testid="TaskTable-Td-ExecutionTime">
          {{ Number((item.commonTimeExecution / 60).toFixed(2)) }} /
          {{ item.commonTimeExecution }}
        </YTableTd>

        <YTableTd
          class="center"
          data-testid="TaskTable-Td-CompletionPercentage"
        >
          <div class="center_block" style="gap: 10px">
            <YCircularProgress
              :percent="item.percentCreated || 0"
              :data-testid="`TaskTable-Td-CompletionPercentage-CircleProgress`"
            />
            {{ (item.percentCreated || 0) + '%' }}
          </div>
        </YTableTd>

        <YTableTd
          class="center"
          data-testid="TaskTable-Td-DueDate"
          @dblclick.stop
        >
          <span v-if="!props.showStatus || props.inModal">
            {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}</span
          >
          <DueCalendar
            v-else
            :date="item.due_data"
            :production-task-id="item.id"
            data-testid="TaskTable-Td-DueCalendar"
          />
        </YTableTd>

        <YTableTd data-testid="TaskTable-Td-Description">{{
          item.description
        }}</YTableTd>

        <YTableTd
          class="center"
          v-if="props.showStatus"
          data-testid="TaskTable-Td-Status"
          @dblclick.stop
          @click.stop
        >
          <div v-if="props.inModal">
            <YBadges
              disabled
              :type="
                item.status === StatusProductionTaskEnum.active
                  ? 'green'
                  : item.status === StatusProductionTaskEnum.inactive
                    ? 'red'
                    : 'pink'
              "
              :text="item.status"
            />
          </div>
          <div v-else class="task-table__wrapper">
            <SelectStatus
              data-testid="TaskTable-Td-StatusSelect"
              @change="newVal => changeStatus(item.id, newVal)"
              v-model="item.status"
            />
          </div>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
  <Loader v-if="state.loader" />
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
import SelectStatus from '@/views/Production/ProductionTask/SelectStatus.vue';
import Loader from '@/UI/Loader.vue';

interface ITaskTableProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;
  inModal?: boolean;
}

const productionTaskStore = useProductionTaskStore();

const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true,
  status: StatusProductionTaskEnum.active,
  inModal: false
});

const state = reactive({
  selectItem: null,
  currentPage: 0,
  loader: false,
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
      state.selectItem = null;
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
      state.selectItem = null;
      productionTaskStore.cleanProductionTask();
      await nextTick();
      await fetchTaskList();
    }
  },
  { deep: true, immediate: true }
);

watch(
  () => props.responsibleUserIds,
  async () => {
    state.currentPage = 0;
    state.selectItem = null;
    productionTaskStore.cleanProductionTask();
    await nextTick();
    await fetchTaskList();
  },
  { deep: true }
);

const changeStatus = (id: number, newStatus: StatusProductionTaskEnum) =>
  emits('change-status', { id, status: newStatus });

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-dbclick', item);
};

const click = (item: any): void => {
  state.selectItem = state.selectItem?.id === item.id ? null : item;
  emits('unmount-click', state.selectItem);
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
    scrollElement: '.scroll-wrapper__slot'
  });
};

const fetchTaskList = async () => {
  state.loader = true;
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
  state.loader = false;
};

onMounted(async () => {
  productionTaskStore.cleanProductionTask();
});
</script>

<style scoped>
.task-table {
  height: calc(100vh - 385px);
}

.table-th {
  line-height: 18px !important;
  height: 66px;
}

.table-td {
  word-wrap: break-word;
  padding-block: 2px !important;
  height: 40px;
}

.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
  display: none;
}

.task-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
