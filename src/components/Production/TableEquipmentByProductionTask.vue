<template>
  <YTable
    ref="table"
    class="table-equipment-by-production-task"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="unmountRefresh"
  >
    <template #colspan>
      <col width="28px" />
      <col width="240px" />
      <col width="70px" />
      <col width="90px" />
      <col width="60px" />
      <col width="70px" />
      <col width="90px" />
      <col width="60px" />
      <col width="228px" />
    </template>

    <template #head>
      <YHeadTableRow
        class="table-equipment-by-production-task__head-row"
        :data-testid="`${dataTestid}-HeadRow}`"
      >
        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_popover"
          data-tour-id="EquipmentTable-Th-Actions"
          rowspan="2"
          :data-testid="`${dataTestid}-HeadRow-Popover`"
        />

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_name"
          data-excel-column="name"
          data-tour-id="EquipmentTable-Th-Name"
          rowspan="2"
          :class="{ 'selected-th': props.selectedColumns?.has('name') }"
          :data-testid="`${dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_employee"
          colspan="3"
          :data-testid="`${dataTestid}-HeadRow-Employee`"
        >
          Занятость на ПЗ
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_employee-current"
          colspan="3"
          :data-testid="`${dataTestid}-HeadRow-EmployeeCurrent`"
        >
          Занятость на данный момент
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_operations"
          data-excel-column="operations"
          data-tour-id="EquipmentTable-Th-Operations"
          rowspan="2"
          :class="{ 'selected-th': props.selectedColumns?.has('operations') }"
          :data-testid="`${dataTestid}-HeadRow-Operations`"
        >
          Операции
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="table-equipment-by-production-task__head-row table-equipment-by-production-task__head-row_sub"
        :data-testid="`${dataTestid}-HeadRow-Sub`"
      >
        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_count-position"
          data-excel-column="positions"
          data-tour-id="EquipmentTable-Th-Workload-CountPos"
          :class="{ 'selected-th': props.selectedColumns?.has('positions') }"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_count-entity"
          data-excel-column="entities"
          data-tour-id="EquipmentTable-Th-Workload-CountEntity"
          :class="{ 'selected-th': props.selectedColumns?.has('entities') }"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_time"
          data-excel-column="time"
          data-tour-id="EquipmentTable-Th-Workload-Time"
          :class="{ 'selected-th': props.selectedColumns?.has('time') }"
          :data-testid="`${dataTestid}-HeadRow-Sub-Time`"
        >
          Время, чч:мм
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_count-position"
          data-excel-column="currentPositions"
          data-tour-id="EquipmentTable-Th-Current-CountPos"
          :class="{
            'selected-th': props.selectedColumns?.has('currentPositions')
          }"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountPosition`"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_count-entity"
          data-excel-column="currentEntities"
          data-tour-id="EquipmentTable-Th-Current-CountEntity"
          :class="{
            'selected-th': props.selectedColumns?.has('currentEntities')
          }"
          :data-testid="`${dataTestid}-HeadRow-Sub-CountEntity`"
        >
          Кол-во сущностей
        </YTableTh>

        <YTableTh
          class="table-equipment-by-production-task__th table-equipment-by-production-task__th_time"
          data-excel-column="currentTime"
          data-tour-id="EquipmentTable-Th-Current-Time"
          :class="{ 'selected-th': props.selectedColumns?.has('currentTime') }"
          :data-testid="`${dataTestid}-HeadRow-Sub-Time`"
        >
          Время, чч:мм
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="item in state.items" :key="item.id">
        <YTableRow
          class="table-equipment-by-production-task__row"
          :data-testid="`${dataTestid}-Row${item.id}`"
          @click="unmountSelectEquipment(item.id)"
        >
          <!-- Онлайн табло по пользователю и др. -->
          <YTableTd
            class="table-equipment-by-production-task__td table-equipment-by-production-task__td_popover"
            :data-testid="`${dataTestid}-Row${item.id}-Popover`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
            @click.stop="togglePopover(item.id, $event)"
          >
            <div
              class="table-equipment-by-production-task__wrapper"
              :data-testid="`${dataTestid}-Row${item.id}-Popover-Wrapper`"
            >
              <YPopover
                class="table-equipment-by-production-task__popover"
                tooltip="ПЗ по оборудованию"
                :data-testid="`${dataTestid}-Row${item.id}-Popover-Popover`"
                :is-show="statePopover.popoverOpen[item.id]"
                :options="item.popover"
                @click.stop="togglePopover(item.id, $event)"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-Name`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.name }}
          </YTableTd>

          <!-- Кол-во позиций -->
          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-CountPosition`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.countPostion }}
          </YTableTd>

          <!-- Кол-во сущностей -->
          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-CountEntity`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.countEntity }}
          </YTableTd>

          <!-- Время чч:мм -->
          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-Time`"
            :rowspan="
              item.currentEmployee.length ? item.currentEmployee.length + 1 : 2
            "
          >
            {{ item.employee.time }}
          </YTableTd>
        </YTableRow>

        <template v-if="item.currentEmployee.length !== 0">
          <YTableRow
            v-for="(operation, idx) in item.currentEmployee"
            :key="idx"
            class="table-equipment-by-production-task__row table-equipment-by-production-task__row_operation"
            :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}`"
          >
            <!-- Кол-во позиций на данный момент -->
            <YTableTd
              class="table-equipment-by-production-task__td"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-CountPosition`"
            >
              {{ operation.countPostion }}
            </YTableTd>

            <!-- Кол-во сущностей на данный момент -->
            <YTableTd
              class="table-equipment-by-production-task__td"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-CountEntity`"
            >
              {{ operation.countEntity }}
            </YTableTd>

            <!-- Время чч:мм на данный момент -->
            <YTableTd
              class="table-equipment-by-production-task__td"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-Time`"
            >
              {{ operation.time }}
            </YTableTd>

            <!-- Операции -->
            <YTableTd
              class="table-equipment-by-production-task__td"
              :data-testid="`${dataTestid}-Row${item.id}-Operation${idx}-OperationName`"
            >
              {{ operation.operationName }}
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-else
          class="table-equipment-by-production-task__row table-equipment-by-production-task__row_operation"
          :data-testid="`${dataTestid}-Row${item.id}-NonOperation`"
        >
          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-CountPosition`"
          />

          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-CountEntity`"
          />

          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-Time`"
          />

          <YTableTd
            class="table-equipment-by-production-task__td"
            :data-testid="`${dataTestid}-Row${item.id}-NonOperation-OperationName`"
          />
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableEquipmentByProductionTaskEmit,
  ITableEquipmentByProductionTaskItemWithAction,
  ITableEquipmentByProductionTaskProps
} from '@/components/Production/interface';
import usePopover from '@/extensions/popover/use-popover';
import { Table } from '@pksep/yui';
import { onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'TableEquipmentByProductionTask'
});

const { closePopover, togglePopover, state: statePopover } = usePopover();
const router = useRouter();

const props = withDefaults(
  defineProps<ITableEquipmentByProductionTaskProps>(),
  {
    dataTestid: 'TableEquipmentByProductionTask',
    isFetchError: false
  }
);
const emit = defineEmits<ITableEquipmentByProductionTaskEmit>();

const state = reactive<{
  items: ITableEquipmentByProductionTaskItemWithAction[];
}>({
  items: []
});
const table = useTemplateRef<InstanceType<typeof Table>>('table');

const unmountSelectEquipment = (id: number): void =>
  emit('unmount-select-equipment', id);

/**
 * Передает запрос повторной загрузки таблицы оборудования.
 */
const unmountRefresh = (): void => {
  // Родитель повторяет запрос с текущим фильтром операции.
  emit('unmount-refresh');
};

watch(
  () => props.items,
  () => {
    init();
    if (table.value) {
      table.value.scrollToTop();
    }
  },
  {
    deep: true
  }
);

const init = (): void => {
  state.items = props.items.map(item => ({
    ...item,
    popover: [
      {
        value: 'ПЗ по оборудованию',
        function: () => {
          const { href } = router.resolve({
            name: 'task-by-equipment',
            params: {
              taskId: 'null',
              equipmentId: item.id
            }
          });

          window.open(href, '_blank');
        }
      }
    ]
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.table-equipment-by-production-task__head-row
  .table-equipment-by-production-task__th {
  height: 30px;
}

.table-equipment-by-production-task__head-row_sub {
  color: var(--text-brand);
}

.table-equipment-by-production-task__head-row_sub
  .table-equipment-by-production-task__th {
  height: 50px;
}

.table-equipment-by-production-task__head-row_sub
  .table-equipment-by-production-task__th:first-child {
  border-left: 0.5px solid var(--border-table);
}

th.table-equipment-by-production-task__th_popover,
th.table-equipment-by-production-task__th_name,
th.table-equipment-by-production-task__th_operations {
  border-bottom: 0.5px solid var(--border-table);
}

.table-equipment-by-production-task__row_operation
  .table-equipment-by-production-task__td:first-child {
  border-left: 0.5px solid var(--border-table);
}

.table-equipment-by-production-task__row_operation:nth-child(2)
  .table-equipment-by-production-task__td {
  border-top: 0.5px solid transparent;
}

.table-equipment-by-production-task__row_operation:last-child
  .table-equipment-by-production-task__td {
  border-bottom: 0.5px solid transparent;
}

.table-equipment-by-production-task__td {
  --td-vertical-padding: 10.5px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-equipment-by-production-task__wrapper {
  display: flex;
  justify-content: center;
}

th.selected-th {
  background-color: var(--table-surface-accent);
}
</style>
