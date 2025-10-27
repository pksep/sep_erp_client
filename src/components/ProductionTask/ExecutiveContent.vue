<template>
  <div class="executive-content">
    <YTable class="executive-table">
      <template #colspan>
        <col style="width: 50px" />
        <col style="width: 38px" />
        <col style="width: 96px" />
        <col style="width: 110px" />
        <col style="width: 150px" />
        <col style="width: 80px" />
        <col style="width: 60px" />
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
          <YTableTh class="executive-table__th" rowspan="2">№ ПЗ</YTableTh>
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
            >Время изг. дефицитных Д и СБ</YTableTh
          >
          <YTableTh class="executive-table__th p-5" rowspan="2"
            >Начало работ</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Расчётное <br />
            время выполнения ч/мин</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Кол-во заказанное по ПЗ</YTableTh
          >
          <YTableTh class="executive-table__th" rowspan="2"
            >Осталось сделать</YTableTh
          >
          <YTableTh class="executive-table__th p-5" rowspan="2"
            >Время <br />
            на изготовление ч/мин</YTableTh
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
          <YTableTh class="executive-table__th" style="padding-inline: 40px"
            >Время ч/мин</YTableTh
          >
          <YTableTh class="executive-table__th">Кол-во, собрано</YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <Draggable
          :list="state.positions"
          group="positions"
          tag="tbody"
          handle=".drag-handle"
          class="table-yui-kit__body"
          style="display: contents"
          item-key="idxByCurrentUser"
          @change="handleChangeOrder"
        >
          <template #item="{ element: position, index: pIdx }">
            <YTableRow class="executive-table__row" v-if="position.task">
              <YTableTd
                class="executive-table__td drag-handle"
                data-testid="CommonTable-Row-Select"
              >
                <div class="center_block" style="height: 100%">
                  <YIcon name="move" color="var(--grey4)" />
                </div>
              </YTableTd>
              <YTableTd class="executive-table__td center">
                {{ pIdx + 1 }}
              </YTableTd>
              <YTableTd class="executive-table__td center">
                {{ position.numberTask }}
              </YTableTd>
              <YTableTd class="executive-table__td center">
                {{ dateToFormat(position.dateExecution) }}
              </YTableTd>
              <YTableTd class="executive-table__td">
                {{ position.descripiton }}
              </YTableTd>
              <!-- Создать отметку -->
              <YTableTd
                class="executive-table__td"
                id="executive-table__td_mark"
              >
                <div class="center_block">
                  <YButton
                    class="executive-table__button"
                    type="ghost"
                    @click="handleClickCreateMark(position.task)"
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
              <YTableTd class="executive-table__td">
                <div class="center_block">
                  <YBadges
                    class="executive-table__badges"
                    type="contrast-blue"
                    disabled
                    :text="position.task.typeLabel"
                  />
                </div>
              </YTableTd>

              <!-- Изображение -->
              <YTableTd class="executive-table__td">
                <TableImage
                  :ava-path="position.task.image"
                  :ava-alt="position.task.name"
                  class="executive-table__table-image"
                />
              </YTableTd>

              <!-- Обозначение -->
              <YTableTd class="executive-table__td">
                {{ position.task.designation }}
              </YTableTd>

              <!-- Наименование -->
              <YTableTd
                class="executive-table__td link"
                @click.stop="handleClickName(position.task)"
              >
                <div class="executive-table__name-wrapper">
                  <div class="executive-table__name">
                    {{ position.task.name }}
                  </div>
                  <div class="executive-table__icons">
                    <AlertTriangle
                      v-if="position.task?.attention"
                      :text="position.task?.description"
                      @click.stop
                    />
                    <DiscontinuedIcon
                      v-if="position.task.discontinued"
                      @click.stop
                    />
                  </div>
                </div>
              </YTableTd>

              <YTableTd class="executive-table__td center">{{
                getTimeFromMinute(position.fabricationTime)
              }}</YTableTd>
              <YTableTd class="executive-table__td center">{{
                getLocalDate(position.timeForStart, true)
              }}</YTableTd>
              <YTableTd class="executive-table__td center">{{
                getTimeFromMinute(position.relativeTime)
              }}</YTableTd>

              <YTableTd class="executive-table__td center">
                {{ position.task.countByProductionTask }}
              </YTableTd>
              <YTableTd class="executive-table__td center">
                {{ position.task.remaining }}
              </YTableTd>
              <YTableTd class="executive-table__td center">
                {{ position.task.timeToPrepare }}
              </YTableTd>

              <YTableTd
                class="executive-table__td center link"
                @click="handleClickOperation(position.task)"
              >
                {{ position.task.operation }}
              </YTableTd>

              <YTableTd
                v-if="position.task?.prevOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(position.task.prevOperation)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ position.task.prevOperation.name }}
                  </div>
                  <div class="executive-table__operation-count">
                    ({{ position.task.prevOperation.complited }}/{{
                      position.task.prevOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                >-</YTableTd
              >

              <YTableTd
                v-if="position.task?.currentOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(position.task.currentOperation)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ position.task.currentOperation.name }}
                  </div>
                  <div
                    v-if="position.task.prevOperation"
                    class="executive-table__operation-count"
                  >
                    ({{ position.task.currentOperation.complited }}/{{
                      position.task.currentOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                >-</YTableTd
              >

              <YTableTd
                v-if="position.task?.nextOperation"
                class="executive-table__td executive-table__td-operation"
                :class="getOperationClass(position.task.nextOperation)"
              >
                <div class="executive-table__operation">
                  <div class="executive-table__operation-name">
                    {{ position.task.nextOperation.name }}
                  </div>
                  <div class="executive-table__operation-count">
                    ({{ position.task.nextOperation.complited }}/{{
                      position.task.nextOperation.total
                    }})
                  </div>
                </div>
              </YTableTd>
              <YTableTd
                v-else
                class="executive-table__td executive-table__td-operation center"
                >-</YTableTd
              >

              <!-- Исполнитель -->
              <YTableTd class="executive-table__td">
                <div class="center_block">
                  <span
                    class="link left"
                    v-if="!!position.task.responsibleUser?.login"
                    @click="
                      handleOpenProfile(position.task.responsibleUser?.id)
                    "
                  >
                    {{ position.task.responsibleUser?.login }}
                  </span>

                  <YButton
                    v-else
                    type="secondary"
                    size="small"
                    class="select-button no-print"
                    @click.stop="selectUser(position)"
                  >
                    Выбрать
                  </YButton>

                  <YButton
                    size="small"
                    class="reset-button no-print"
                    type="secondary"
                    v-if="!!position.task.responsibleUser?.login"
                    @click.stop="selectUser(position)"
                  >
                    <YIcon name="reset" width="18" height="18" />
                  </YButton>
                </div>
              </YTableTd>
              <!-- marks -->
              <YTableTd class="executive-table__td center p-0" colspan="3">
                <div class="marks" v-if="position.task.marks.length">
                  <div
                    v-for="(mark, idx) in position.task.marks"
                    :key="idx"
                    @click="handleClickMark(position.task, mark)"
                  >
                    <div class="center_block">{{ mark.dateExecution }}</div>
                    <div class="center_block">{{ mark.timeExecution }}</div>
                    <div class="center_block">{{ mark.countComplited }}</div>
                  </div>
                </div>
                <div class="marks" v-else>
                  <div>
                    <div class="center_block">-</div>
                    <div class="center_block">-</div>
                    <div class="center_block">-</div>
                  </div>
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </Draggable>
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
  IExecutiveContentEmit,
  IExecutiveContentProps,
  IExecutiveMark,
  IExecutiveTableItem
} from '@/components/ProductionTask/interface';
import { reactive, watchEffect } from 'vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import TableImage from '@/UI/TableImage.vue';
import {
  dateToFormat,
  IzdType,
  ModelUser,
  openInNewTab,
  ProductionOperationType
} from '@sep-erp-server/zod-shared';
import printJS from 'print-js';
import ModalListUser from '@/components/Users/ModalListUser.vue';
import Draggable from 'vuedraggable';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import { useProductionTaskStore } from '@/stores/production-task';
import { useRoute, useRouter } from 'vue-router';

defineOptions({ name: 'ExecutiveContent' });
const emit = defineEmits<IExecutiveContentEmit>();

const route = useRoute();
const router = useRouter();
const productionTaskStore = useProductionTaskStore();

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
  selectedPosition: null
});

const handleChangeOrder = async val => {
  const newIdx =
    val.moved.oldIndex < val.moved.newIndex
      ? props.positions[val.moved.newIndex - 1].idxByCurrentUser
      : props.positions[val.moved.newIndex + 1].idxByCurrentUser;

  await productionTaskStore.setOrder({
    userId: +route.params.userId,
    operationId: val.moved.element.task.currentOperation.id,
    productionItemId: val.moved.element.task.id,
    productionTaskId: val.moved.element.id,
    newIdx
  });

  emit('unmount-handle-change-idx');
};

const selectUser = (position: IExecutiveBodyProps) => {
  state.selectedPosition = position;
  state.showModalUser = true;
};

const unmountUserModal = async (user: ModelUser) => {
  if (!user) return;

  await productionTaskStore.setResponsible({
    userId: user.id,
    productionItemId: state.selectedPosition.task.id,
    productionTaskId: state.selectedPosition.id
  });

  state.selectedPosition.task.responsibleUser = user;

  state.selectedPosition = null;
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

watchEffect(() => (state.positions = props.positions), {});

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

const getOperationClass = (op: any) => ({
  success_operation: op.total === op.complited,
  work_operation: op.complited > 0 && op.complited < op.total,
  process_operation: op.complited === 0,
  operation: true
});

const handlePrint = (): void => {
  const style = document.createElement('style');
  style.textContent = `
    .executive-content * { color: black !important; }
    .no-print { display: none !important; }
  `;
  document.head.appendChild(style);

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
          text-decoration:none !important;
        }
      }
    `
  });
  style.remove();
};

const handleOpenProfile = (id: number): void => {
  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};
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
  height: calc(100vh - 340px);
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
  padding: 0;
}
.select-button,
.reset-button {
  display: inline-flex;
  align-items: center;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  padding: 7px 8px !important;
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

.executive-table__td .marks {
  display: grid;
  min-height: 126px;

  & > div {
    display: flex;
    height: 100%;
    &:last-child {
      & > div {
        border-bottom: none;
      }
    }

    & > div {
      border-right: 0.5px solid var(--border-grey);
      border-bottom: 0.5px solid var(--border-grey);
      &:nth-child(1) {
        width: 110px;
      }
      &:nth-child(2) {
        width: 130px;
      }
      &:nth-child(3) {
        width: 100px;
        border-right: none;
      }
    }
  }
}

.executive-table__head-row-1 {
  height: 30px;
}

.executive-table__head-row-2 {
  height: 50px;
}

.operation {
  padding: 17px 8px;
  text-align: center;

  & .executive-table__operation-count {
    font-weight: 700;
  }
}

.executive-table__td-operation.center {
  background-color: var(--grey1);
}

.executive-table__table-image {
  --width: 85px;
  --height: 76px;
}
</style>
