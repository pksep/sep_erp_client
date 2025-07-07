<template>
  <div>
    <div>
      <div class="header-information">
        <div>
          <h3 data-testid="Executive-Title-TaskId">
            Производственное задание № {{ props.task?.id }} от
            {{ getDateProuctionTask() }}
          </h3>
          <p data-testid="Executive-User-Login" v-if="props.showUser">
            Сотрудник: <span class="bold">{{ props.task?.user?.login }}</span>
          </p>
        </div>
        <div
          data-testid="Executive-DataPicterContainer"
          class="calendar-container"
        >
          <label>Дата выполнения:</label>
          <YCalendar :set-date="props.task?.due_data" />
        </div>
        <div>
          <textarea
            maxlength="250"
            cols="30"
            rows="10"
            placeholder="Примечание"
            :value="props.task?.description"
            data-testid="TableOperation-Note-Textarea"
          ></textarea>
        </div>
      </div>

      <table data-testid="Executive-PlanTable">
        <thead data-testid="Executive-PlanTable-Header">
          <tr class="th_black">
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Number">
              №
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Type">
              Тип
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Image">
              Изображение
            </th>
            <th
              rowspan="2"
              data-testid="Executive-PlanTable-Header-Designation"
            >
              Обозначение
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Name">
              Наименование
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-PlanDate">
              Дата план. отгрузки
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Quantity">
              Кол-во Заказанное по ПЗ
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-LeftToDo">
              Осталось сделать
            </th>
            <th
              rowspan="2"
              data-testid="Executive-PlanTable-Header-TimeForDone"
            >
              Время на изготовление мин./ч.
            </th>
            <th rowspan="2" data-testid="Executive-PlanTable-Header-Operation">
              Операции
            </th>
            <th
              rowspan="2"
              data-testid="Executive-PlanTable-Header-PreviousOperation"
            >
              Предыдущая операция
            </th>
            <th
              rowspan="2"
              data-testid="Executive-PlanTable-Header-CurrentOperation"
            >
              Текущая операция
            </th>
            <th
              rowspan="2"
              data-testid="Executive-PlanTable-Header-NextOperation"
            >
              Следующая операция
            </th>
            <th colspan="4" data-testid="Executive-PlanTable-Header-Marks">
              Отметки о выполнении
            </th>
          </tr>
          <tr>
            <th id="add-marks" data-testid="Executive-PlanTable-Header-AddMark">
              Добавить отметку
            </th>
            <th data-testid="Executive-PlanTable-Header-DateExecution">
              Дата исполнения
            </th>
            <th data-testid="Executive-PlanTable-Header-TimeExecution">
              Время выполнения
            </th>
            <th data-testid="Executive-PlanTable-Header-QuantityExecution">
              Кол-во
            </th>
          </tr>
        </thead>
        <tbody
          data-testid="Executive-PlanTable-Body"
          v-for="(item, inx) of state.getPlanSelected"
          :key="inx"
          class="td-row"
        >
          <tr data-testid="Executive-PlanTable-Row">
            <td
              data-testid="Executive-PlanTable-Number"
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
              data-testid="Executive-PlanTable-Type"
            >
              Д
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.product_id"
              data-testid="Executive-PlanTable-Type"
            >
              Изд.
            </td>
            <td
              :rowspan="getRowspan(item)"
              class="center"
              v-if="item?.cbed_id"
              data-testid="Executive-PlanTable-Type"
            >
              СБ.
            </td>

            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="Executive-PlanTable-Type"
            >
              <AvaTable :document-path="item?.entity?.ava_path" />
            </td>
            <!-- Тип сущности -->
            <td
              data-testid="Executive-PlanTable-Designation"
              :rowspan="getRowspan(item)"
              class="center"
              @click="openModal(item)"
            >
              {{ item.entity?.designation }}
            </td>
            <!-- Обозначение -->
            <td
              data-testid="Executive-PlanTable-Name"
              :rowspan="getRowspan(item)"
              class="center"
              @click="openModal(item)"
            >
              {{ item.entity?.name }}
            </td>
            <!-- Наименование -->
            <td
              data-testid="Executive-PlanTable-PlanDate"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ returnFirstDate(item.entity) }}
            </td>
            <!-- Дата план. отгрузки -->
            <td
              data-testid="Executive-PlanTable-Quantity"
              :rowspan="getRowspan(item)"
              class="center"
            >
              {{ item.myQuantity }}
            </td>
            <!-- Кол-во Заказанное по ПЗ -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="Executive-PlanTable-LeftToDo"
            >
              {{ leftToDo(item) }}
            </td>
            <!-- Осталось сделать -->
            <td
              :rowspan="getRowspan(item)"
              class="center"
              data-testid="Executive-PlanTable-TimeForDone"
            ></td>
            <!-- Время на изготовление мин./ч. -->
            <td
              class="center"
              :rowspan="getRowspan(item)"
              :data-testid="`Executive-PlanTable-TimeForDone${item.id}`"
            >
              <p
                :data-testid="`Executive-PlanTable-TimeForDoneParagraph${item.id}`"
              >
                {{ showOperationLength(item) }}
              </p>
              <img
                src="@/assets/img/link.jpg"
                @click="openOperationPath(item)"
                class="link_img"
                atl="Показать"
              />
            </td>
            <td
              :rowspan="getRowspan(item)"
              :class="{
                center: true,
                hover: true,
                work_operation: true,
                'operation-item': true,
                [calculateOperationStyle(
                  item.userOperations.before?.createCount || 0,
                  item.myQuantity
                )]: true,
                success_operation:
                  item.userOperations?.before?.createCount >= item.myQuantity
              }"
              data-testid="Executive-PlanTable-PreviousOperation"
            >
              <p :data-testid="`Executive-TableCell-ParagraphTextOperation`">
                {{ item.userOperations.before?.full_name || '-' }}
              </p>
              <p
                v-if="item.userOperations.before"
                :data-testid="`Executive-TableCell-ParagraphTextOperationComplete`"
              >
                Готово:
                {{ item.userOperations.before?.createCount }} из
                {{ item.myQuantity }}
              </p>
            </td>
            <!-- Предыдущая операция -->
            <td
              :rowspan="getRowspan(item)"
              :class="{
                center: true,
                'operation-item': true,
                [calculateOperationStyle(
                  item.userOperations.current?.createCount || 0,
                  item.myQuantity
                )]: true
              }"
              data-testid="Executive-PlanTable-CurrentOperation"
            >
              <p :data-testid="`Executive-TableCell-ParagraphTextOperation`">
                {{ item.userOperations.current?.full_name || '-' }}
              </p>
              <p
                v-if="item.userOperations.current"
                :data-testid="`Executive-TableCell-ParagraphTextOperationComplete`"
              >
                Готово:
                {{ item.userOperations.current?.createCount }} из
                {{ item.myQuantity }}
              </p>
            </td>
            <!-- Текущая операция -->
            <td
              :rowspan="getRowspan(item)"
              :class="{
                center: true,
                hover: true,
                work_operation: true,
                'operation-item': true,
                [calculateOperationStyle(
                  item.userOperations.after?.createCount || 0,
                  item.myQuantity
                )]: true,
                success_operation:
                  item.userOperations.after?.createCount >= item.myQuantity
              }"
              data-testid="Executive-PlanTable-PreviousOperation"
            >
              <p :data-testid="`Executive-TableCell-ParagraphTextOperation`">
                {{ item.userOperations.after?.full_name || '-' }}
              </p>
              <p
                v-if="item.userOperations.after"
                :data-testid="`Executive-TableCell-ParagraphTextOperationComplete`"
              >
                Готово:
                {{ item.userOperations.after?.createCount }} из
                {{ item.myQuantity }}
              </p>
            </td>
            <!-- Следующая операция -->

            <td
              class="center"
              :rowspan="getRowspan(item)"
              id="add-marks"
              data-testid="Executive-PlanTable-AddMark"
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
            :class="{ ava: emPosition.production_task_id === props.task.id }"
            data-testid="Executive-PlanTable-SubRow"
          >
            <td
              class="center"
              data-testid="Executive-PlanTable-SubRow-DateBuild"
            >
              {{ dateToFormat(emPosition.date_build) }}
            </td>
            <td
              class="center"
              data-testid="Executive-PlanTable-SubRow-ExecutionTime"
            >
              {{ emPosition.execution_time }}
            </td>
            <td
              class="center"
              data-testid="Executive-PlanTable-SubRow-Quantity"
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
      data-testid="Executive-ModalMark"
    />

    <ModalDetal
      :key="state.modalDetalKey"
      v-if="state.modalDetalKey"
      :id="state.entityId"
      :data-testid="`Executive-Modal-Detal${state.entityId}`"
    />

    <ModalCbed
      :key="state.modalCbedKey"
      v-if="state.modalCbedKey"
      :id="state.entityId"
      :data-testid="`Executive-Modal-Cbed${state.entityId}`"
    />

    <ModalProduct
      :key="state.modalProductKey"
      v-if="state.modalProductKey"
      :id="state.entityId"
      :data-testid="`Executive-Modal-Product${state.entityId}`"
    />
    <ModalOperationPathMetaloworking
      :metaloworking-id="state.metaloworkingId"
      v-if="state.keyMoOperationPathModal"
      :key="state.keyMoOperationPathModal"
      :data-testid="`Executive-Modal-OperationPathMetal${state.metaloworkingId}`"
    />

    <ModalOperationPath
      :open="Boolean(state.keyAssemblyOperationPathModal && state.assemblyId)"
      :assemble-id="state.assemblyId"
      :data-testid="`Executive-PrintControls-ModalOperationPath${state.assemblyId}`"
      @unmount-close="unmountOperationPath"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue';
