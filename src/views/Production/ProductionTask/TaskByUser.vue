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
          <tr class="th_black">
            <th>№</th>
            <th>Наименование</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(operation, inx) of state.operations" :key="inx">
            <td class="center">{{ inx + 1 }}</td>
            <td class="center">{{ operation.full_name }}</td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead>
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
        <tbody v-for="(item, inx) of state.getPlanSelected" :key="inx">
          <tr>
            <td :rowspan="getRowspan(item)" class="center">{{ inx + 1 }}</td>
            <!-- № -->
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
            <!-- Тип сущности -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.entity?.designation }}
            </td>
            <!-- Обозначение -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.entity?.name }}
            </td>
            <!-- Наименование -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ returnFirstDate(item.entity) }}
            </td>
            <!-- Дата план. отгрузки -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.myQuantity }}
            </td>
            <!-- Кол-во Заказанное по ПЗ -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.myQuantity }}
            </td>
            <!-- Осталось сделать -->
            <td :rowspan="getRowspan(item)" class="center"></td>
            <!-- Время на изготовление мин./ч. -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.before?.full_name || '-' }}
            </td>
            <!-- Предыдущая операция -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.current?.full_name }}
            </td>
            <!-- Текущая операция -->
            <td :rowspan="getRowspan(item)" class="center">
              {{ item.userOperations.after?.full_name || '-' }}
            </td>
            <!-- Следующая операция -->

            <td class="center" :rowspan="getRowspan(item)">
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
            v-for="emPosition of employePositions(item) || []"
            :key="emPosition.id"
          >
            <td class="center">{{ emPosition.executionDate }}</td>
            <td class="center">{{ emPosition.executionTime }}</td>
            <td class="center">{{ emPosition.quantity }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="btn-control">
      <button class="btn-small" @click="router.go(-1)">Назад</button>
      <button class="btn-small btn-add" @click="printPage">Печать</button>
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
    />
  </div>
  <Loader v-else />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { reactive, computed } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils';
import print from 'print-js';
import ModalMark from '@/components/Sclad/ModalMark';
import { uniqueId } from 'lodash';
import { getEmployePosition } from '../methods/index';
import {
  dateToFormat,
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
  if (!newMark) return;
  console.log('unmountMarksCreate: ', newMark);
  console.log('task', state.task);
  console.log('selectProductionOperation', state.selectProductionOperation);

  const findEmployePosition = getEmployePosition(
    newMark.oper_id,
    Number(route.params.userId),
    state.task
  );
  if (!findEmployePosition) return;
  console.log('findEmployePosition: ', findEmployePosition);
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

const getRowspan = (item: any): number => employePositions(item).length + 1;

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

    // Change this
    return findEmploye?.markExecutions || [];
  }
  return [];
};

const addNewMark = (item: any): void => {
  state.selectProductionOperation = item;
  state.selectOperation = item.userOperations.current;
  state.markModalKey = uniqueId('markmodal_');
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
