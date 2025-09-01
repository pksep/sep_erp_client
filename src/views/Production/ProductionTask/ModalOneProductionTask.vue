<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalOneProductionTask-LeftDestroyModal"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalOneProductionTask-RightDestroyModal"
    >
      <div
        :style="hiddens"
        data-testid="ModalOneProductionTask-Hiddens"
        id="tablebody"
      >
        <h3 data-testid="ModalOneProductionTask-Title">
          Производственное задание № {{ state.productionTask?.id }}
        </h3>

        <div v-if="state.productionTask">
          <div
            class="information__container"
            data-testid="ModalOneProductionTask-InformationBlock"
          >
            <InformationBlocks
              v-if="state.productionTask?.details_filters?.byOrder?.orderId"
              :shipment-ids="
                state.productionTask.details_filters.byOrder.orderId
              "
            />
            <div
              data-testid="ModalOneProductionTask-DataPicterContainer"
              class="calendar-container"
            >
              <label>Дата выполнения:</label>
              <YCalendar @change="changeDatePicter" :set-date="state.dueDate" />
            </div>
            <div data-testid="ModalOneProductionTask-Description-Container">
              <h3 data-testid="ModalOneProductionTask-Description-Header">
                Примечание
              </h3>
              <textarea
                maxlength="250"
                v-model="state.productionTask.description"
                data-testid="ModalOneProductionTask-Description-Textarea"
              ></textarea>
            </div>
          </div>

          <h3 data-testid="ModalOneProductionTask-SelectedPositionsTitle">
            Выбранные позиции
          </h3>
          <CommonTableOld
            ref="commonTableRef"
            v-if="state.productionTask.workingPosition.length"
            :items="state.productionTask.workingPosition"
            :key="state.productionTask.workingPosition.length"
            :type-working="state.productionTask.working_type"
            :change-priory-idx="true"
            :delite-position="true"
            @unmount-change-position="unmountChangePosition"
            data-testid="ModalOneProductionTask-CommonTable"
          />
        </div>
        <div v-if="state.productionTask" class="footer-content">
          <div>
            <p>Операции:</p>
            <TOperationList
              :operations="state.tOpeartionList"
              :production-type="state.productionTask.working_type"
              :select-production-task-id="state.productionTask.id"
              data-testid="ModalOneProductionTask-TOperationList"
            />
          </div>

          <div>
            <p>Сотрудники:</p>
            <TaskByUsersTable
              :production-task-id="state.productionTask.id"
              :user-positions="state.userPositions"
              data-testid="ModalOneProductionTask-TaskByUsersTable"
            />
          </div>
        </div>
        <div
          class="container__out-btn-control"
          data-testid="ModalOneProductionTask-ButtonControlContainer"
          id="btn-control"
        >
          <div
            class="btn-control out-btn-control wh_40p"
            data-testid="ModalOneProductionTask-ButtonControl"
          >
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="openProductionTaskModal"
              data-testid="ModalOneProductionTask-UpdateButton"
            >
              Добавить позиции
            </button>
            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="updateProductionTask"
              data-testid="ModalOneProductionTask-UpdateButton"
            >
              Обновить производственное задание
            </button>

            <button
              class="btn-status btn-black"
              style="height: 0px"
              @click="printPage"
              data-testid="ModalOneProductionTask-UpdateButton"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="ModalOneProductionTask-Loader" />
    <ModalPTSort
      v-if="!!state.productionTask"
      :open="state.modalPTSortOpen"
      :production-task-id="state.productionTask.id"
      :production-operation-type="state.productionTask.working_type"
      @unmount="unmountSelectPosition"
      @unmount-close="closeProductionTaskModal"
      @unmount-add-position="destroyModalF('unmount')"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /production-task Производственные задания
 * [DiscoveryConditions]:
 * Кликнуть на ячейку в таблице Детали по фильтрации
 */
import print from 'print-js';
import { showMessage } from '@/utils';
import { useUsersStore } from '@/stores/users';
import { useModal } from '@/extensions/use-modal';
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { useProductionTaskStore } from '@/stores/production-task';
import { IModalProductionTaskOneProps } from './interfaces/production-task';
import TOperationList from '@/views/Production/ProductionTask/TOpearationList.vue';
import TaskByUsersTable from '@/views/Production/ProductionTask/TaskByUsersTable.vue';
import CommonTableOld from '@/views/Production/ProductionTask/CreateProductionTask/CommonTableOld.vue';
import InformationBlocks from '@/views/Production/ProductionTask/CreateProductionTask/InformationBlocks.vue';
import ModalPTSort from '@/views/Production/ProductionTask/ModalPTSort.vue';

