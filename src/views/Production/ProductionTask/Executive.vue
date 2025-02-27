<template>
  <div>
    <div>
      <h3 data-testid="TaskByUser-Title-TaskId">
        Производственное задание № {{ props.task?.id }} от
        {{ getDateProuctionTask() }}
      </h3>
      <p data-testid="TaskByUser-User-Login">
        Сотрудник: <span class="bold">{{ props.task?.user?.login }}</span>
      </p>
      <p>Операции:</p>
      <table class="operation-table" data-testid="TaskByUser-OperationTable">
        <thead class="th_black" data-testid="TaskByUser-OperationTable-Header">
          <tr>
            <th>№</th>
            <th>Наименование</th>
          </tr>
        </thead>
        <tbody data-testid="TaskByUser-OperationTable-Body">
          <tr
            data-testid="TaskByUser-OperationTable-Row"
            v-for="(operation, inx) of state.operations"
            :key="inx"
          >
            <td data-testid="TaskByUser-OperationTable-Number" class="center">
              {{ inx + 1 }}
            </td>
            <td class="center" data-testid="TaskByUser-OperationTable-Name">
              {{ operation.full_name }}
            </td>
          </tr>
        </tbody>
      </table>

      <table data-testid="TaskByUser-PlanTable">
        <thead data-testid="TaskByUser-PlanTable-Header">
          <tr class="th_black">
            <th rowspan="2">№</th>
            <th rowspan="2">Тип сущности</th>
            <th rowspan="2">Обозначение</th>
            <th rowspan="2">Наименование</th>
            <th rowspan="2">Дата план. отгрузки</th>
            <th rowspan="2">Кол-во Заказанное по ПЗ</th>
            <th rowspan="2">Осталось сделать</th>
            <th rowspan="2">Время на изготовление мин./ч.</th>
            <th rowspan="2">Предыдущая операция</th>
            <th rowspan="2">Текущая операция</th>
            <th rowspan="2">Следующая операция</th>
            <th colspan="4">Отметки о выполнении</th>
          </tr>
          <tr>
            <th>Добавить отметку</th>
            <th>Дата исполнения</th>
            <th>Время выполнения</th>
            <th>Кол-во</th>
          </tr>
        </thead>
        <tbody
          data-testid="TaskByUser-PlanTable-Body"
          v-for="(item, inx) of state.getPlanSelected"
          :key="inx"
        >
          <tr data-testid="TaskByUser-PlanTable-Row">
            <td
              data-testid="TaskByUser-PlanTable-Number"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ inx + 1 }}
            </td>
            <!-- № -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.detal_id"
              data-testid="TaskByUser-PlanTable-Type"
            >
              Д
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.product_id"
              data-testid="TaskByUser-PlanTable-Type"
            >
              Изд.
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.cbed_id"
              data-testid="TaskByUser-PlanTable-Type"
            >
              СБ.
            </td>
            <!-- Тип сущности -->
            <td
              data-testid="TaskByUser-PlanTable-Designation"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ item.entity?.designation }}
            </td>
            <!-- Обозначение -->
            <td
              data-testid="TaskByUser-PlanTable-Name"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ item.entity?.name }}
            </td>
            <!-- Наименование -->
            <td
              data-testid="TaskByUser-PlanTable-PlanDate"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ returnFirstDate(item.entity) }}
            </td>
            <!-- Дата план. отгрузки -->
            <td
              data-testid="TaskByUser-PlanTable-Quantity"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ item.myQuantity }}
            </td>
            <!-- Кол-во Заказанное по ПЗ -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-LeftToDo"
            >
              {{ leftToDo(item) }}
            </td>
            <!-- Осталось сделать -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-TimeForDone"
            ></td>
            <!-- Время на изготовление мин./ч. -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-PreviousOperation"
            >
              {{ item.userOperations.before?.full_name || '-' }}
            </td>
            <!-- Предыдущая операция -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-CurrentOperation"
            >
              {{ item.userOperations.current?.full_name }}
            </td>
            <!-- Текущая операция -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.after?.full_name || '-' }}
            </td>
            <!-- Следующая операция -->

            <td
              class="center"
              :rowspan="getRowspan(item)"
              data-testid="TaskByUser-PlanTable-AddMark"
            >
              <img
                src="@/assets/img/link.jpg"
                @click="addNewMark(item)"
                class="link_img"
                atl="Создать новую отметку"
              />
            </td>
            <!-- Добавить отметку -->
          </tr>
          <tr
            v-for="emPosition of marksByProductionTask(item) || []"
            :key="emPosition.id"
            data-testid="TaskByUser-PlanTable-SubRow"
          >
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-DateBuild"
            >
              {{ emPosition.date_build }}
            </td>
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-ExecutionTime"
            >
              {{ emPosition.execution_time }}
            </td>
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-Quantity"
            >
              {{ emPosition.kol }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ModalMark
      v-if="state.markModalKey && state.selectOperation"
      :key="state.markModalKey"
      :max-by-complect="null"
      :operation-id="state.selectOperation?.id"
      :id="state.selectProductionOperation?.id"
      :t-operation-id="state.selectOperation?.tOperationId"
      :production-taks-id="props.task.id"
      :type-izd="
        props.task?.working_type === StockOrderType.ass
          ? ProductionOperationType.assembly
          : ProductionOperationType.metalworking
      "
      @unmount="unmountMarksCreate"
      data-testid="TaskByUser-ModalMark"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue';
import ModalMark from '@/components/Sclad/ModalMark';
import { uniqueId } from 'lodash';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import {
  dateToFormat,
  ModelMarks,
  moreMinusNum,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';

const props = withDefaults(
  defineProps<{
    task;
  }>(),
  {}
);

const state = reactive({
  operations: [],
  getPlanSelected: computed(() => props.task.workingPosition),

  markModalKey: null,
  selectOperation: null,
  selectProductionOperation: null
});

const unmountMarksCreate = (newMark: any): void => {
  if (!newMark || !state.selectProductionOperation) return;
  state.selectProductionOperation?.userOperations?.current?.marks.push(newMark);
};

const returnFirstDate = (entity: any): string => {
  const { shipments } = entity;

  return shipments?.length ? dateToFormat(shipments[0].date_shipments) : '-';
};

const getDateProuctionTask = (): string =>
  props.task?.createdAt
    ? new Date(props.task.createdAt).toLocaleDateString('ru-RU')
    : new Date().toLocaleDateString('ru-RU');

const getRowspan = (item: any): number =>
  marksByProductionTask(item).length + 1;

const marksByProductionTask = (item: any): ModelMarks[] => {
  const marks = item?.userOperations?.current?.marks;
  if (!marks) return [];

  return marks.filter((el: any) => el.production_task_id === props.task.id);
};

const addNewMark = (item: any): void => {
  state.selectProductionOperation = item;
  state.selectOperation = item.userOperations.current;
  state.markModalKey = uniqueId('markmodal_');
};

const leftToDo = (item: any): number => {
  const marks = item?.userOperations?.current?.marks;
  if (!marks) return item.myQuantity;

  const createByMarks = marks.reduce(
    (curr, mark) =>
      mark.production_task_id === props.task.id
        ? curr + Number(mark.kol)
        : curr,
    0
  );

  return moreMinusNum(item.myQuantity - createByMarks);
};

onMounted(() => {
  state.getPlanSelected.forEach(position =>
    state.operations.push(position.userOperations.current)
  );
});
</script>

<style scoped>
.operation-table {
  width: 40%;
}

.btn-control {
  margin-top: 34px;
}

.add-time-btn {
  margin: 0px;
  padding: 0px;
  width: 200px;
  height: 25px;
}
</style>
