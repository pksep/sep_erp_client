<template>
  <div v-if="!state.loader">
    <div id="print-content">
      <h3>
        Производственное задание № {{ state.task?.id || state.count + 1 }} от
        {{ getDateProuctionTask() }}
      </h3>
      <p>
        Сотрудник: <span class="bold">{{ state.user.login }}</span>
      </p>
      <p>Операции:</p>
      <table>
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
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Дата план. отгрузки</th>
          <th>Кол-во</th>
          <th>Время на изготовление мин./ч.</th>
          <th>Предыдущая операция</th>
          <th>Текущая операция</th>
          <th>Кол-во</th>
          <th>ФАКТИЧЕСКИ потраченное время в мин.</th>
          <th>Следующая операция</th>
          <th>Примечание</th>
        </thead>
        <tbody>
          <tr v-for="(item, inx) of state.positions" :key="inx">
            <td class="center">{{ inx + 1 }}</td>
            <td class="center" v-if="item?.detal_id">Д</td>
            <td class="center" v-if="item?.product_id">Изд.</td>
            <td class="center" v-else>СБ.</td>
            <td class="center">{{ item.entity?.articl }}</td>
            <td class="center">{{ item.entity?.name }}</td>
            <td class="center">{{ returnFirstDate(item.entity) }}</td>
            <td class="center">{{ item.myQuantity }}</td>
            <td class="center"></td>
            <td class="center">
              {{ item.userOperation?.prev?.full_name || '-' }}
            </td>
            <td class="center">{{ item.userOperation?.current?.full_name }}</td>
            <td class="center" contenteditable="true"></td>
            <td class="center"></td>
            <td class="center">
              {{ item.userOperation?.next?.full_name || '-' }}
            </td>
            <td class="center" contenteditable="true"></td>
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
import { useProductionTaskStore } from '../../../stores/production-task';
import { dateToFormat, showMessage } from '@/js';
import print from 'print-js';

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  task: null,
  count: 0,
  user: null,
  operations: [],
  positions: [],
  getPlanSelected: computed(() => productionTaskStore.getPlanSelected)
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

(async () => {
  const userId = Number(route.params.userId);
  const taskId = Number(route.params.taskId);
  if (!userId) {
    showMessage('', 'Не верно переданы параметры', 'w');
    return router.go(-1);
  }
  if (taskId) {
    state.task = await productionTaskStore.getTaskByUser({
      userId,
      taskId
    });
  } else {
    state.count = await productionTaskStore.getTaskCount();
  }

  const getPlanSelected = state.getPlanSelected;

  const userPositions = [];
  for (const item of getPlanSelected) {
    const findUser = item.selectedUsers.find(user => user.id === userId);
    if (findUser) {
      state.user = findUser;
      userPositions.push(item);
    }
  }

  const operations = [];
  for (const work of userPositions) {
    if (!work.entity?.techProcesses?.operations) continue;

    work.entity.techProcesses.operations =
      work.entity.techProcesses.operations.sort((a, b) => a.idx - b.idx);
    // Находим, в какой операции находится пользователь
    work.entity.techProcesses.operations?.forEach((operation, inx, arr) => {
      const findUser = operation.typeOperation.users.find(
        user => user.id === userId
      );
      if (findUser) {
        const itemOperation = {
          prev: arr[inx - 1],
          current: operation,
          next: arr[inx + 1]
        };

        operations.push(operation);

        work.userOperations = (work.userOperations || []).concat([
          itemOperation
        ]);
      }
    });

    const length = work.userOperations?.length;
    for (let i = 0; i < length; i++) {
      state.positions.push({
        ...work,
        userOperation: work.userOperations[i]
      });
    }
  }

  operations.forEach(item => {
    const findOperation = state.operations.find(
      operation => operation.tOperationId === item.tOperationId
    );
    if (findOperation) findOperation.count += 1;
    else
      state.operations.push({
        ...item,
        count: 1
      });
  });

  state.loader = false;
})();
</script>
