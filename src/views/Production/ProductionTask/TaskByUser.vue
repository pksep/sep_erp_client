<template>
  <div v-if="!state.loader">
    <div id="print-content">
      <h3>
        Производственное задание № {{ state.task?.id }} от
        {{ getDateProuctionTask() }}
      </h3>
      <p>
        Сотрудник: <span class="bold">{{ state.task?.user?.login }}</span>
      </p>
      <p>Операции:</p>
      <table class="operation-table">
        <thead>
          <th>№</th>
          <th>Наименование</th>
          <th>Кол-во</th>
          <th>Дата выполнения</th>
        </thead>
        <tbody>
          <tr v-for="(operation, inx) of state.operations" :key="inx">
            <td class="center">{{ inx + 1 }}</td>
            <td class="center">{{ operation.full_name }}</td>
            <td class="center">{{ operation.count }}</td>
            <td class="center"></td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead class="fixed_table">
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
          <th>Кол-во</th>
          <th>ФАКТИЧЕСКИ потраченное время в мин.</th>
          <th>Примечание</th>
        </thead>
        <tbody v-for="(item, inx) of state.getPlanSelected" :key="inx">
          <tr>
            <td :rowspan="getRowspan(item)" class="center">{{ inx + 1 }}</td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.detal_id"
            >
              Д
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.product_id"
            >
              Изд.
            </td>
            <td :rowspan="getRowspan(item)" class="center" v-if="item?.cbed_id">
              СБ.
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.entity?.designation }}
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.entity?.name }}
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ returnFirstDate(item.entity) }}
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.myQuantity }}
            </td>
            <td :rowspan="getRowspan(item)" class="center"></td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.before?.full_name || '-' }}
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.after?.full_name || '-' }}
            </td>
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.current?.full_name }}
            </td>
            <td
              class="center"
              v-text="item.newMarkExecutions.quantity"
              contenteditable="true"
              @keyup="e => changeNewMarkExecution(item, e.target, 'quantity')"
            ></td>
            <td
              class="center"
              v-text="item.newMarkExecutions.executionTime"
              contenteditable="true"
              @keyup="
                e => changeNewMarkExecution(item, e.target, 'executionTime')
              "
            ></td>
            <td
              class="center"
              v-text="item.newMarkExecutions.description"
              contenteditable="true"
              @keyup="
                e => changeNewMarkExecution(item, e.target, 'description')
              "
              @keypress.enter="addNewMark(item)"
            ></td>
          </tr>
          <tr
            v-for="emPosition of employePositions(item) || []"
            :key="emPosition"
          >
            <td class="center">{{ emPosition.quantity }}</td>
            <td class="center">{{ emPosition.executionTime }}</td>
            <td class="center">{{ emPosition.description }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="btn-control">
      <button class="btn-small" @click="router.go(-1)">Назад</button>
      <button class="btn-small btn-add" @click="printPage">Печать</button>
    </div>
  </div>
  <Loader v-else />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { dateToFormat, showMessage } from '@/utils';
import print from 'print-js';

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
  )
});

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

const changeNewMarkExecution = (item, val, field) => {
  const value = val.innerText.trim();
  if (field !== 'description') {
    if (isNaN(value)) {
      val.innerText = 0;
      return showMessage('', 'Должно быть числом', 'w');
    }
  }

  item.newMarkExecutions[field] = value;
};

const addNewMark = async item => {
  try {
    if (!item.newMarkExecutions.quantity)
      return showMessage('', 'Введите кол-во сделанных', 'w');
    if (!item.newMarkExecutions.executionTime)
      return showMessage('', 'Введите фактическое потраченное время', 'w');

    const positionList = employePositions(item);
    positionList.push({
      quantity: item.newMarkExecutions.quantity,
      executionTime: item.newMarkExecutions.executionTime,
      description: item.newMarkExecutions.description
    });

    item.newMarkExecutions = {
      quantity: '',
      executionTime: '',
      description: ''
    };

    const updateData = {
      productionTaskId: Number(route.params.taskId),
      employeePositions: employePositions(item, true)
    };

    const result = await productionTaskStore.fetchUpdateMarks(updateData);
    return result
      ? showMessage('', 'Обновление прошло успешно', 's')
      : showMessage('', 'Произошла ошибка при обновлении', 'e');
  } catch (err) {
    console.error(err);
  }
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
