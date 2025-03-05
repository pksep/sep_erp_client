<template>
  <div v-if="!state.loader" data-testid="TaskByUser-Title-NotLoader">
    <div id="print-content" data-testid="TaskByUser-Title-PrintContent">
      <h3 data-testid="TaskByUser-Title-TaskId">
        Производственное задание № {{ state.task?.id }} от
        {{ getDateProuctionTask() }}
      </h3>
      <p data-testid="TaskByUser-User-Login">
        Сотрудник: <span class="bold">{{ state.task?.user?.login }}</span>
      </p>
      <p data-testid="TaskByUser-Operation">Операции:</p>
      <table class="operation-table" data-testid="TaskByUser-OperationTable">
        <thead class="th_black" data-testid="TaskByUser-OperationTable-Header">
          <tr data-testid="TaskByUser-OperationTableHeader-TableRow">
            <th data-testid="TaskByUser-OperationTableHeader-Number">№</th>
            <th data-testid="TaskByUser-OperationTableHeader-Name">
              Наименование
            </th>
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
          <tr
            class="th_black"
            data-testid="TaskByUser-PlanTableHeader-TableRow"
          >
            <th data-testid="TaskByUser-PlanTableHeader-Number" rowspan="2">
              №
            </th>
            <th data-testid="TaskByUser-PlanTableHeader-Type" rowspan="2">
              Тип сущности
            </th>
            <th
              rowspan="2"
              data-testid="TaskByUser-PlanTableHeader-Designation"
            >
              Обозначение
            </th>
            <th rowspan="2" data-testid="TaskByUser-PlanTableHeader-Name">
              Наименование
            </th>
            <th
              rowspan="2"
              data-testid="TaskByUser-PlanTableHeader-DateOfShipments"
            >
              Дата план. отгрузки
            </th>
            <th
              rowspan="2"
              data-testid="TaskByUser-PlanTableHeader-CountShipments"
            >
              Кол-во Заказанное по ПЗ
            </th>
            <th rowspan="2" data-testid="TaskByUser-PlanTableHeader-LeftDo">
              Осталось сделать
            </th>
            <th
              data-testid="TaskByUser-PlanTableHeader-TimeProduction"
              rowspan="2"
            >
              Время на изготовление мин./ч.
            </th>
            <th
              data-testid="TaskByUser-PlanTableHeader-PreviousOperation"
              rowspan="2"
            >
              Предыдущая операция
            </th>
            <th
              rowspan="2"
              data-testid="TaskByUser-PlanTableHeader-CurrentOperation"
            >
              Текущая операция
            </th>
            <th
              rowspan="2"
              data-testid="TaskByUser-PlanTableHeader-NextOperation"
            >
              Следующая операция
            </th>
            <th
              colspan="4"
              data-testid="TaskByUser-PlanTableHeader-MarkExcution"
            >
              Отметки о выполнении
            </th>
          </tr>
          <tr>
            <th data-testid="TaskByUser-PlanTableHeader-AddExcution">
              Добавить отметку
            </th>
            <th data-testid="TaskByUser-PlanTableHeader-DateExecution">
              Дата исполнения
            </th>
            <th data-testid="TaskByUser-PlanTableHeader-TimeExecution">
              Время выполнения
            </th>
            <th data-testid="TaskByUser-PlanTableHeader-Count">Кол-во</th>
          </tr>
        </thead>
        <tbody
          v-for="(item, inx) of state.getPlanSelected"
          :key="inx"
          :data-testid="`TaskByUser-PlanTable-Body${item.id}`"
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
            :data-testid="`TaskByUser-PlanTable-SubRow${emPosition.id}`"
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

    <div class="btn-control" data-testid="TaskByUser-ButtonControl">
      <button
        class="btn-small"
        @click="router.go(-1)"
        data-testid="TaskByUser-Button-Back"
      >
        Назад
      </button>
      <button
        class="btn-small btn-add"
        @click="printPage"
        data-testid="TaskByUser-Button-Print"
      >
        Печать
      </button>
    </div>

    <ModalMark
      v-if="state.markModalKey && state.selectOperation"
      :key="state.markModalKey"
      :max-by-complect="null"
      :operation-id="state.selectOperation?.id"
      :id="state.selectProductionOperation?.id"
      :t-operation-id="state.selectOperation?.tOperationId"
      :production-taks-id="state.task.id"
      :type-izd="
        state.task?.working_type === 'ass'
          ? ProductionOperationType.assembly
          : ProductionOperationType.metalworking
      "
      @unmount="unmountMarksCreate"
      :data-testid="`TaskByUser-ModalMark${state.selectProductionOperation?.id}`"
    />
  </div>
  <Loader v-else data-testid="TaskByUser-Loader" />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import print from 'print-js';
import ModalMark from '@/components/Sclad/ModalMark';
import { uniqueId } from 'lodash';
import {
  dateToFormat,
  ModelMarks,
  moreMinusNum,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  task: null,
  operations: [],
  getPlanSelected: computed(() => productionTaskStore.getPlanSelected),

  markModalKey: null,
  selectOperation: null,
  selectProductionOperation: null
});

const unmountMarksCreate = (newMark: any): void => {
  if (!newMark || !state.selectProductionOperation) return;
  console.log('unmountMarksCreate: ', newMark);
  console.log('task', state.task);
  console.log('selectProductionOperation', state.selectProductionOperation);

  state.selectProductionOperation?.userOperations?.current?.marks.push(newMark);
};

const returnFirstDate = (entity: any): string => {
  const { shipments } = entity;

  return shipments?.length ? dateToFormat(shipments[0].date_shipments) : '-';
};

const getDateProuctionTask = (): string =>
  state.task?.createdAt
    ? new Date(state.task.createdAt).toLocaleDateString('ru-RU')
    : new Date().toLocaleDateString('ru-RU');

const printPage = (): void => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственное задание',
    font_size: '10pt'
  });
};

const getRowspan = (item: any): number =>
  marksByProductionTask(item).length + 1;

const marksByProductionTask = (item: any): ModelMarks[] => {
  const marks = item?.userOperations?.current?.marks;
  if (!marks) return [];

  return marks.filter((el: any) => el.production_task_id === state.task.id);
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
      mark.production_task_id === state.task.id
        ? curr + Number(mark.kol)
        : curr,
    0
  );

  return moreMinusNum(item.myQuantity - createByMarks);
};

(async () => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);
  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }
  if (taskId) {
    state.task = await productionTaskStore.fetchGetTaskByUser({
      userId,
      taskId
    });

    state.getPlanSelected.forEach(position =>
      state.operations.push(position.userOperations.current)
    );
  }

  state.loader = false;
})();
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
