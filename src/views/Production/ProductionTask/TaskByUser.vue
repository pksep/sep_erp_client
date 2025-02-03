<template>
  <div v-if="!state.loader">
    <div id="print-content">
      <h3 data-testid="TaskByUser-Title-TaskId">
        Производственное задание № {{ state.task?.id }} от
        {{ getDateProuctionTask() }}
      </h3>
      <p data-testid="TaskByUser-User-Login">
        Сотрудник: <span class="bold">{{ state.task?.user?.login }}</span>
      </p>
      <p>Операции:</p>
      <table class="operation-table" data-testid="TaskByUser-OperationTable">
        <thead data-testid="TaskByUser-OperationTable-Header">
          <tr>
            <th>№</th>
            <th>Наименование</th>
            <th>Кол-во</th>
            <th>Дата выполнения</th>
          </tr>
        </thead>
        <tbody data-testid="TaskByUser-OperationTable-Body">
          <tr
            v-for="(operation, inx) of state.operations"
            :key="inx"
            data-testid="TaskByUser-OperationTable-Row"
          >
            <td class="center" data-testid="TaskByUser-OperationTable-Number">
              {{ inx + 1 }}
            </td>
            <td class="center" data-testid="TaskByUser-OperationTable-Name">
              {{ operation.full_name }}
            </td>
            <td class="center" data-testid="TaskByUser-OperationTable-Count">
              {{ operation.count }}
            </td>
            <td
              class="center"
              data-testid="TaskByUser-OperationTable-ExecutionDate"
            ></td>
          </tr>
        </tbody>
      </table>

      <table data-testid="TaskByUser-PlanTable">
        <thead class="fixed_table" data-testid="TaskByUser-PlanTable-Header">
          <tr>
            <th>№</th>
            <th>Деталь/Сб/Изд</th>
            <th>Обозначение</th>
            <th>Наименование</th>
            <th>Дата план. отгрузки</th>
            <th>Кол-во</th>
            <th>Время на изготовление мин./ч.</th>
            <th>Предыдущая операция</th>
            <th>Текущая операция</th>
            <th>Следующая операция</th>
            <th>Добавить отметку</th>
          </tr>
        </thead>
        <tbody
          v-for="(item, inx) of state.getPlanSelected"
          :key="inx"
          data-testid="TaskByUser-PlanTable-Body"
        >
          <tr data-testid="TaskByUser-PlanTable-Row">
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-Number"
            >
              {{ inx + 1 }}
            </td>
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
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-Designation"
            >
              {{ item.entity?.designation }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-Name"
            >
              {{ item.entity?.name }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-PlanDate"
            >
              {{ returnFirstDate(item.entity) }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-Quantity"
            >
              {{ item.myQuantity }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-Empty"
            ></td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-PreviousOperation"
            >
              {{ item.userOperations.before?.full_name || '-' }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-NextOperation"
            >
              {{ item.userOperations.after?.full_name || '-' }}
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="TaskByUser-PlanTable-CurrentOperation"
            >
              {{ item.userOperations.current?.full_name }}
            </td>

            <td class="center" data-testid="TaskByUser-PlanTable-AddMark">
              <img
                src="@/assets/img/link.jpg"
                @click="addNewMark(item)"
                class="link_img"
                atl="Создать новую отметку"
              />
            </td>
          </tr>
          <tr
            v-for="emPosition of employePositions(item) || []"
            :key="emPosition"
            data-testid="TaskByUser-PlanTable-SubRow"
          >
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-Quantity"
            >
              {{ emPosition.quantity }}
            </td>
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-ExecutionTime"
            >
              {{ emPosition.executionTime }}
            </td>
            <td
              class="center"
              data-testid="TaskByUser-PlanTable-SubRow-Description"
            >
              {{ emPosition.description }}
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
      v-if="state.markModalKey && state.markParametrs"
      :key="state.markModalKey"
      @unmount="unmountMarksCreate"
      :parametrs="state.markParametrs"
      data-testid="TaskByUser-ModalMark"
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
import { dateToFormat } from '@sep-erp-server/zod-shared';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  task: null,
  operations: [],
  getPlanSelected: computed(() =>
    productionTaskStore.getPlanSelected.map(el => {
      el.isChange = false;
      el.newMarkExecutions = {
        quantity: '',
        executionTime: '',
        description: null
      };
      return el;
    })
  ),
  markModalKey: null,
  markParametrs: null
});

const unmountMarksCreate = data => {
  console.log('unmountMarksCreate: ', data);
};

const returnFirstDate = entity => {
  const { shipments } = entity;

  return shipments?.length ? dateToFormat(shipments[0].date_shipments) : '-';
};
const getDateProuctionTask = () =>
  state.task?.createdAt
    ? new Date(state.task.createdAt).toLocaleDateString('ru-RU')
    : new Date().toLocaleDateString('ru-RU');

const printPage = () => {
  print({
    printable: 'print-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственное задание',
    font_size: '10pt'
  });
};

const getRowspan = item => employePositions(item).length + 1;

/**
 * Получаем отметки по пользователю
 * При указании getPosition возвращаем позицию с пользователем и отметками
 **/
const employePositions = (item: any, getOperationPos = false): any[] => {
  const { userOperations } = item;

  for (const po of state.task.production_operation_pos) {
    const findOperationPos = po.operationPositions.find(
      (el: any) => el.id === userOperations.current.id
    );

    if (!findOperationPos) continue;
    const findEmploye = findOperationPos.employeePositions.find(
      emPos => emPos.userId === Number(route.params.userId)
    );

    if (getOperationPos) return findOperationPos;

    return findEmploye?.markExecutions || [];
  }
  return [];
};

const addNewMark = (item: any): void => {
  const operation = item.userOperations.current;

  state.markParametrs = {
    ...item,
    ...operation,
    operation_id: operation.id
  };
  state.markModalKey = uniqueId('markmodal_');

  // try {
  //   if (!item.newMarkExecutions.quantity)
  //     return showMessage('', 'Введите кол-во сделанных', 'w');
  //   if (!item.newMarkExecutions.executionTime)
  //     return showMessage('', 'Введите фактическое потраченное время', 'w');

  //   const positionList = employePositions(item);
  //   positionList.push({
  //     quantity: item.newMarkExecutions.quantity,
  //     executionTime: item.newMarkExecutions.executionTime,
  //     description: item.newMarkExecutions.description
  //   });

  //   item.newMarkExecutions = {
  //     quantity: '',
  //     executionTime: '',
  //     description: ''
  //   };

  //   const updateData = {
  //     productionTaskId: Number(route.params.taskId),
  //     employeePositions: employePositions(item, true)
  //   };

  //   const result = await productionTaskStore.fetchUpdateMarks(updateData);
  //   return result
  //     ? showMessage('', 'Обновление прошло успешно', 's')
  //     : showMessage('', 'Произошла ошибка при обновлении', 'e');
  // } catch (err) {
  //   console.error(err);
  // }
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