import ModalMark from '@/components/Sclad/ModalMark';
import { uniqueId } from 'lodash';
import { StockOrderType } from '@sep-erp-server/zod-shared';
import random from 'lodash';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import AvaTable from '@/UI/AvaTable';
import {
  dateToFormat,
  ModelMarks,
  moreMinusNum,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';

interface IExecutiveProps {
  task;
  showUser: boolean;
}

const props = withDefaults(defineProps<IExecutiveProps>(), {});

const state = reactive({
  getPlanSelected: computed(() => props.task.workingPosition),
  description: '',
  markModalKey: null,
  selectOperation: null,
  selectProductionOperation: null,

  modalProductKey: null,
  modalCbedKey: null,
  modalDetalKey: null,

  entityId: null,

  metaloworkingId: null,
  keyMoOperationPathModal: null,
  assemblyId: null,
  keyAssemblyOperationPathModal: null
});

const unmountMarksCreate = (newMark: any): void => {
  if (!newMark || !state.selectProductionOperation) return;
  state.selectProductionOperation?.userOperations?.current?.marks.push(newMark);
};

const unmountOperationPath = () => {
  state.assemblyId = null;
  state.metaloworkingId = null;
  state.keyMoOperationPathModal = null;
  state.keyAssemblyOperationPathModal = null;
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
  return marks || [];
};

const calculateOperationStyle = (
  markCreated: number,
  actualCount: number
): string => {
  return markCreated >= actualCount
    ? 'success_operation'
    : markCreated === 0
      ? 'work_operation'
      : 'process_operation';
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

const openModal = (item: any): void => {
  if (item.product_id) {
    state.entityId = item.product_id;
    state.modalProductKey = random(1, 999);
  } else if (item.cbed_id) {
    state.entityId = item.cbed_id;
    state.modalCbedKey = random(1, 999);
  } else if (item.detal_id) {
    state.entityId = item.detal_id;
    state.modalDetalKey = random(1, 999);
  }
};

const showOperationLength = item =>
  item?.entity?.techProcesses?.operations?.length || 0;

const openOperationPath = (productionOperation: any) => {
  console.log('openOperationPath', openOperationPath, props.task);
  if (!productionOperation.entity?.techProcesses?.operations)
    return showMessage('', 'Нет Технологической операции!', 'w');

  if (props.task.working_type === StockOrderType.metall) {
    state.metaloworkingId = productionOperation.id;
    state.keyMoOperationPathModal = random(1, 999);
  }

  if (props.task.working_type === StockOrderType.ass) {
    state.assemblyId = productionOperation.id;
    state.keyAssemblyOperationPathModal = random(1, 999);
  }
};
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

.header-information {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.header-information textarea {
  width: 340px;
  height: 100px;
  margin-top: 40px;
}

:deep(.date-picker-yui-kit__header-btn) {
  height: 44px;
}

.ava {
  background: var(--orange10);
}

.operation-item > p:last-child {
  font-weight: bold;
  font-size: 12px;
  padding: 0px;
  margin: 0px;
}
</style>
