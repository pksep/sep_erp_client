<template>
  <div class="executive-content">
    <YTable class="executive-table">
      <template #colspan>
        <col style="width: 50px" />
        <col style="width: 68px" />
        <col style="width: 90px" />
        <col style="width: 110px" />
        <col style="width: 150px" />
        <col style="width: 80px" />
        <col style="width: 50px" />
        <col style="width: 140px" />
        <col style="width: 140px" />
        <col style="width: 200px" />
        <col style="width: 150px" />
        <col style="width: 100px" />
        <col style="width: 150px" />
        <col style="width: 120px" />
        <col style="width: 100px" />
        <col style="width: 140px" />
        <col style="width: 100px" />
        <col style="width: 150px" />
        <col style="width: 130px" />
        <col style="width: 130px" />
        <col style="width: 140px" />
        <col style="width: 110px" />
        <col style="width: 130px" />
        <col style="width: 100px" />
      </template>

      <template #head>
        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-1"
        >
          <YTableTh class="executive-table__th" rowspan="2" />
          <YTableTh class="executive-table__th" rowspan="2">№</YTableTh>
          <YTableTh class="executive-table__th" rowspan="2">Номер ПЗ</YTableTh>
          <YTableTh class="executive-table__th" rowspan="2"
            >Дата выполнения</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2">Описание</YTableTh>
          <YTableTh class="executive-table__th" rowspan="2"
            >Создать отметку</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2">Тип</YTableTh>
          <YTableTh class="executive-table__th" rowspan="2"
            >Изображение</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Обозначение</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Наименование</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Время изг. дефицитных Д/СБ</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Начало работ</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Расчётное время выполнения ч/мин</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Кол-во заказанное по ПЗ</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Осталось сделать</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Время на изготовление ч/мин</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2">Операции</YTableTh>
          <YTableTh class="executive-table__th" rowspan="2"
            >Предыдущая операция</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Текущая операция</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Следующая операция</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Исполнитель</YTableTh
          >
          <YTableTh class="executive-table__th" colspan="3"
            >Отметки о выполнении</YTableTh
          >
        </YHeadTableRow>

        <YHeadTableRow
          class="executive-table__head-row executive-table__head-row-2"
        >
          <YTableTh class="executive-table__th">Дата исполнения</YTableTh>
          <YTableTh class="executive-table__th">Время ч/мин</YTableTh>
          <YTableTh class="executive-table__th">Кол-во, собрано</YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <template v-for="(position, pIdx) in state.positions" :key="pIdx">
          <YTableRow class="executive-table__row">
            <YTableTd
              class="executive-table__td center"
              :rowspan="getAllMarksCount(position)"
            />
            <YTableTd
              class="executive-table__td center"
              :rowspan="getAllMarksCount(position)"
            >
              {{ pIdx + 1 }}
            </YTableTd>
            <YTableTd
              class="executive-table__td center"
              :rowspan="getAllMarksCount(position)"
            >
              {{ position.numberTask }}
            </YTableTd>
            <YTableTd
              class="executive-table__td center"
              :rowspan="getAllMarksCount(position)"
            >
              {{ position.dateExecution }}
            </YTableTd>
            <YTableTd
              class="executive-table__td center"
              :rowspan="getAllMarksCount(position)"
            >
              {{ position.descripiton }}
            </YTableTd>
          </YTableRow>

          <template v-for="task in position.tasks" :key="task.id">
            <YTableRow class="executive-table__row">
              <!-- Создать отметку -->
              <YTableTd
                class="executive-table__td"
                id="executive-table__td_mark"
                :rowspan="getTaskRowspan(task)"
              >
                <div class="center_block">
                  <YButton
                    class="executive-table__button"
                    type="ghost"
                    @click="handleClickCreateMark(task)"
                  >
                    <YIcon
                      class="executive-table__icon"
                      name="open-document"
                      width="16"
                      height="16"
                    />
                  </YButton>
                </div>
              </YTableTd>

              <!-- Тип -->
              <YTableTd
                class="executive-table__td"
                :rowspan="getTaskRowspan(task)"
              >
                <YBadges
                  class="executive-table__badges"
                  type="contrast-blue"
                  disabled
                  :text="task.typeLabel"
                />
              </YTableTd>

              <!-- Изображение -->
              <YTableTd
                class="executive-table__td"
                :rowspan="getTaskRowspan(task)"
              >
                <TableImage
                  :ava-path="task.image"
                  :ava-alt="task.name"
                  class="executive-table__table-image"
                />
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd
                class="executive-table__td"
                :rowspan="getTaskRowspan(task)"
              >
                {{ task.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="executive-table__td link"
                :rowspan="getTaskRowspan(task)"
                @click.stop="handleClickName(task)"
              >
                <div class="executive-table__name-wrapper">
                  <div class="executive-table__name">{{ task.name }}</div>
                  <div class="executive-table__icons">
                    <AlertTriangle
                      v-if="task?.attention"
                      :text="task?.description"
                      @click.stop
                    />
                    <DiscontinuedIcon v-if="task.discontinued" @click.stop />
                  </div>
                </div>
              </YTableTd>

              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
                >0</YTableTd
              >
              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
                >0</YTableTd
              >
              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
                >0/0</YTableTd
              >

              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
              >
                {{ task.countByProductionTask }}
              </YTableTd>
              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
              >
                {{ task.remaining }}
              </YTableTd>
              <YTableTd
                class="executive-table__td center"
                :rowspan="getTaskRowspan(task)"
              >
                {{ task.timeToPrepare }}
              </YTableTd>

              <YTableTd
                class="executive-table__td center link"
                :rowspan="getTaskRowspan(task)"
                @click="handleClickOperation(task)"
              >
                {{ task.operation }}
              </YTableTd>

              <YTableTd
                v-if="task.prevOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(task.prevOperation)"
                :rowspan="getTaskRowspan(task)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ task.prevOperation.name }}
                  </div>
                  <div class="executive-table__operation-count">
                    ({{ task.prevOperation.complited }}/{{
                      task.prevOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                :rowspan="getTaskRowspan(task)"
                >-</YTableTd
              >

              <YTableTd
                v-if="task.currentOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(task.currentOperation)"
                :rowspan="getTaskRowspan(task)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ task.currentOperation.name }}
                  </div>
                  <div
                    v-if="task.prevOperation"
                    class="executive-table__operation-count"
                  >
                    ({{ task.currentOperation.complited }}/{{
                      task.currentOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                :rowspan="getTaskRowspan(task)"
                >-</YTableTd
              >

              <YTableTd
                v-if="task.nextOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(task.nextOperation)"
                :rowspan="getTaskRowspan(task)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ task.nextOperation.name }}
                  </div>
                  <div class="executive-table__operation-count">
                    ({{ task.nextOperation.complited }}/{{
                      task.nextOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                :rowspan="getTaskRowspan(task)"
                >-</YTableTd
              >

              <!-- Исполнитель -->
              <YTableTd
                :rowspan="getTaskRowspan(task)"
                class="executive-table__td"
              >
                <div class="center_block">
                  <span
                    class="link left"
                    v-if="!!task.controller?.login"
                    @click="handleOpenProfile(task.controller?.id)"
                  >
                    {{ task.controller?.login }}
                  </span>

                  <YButton
                    v-else
                    type="secondary"
                    size="small"
                    class="select-button"
                    @click.stop="selectUser(task.id)"
                  >
                    Выбрать
                  </YButton>

                  <YButton
                    size="small"
                    class="reset-button"
                    type="secondary"
                    v-if="!!task.controller?.login"
                    @click.stop="task.controller = null"
                  >
                    <YIcon name="reset" width="18" height="18" />
                  </YButton>
                </div>
              </YTableTd>
            </YTableRow>

            <!-- marks -->
            <template v-if="task.marks?.length">
              <YTableRow
                v-for="(mark, idx) in task.marks"
                :key="idx"
                class="executive-table__row executive-table__row_mark"
                @click="handleClickMark(task, mark)"
              >
                <YTableTd class="executive-table__td center">{{
                  mark.dateExecution
                }}</YTableTd>
                <YTableTd class="executive-table__td center">{{
                  mark.timeExecution
                }}</YTableTd>
                <YTableTd class="executive-table__td center">{{
                  mark.countComplited
                }}</YTableTd>
              </YTableRow>
            </template>
            <YTableRow
              v-else
              class="executive-table__row executive-table__row_mark"
            >
              <YTableTd class="executive-table__td center" />
              <YTableTd class="executive-table__td center" />
              <YTableTd class="executive-table__td center" />
            </YTableRow>
          </template>
        </template>
      </template>
    </YTable>
  </div>
  <YButton
    class="task-by-user__button"
    id="task-by-user-print"
    size="small"
    @click="handlePrint"
  >
    <template #left-icon>
      <YIcon class="task-by-user__icon" name="printer" width="16" height="16" />
    </template>

    <template #default> Печать </template>
  </YButton>

  <!-- Modals -->
  <Teleport to="body">
    <ModalCbed
      :open="state.isShowCbedModal"
      :id="state.selectedId"
      @unmount="unmountCloseModal"
    />
    <ModalProduct
      :open="state.isShowProductModal"
      :id="state.selectedId"
      @unmount="unmountCloseModal"
    />
    <ModalDetal
      v-if="state.isShowDetalModal"
      :key="state.keyModal"
      :id="state.selectedId"
      @unmount="unmountCloseModal"
    />
    <ModalOperationPathMetaloworking
      :open="state.isShowMetalloworkingOperationModal"
      :metaloworking-id="state.selectedId"
      @unmount-close="unmountCloseModal"
    />
    <ModalOperationPath
      :open="state.isShowAssembleOperationModal"
      :assemble-id="state.selectedId"
      @unmount-close="unmountCloseModal"
    />
    <ModalMark
      v-if="state.isShowMarkModal && state.selectedMarkItem"
      :type-izd="state.selectedMarkItem.productionOperationType"
      :id="state.selectedMarkItem.id"
      :operation-id="state.selectedMarkItem.currentOperation.id"
      :t-operation-id="state.selectedMarkItem.currentOperation.typeOperationId"
      :update="!!state.selectedMarkId"
      :mark-id="state.selectedMarkId"
      :production-taks-id="state.selectedMarkItem.productionTaskId"
      @close="unmountCloseModal"
    />

    <ModalListUser
      :open-modal="state.showModalUser"
      :get-one="true"
      @close="state.showModalUser = false"
      @unmount="unmountUserModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import {
  IExecutiveBodyProps,
  IExecutiveContentProps,
  IExecutiveMark,
  IExecutiveTableItem
} from '@/components/ProductionTask/interface';
import { onMounted, reactive } from 'vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import TableImage from '@/UI/TableImage.vue';
import { IzdType, ProductionOperationType } from '@sep-erp-server/zod-shared';
import printJS from 'print-js';
import ModalListUser from '@/components/Users/ModalListUser.vue';

defineOptions({ name: 'ExecutiveContent' });

const props = defineProps<IExecutiveContentProps>();

const state = reactive({
  positions: props.positions,
  selectedId: null,
  selectedType: null,
  selectedMarkItem: null,
  selectedMarkId: null,
  isShowCbedModal: false,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowMetalloworkingOperationModal: false,
  isShowAssembleOperationModal: false,
  isShowMarkModal: false,
  keyModal: 0,

  showModalUser: false,
  selectedTaskId: null
});

const selectUser = (taskId: number) => {
  state.selectedTaskId = taskId;
  state.showModalUser = true;
};

const unmountUserModal = (user: any) => {
  if (!user) return;

  for (const position of state.positions) {
    const task = position.tasks.find(t => t.id === state.selectedTaskId);
    if (task) {
      task.controller = user;
      break;
    }
  }

  state.selectedTaskId = null;
  state.showModalUser = false;
};

const unmountCloseModal = () => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.isShowDetalModal = false;
  state.isShowMetalloworkingOperationModal = false;
  state.isShowAssembleOperationModal = false;
  state.isShowMarkModal = false;
  state.selectedMarkItem = null;
  state.selectedMarkId = null;
  state.selectedId = null;
  state.selectedType = null;
};

const handleClickName = (item: IExecutiveTableItem) => {
  state.selectedId = item.entityId;
  state.selectedType = item.type;
  switch (item.type) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;
    case IzdType.product:
      state.isShowProductModal = true;
      break;
    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
  }
  state.keyModal++;
};

const handleClickOperation = (item: IExecutiveTableItem) => {
  state.selectedId = item.id;
  if (item.productionOperationType === ProductionOperationType.metalworking) {
    state.isShowMetalloworkingOperationModal = true;
    state.keyModal++;
  }
  if (item.productionOperationType === ProductionOperationType.assembly) {
    state.isShowAssembleOperationModal = true;
  }
};

const handleClickCreateMark = (item: IExecutiveTableItem) => {
  state.selectedMarkItem = item;
  state.isShowMarkModal = true;
  state.keyModal++;
};

const handleClickMark = (item: IExecutiveTableItem, mark: IExecutiveMark) => {
  state.selectedMarkId = mark.id;
  handleClickCreateMark(item);
};

const getTaskRowspan = (task: IExecutiveTableItem) =>
  task.marks?.length ? task.marks.length + 1 : 2;

const getAllMarksCount = (position: IExecutiveBodyProps) => {
  return position.tasks.reduce((sum, task) => sum + getTaskRowspan(task), 1);
};

const getOperationClass = (op: any) => ({
  'executive-table__td-operation_complited': op.total === op.complited,
  'executive-table__td-operation_in-work':
    op.complited > 0 && op.complited < op.total
});

const handlePrint = (): void => {
  printJS({
    printable: 'task-by-user-content',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственная задание',
    ignoreElements: [
      'task-by-user-print',
      'executive-table__th_mark',
      'executive-table__td_mark'
    ],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.5;
        }

        .link {
          color: black !important;
          text-decoration:none !important;
        }
      }
    `
  });
};

onMounted(() => {
  console.log(state.positions);
});
</script>

<style scoped>
.executive-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  background-color: var(--white);
  border-radius: 10px;
}

.executive-table {
  height: calc(100vh - 280px);
}

.task-by-user__button {
  align-self: flex-end;
}

.executive-table__td-operation_complited {
  background-color: #e5ffe5;
}
.executive-table__td-operation_in-work {
  background-color: #fffbe6;
}
.center_block {
  gap: 6px;
}
.select-button,
.reset-button {
  display: inline-flex;
  align-items: center;
}

.executive-table__head-row:nth-child(2) .executive-table__th:first-child {
  border-left: 0.5px solid var(--border-grey);
}

th.executive-table__th {
  line-height: 18px;
}

.executive-table .executive-table__head-row:nth-child(2) .executive-table__th {
  height: 50px;
  color: var(--blue1);
}

.executive-table__head-row:first-child .executive-table__th {
  border-bottom: 0.5px solid var(--border-grey);
}

.executive-table__head-row:first-child .executive-table__th:last-child {
  border-bottom: 0.5px solid transparent;
}

button.executive-table__button {
  min-height: auto;
  display: flex;
  padding: 7px 8px;

  background-color: var(--blue15);
  color: var(--blue1);
}

.executive-table__row .executive-table__td:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__row_mark .executive-table__td:first-child {
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__row_mark:nth-child(2) .executive-table__td {
  border-top: 0.5px solid transparent;
  border-left: 0.5px solid var(--border-grey);
}

.executive-table__head-row-1 {
  height: 30px;
}

.executive-table__head-row-2 {
  height: 50px;
}
</style>