const productionTaskStore = useProductionTaskStore();
const usersStore = useUsersStore();

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalProductionTaskOneProps>(), {});
const state = reactive({
  loader: false,
  productionTask: null,
  tOpeartionList: [],
  userPositions: [],
  dueDate: null,
  getUsers: computed(() => {
    return usersStore.getUsers;
  }),
  modalPTSortOpen: false
});

const commonTableRef = ref(null);

const updateProductionTask = async () => {
  state.loader = true;

  const productionOperationPos = [];
  for (const productionOperation of state.productionTask.workingPosition) {
    const findPosition = state.productionTask.production_operation_pos.find(
      el => el.id === productionOperation.id
    );

    if (findPosition) {
      findPosition.idx = productionOperation.idx;
      findPosition.quantity =
        productionOperation.myQuantity || findPosition.quantity;

      productionOperationPos.push(findPosition);
    }
  }
  const result = await productionTaskStore.fetchUpdateProductionTask({
    production_operation_pos: productionOperationPos,
    productionTaskId: props.productionTaskId,
    dueDate: state.dueDate,
    description: state.productionTask.description
  });
  result
    ? showMessage('', 'Успешно обновлено', 's')
    : showMessage('', 'Произошла ошибка при обновлении', 'e');

  state.loader = false;
};

const unmountChangePosition = ({ items: deliteItems }) => {
  state.productionTask.workingPosition =
    state.productionTask.workingPosition.filter(
      item => !deliteItems.find(delItem => delItem.id === item.id)
    );
};

const printPage = async () => {
  const tableElement = commonTableRef.value?.$refs?.rootElement;

  const originalHeight = tableElement.style.height;
  if (tableElement) {
    tableElement.style.maxHeight = 'none';
  }

  await nextTick();

  print({
    printable: 'tablebody',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Производственнная задание: ' + state.productionTask?.id,
    ignoreElements: ['checbox_th', 'btn-control'],
    font_size: '10pt',
    maxWidth: '10%'
  } as any);

  setTimeout(() => {
    if (tableElement) {
      tableElement.style.maxHeight = originalHeight || '700px';
    }
  }, 2000);
};

const changeDatePicter = (date: Date): void => {
  state.dueDate = date;
};

const openProductionTaskModal = () => {
  state.modalPTSortOpen = true;
};

const closeProductionTaskModal = () => {
  state.modalPTSortOpen = false;
};

const unmountSelectPosition = async () => {
  await fetchData();
};

const fetchData = async () => {
  state.loader = true;

  state.productionTask = await productionTaskStore.fetchProductionTaskById(
    props.productionTaskId
  );

  if (!state.productionTask) destroyModalF();

  state.dueDate = state.productionTask.due_data;

  await usersStore.getAllUsers({ light: true, checkedCache: false });

  state.tOpeartionList = await productionTaskStore.fetchTOpeartionList({
    productionTaskIds: state.productionTask.id,
    productionOperationType: state.productionTask.working_type
  });

  for (const productionOperation of state.productionTask
    .production_operation_pos) {
    const { operationPositions } = productionOperation;
    const unicalsUsers = new Set();

    operationPositions.forEach(operation =>
      operation.employeePositions.forEach(userPosition =>
        unicalsUsers.add(userPosition.userId)
      )
    );

    for (const userId of Array.from(unicalsUsers)) {
      const findUser = state.userPositions.find(el => userId === el.id);

      if (!findUser) {
        const userFullInformation = state.getUsers.find(el => el.id === userId);
        if (userFullInformation) {
          state.userPositions.push({
            positionLength: 1,
            ...userFullInformation
          });
        }
      } else findUser.positionLength++;
    }
  }

  state.loader = false;
};

onMounted(async () => {
  fetchData();
});
</script>

<style scoped>
.footer-content {
  display: flex;
  justify-content: space-between;
  align-content: center;
  margin-top: 50px;
}

.footer-content > div:last-child {
  margin-left: 10px;
}

.footer-content > div {
  flex: 1;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 90%;
}
.left-block-modal {
  width: 10%;
  animation: width-right 1s 1 ease;
}
.information__container {
  display: flex;
  justify-content: space-between;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 90%;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 10%;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 90%;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 10%;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
