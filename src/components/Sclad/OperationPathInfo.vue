<template>
  <div v-if="state.operation_list.length" :data-testid="props.dataTestid">
    <MiniLoader
      v-if="state.loader"
      data-testid="OperationPathInfo-MiniLoader"
    />
    <YTable style="width: auto" v-else data-testid="OperationPathInfo-Table">
      <template #colspan>
        <col style="width: 66px" />
        <col style="width: 415px" />
        <col style="width: 95px" />
        <col style="width: 95px" />
        <col style="width: 100px" />
        <col style="width: 105px" />
        <col style="width: 95px" />
        <col style="width: 95px" />
        <col style="width: 28px" />
        <col style="width: 100px" />
        <col style="width: 100px" />
        <col />
      </template>
      <template #head>
        <YHeadTableRow
          style="height: 50px"
          data-testid="OperationPathInfo-TableRow"
        >
          <YTableTh
            colspan="8"
            data-testid="OperationPathInfo-TableHead-Operations"
            >Операции</YTableTh
          >
          <YTableTh colspan="4" data-testid="OperationPathInfo-TableHead-Marks"
            >Отметки</YTableTh
          >
        </YHeadTableRow>
        <YHeadTableRow
          style="height: 56px; color: var(--blue1)"
          data-testid="OperationPathInfo-TheadTableRow"
        >
          <YTableTh data-testid="OperationPathInfo-TheadTableRow-Number"
            >№</YTableTh
          >
          <YTableTh data-testid="OperationPathInfo-Thead-Operation"
            >Операции</YTableTh
          >
          <YTableTh data-testid="OperationPathInfo-Thead-TimeForm1">
            Норма вр., на 1 шт, ч/мин
          </YTableTh>
          <YTableTh data-testid="OperationPathInfo-Thead-TimeNorm">
            Норма вр., Итого ч/мин
          </YTableTh>
          <YTableTh
            style="padding-inline: 10px"
            data-testid="OperationPathInfo-Thead-Complete"
          >
            Выполнено в нормо ч/мин
          </YTableTh>
          <YTableTh
            style="padding-inline: 10px"
            data-testid="OperationPathInfo-Thead-Status"
            >Готовность в %</YTableTh
          >
          <YTableTh
            style="padding-inline: 10px"
            data-testid="OperationPathInfo-Thead-Maked"
            >Сделано, шт</YTableTh
          >
          <YTableTh data-testid="OperationPathInfo-Thead-RemainsToDo">
            Осталось сделать, шт.
          </YTableTh>
          <YTableTh />
          <YTableTh data-testid="OperationPathInfo-Thead-DateExucator">
            Дата исполнения
          </YTableTh>
          <YTableTh data-testid="OperationPathInfo-Thead-Make">
            Кол-во сделано, шт.
          </YTableTh>
          <YTableTh data-testid="OperationPathInfo-Thead-Exucator"
            >Исполнитель</YTableTh
          >
        </YHeadTableRow>
      </template>

      <template #body>
        <!--        if have rowSpan its operation, else its mark-->
        <YTableRow
          v-for="obj of state.tableData"
          :key="obj.id"
          @click="
            e => {
              if (obj.rowSpan) {
                setOperation(obj, (e.target as HTMLElement).parentElement);
              } else {
                if (!props.isAssembly || obj?.idx !== 1)
                  setMark(obj, (e.target as HTMLElement).parentElement);
              }
            }
          "
          :class="{
            delete_operation: obj.brak,
            'selected-tr':
              (obj.rowSpan
                ? state.selectedOperationId
                : state.selectedMarkId) === obj.id
          }"
          @dblclick="
            !obj.rowSpan &&
              (!props.isAssembly || obj?.idx !== 1) &&
              openMark(obj.id)
          "
          :data-testid="`OperationPathInfo-Tbody-Operation${obj.id}`"
        >
          <template v-if="obj.rowSpan">
            <YTableTd
              class="center"
              :rowspan="obj.rowSpan"
              data-testid="OperationPathInfo-Tbody-Number"
            >
              {{ obj.number }}
            </YTableTd>
            <!-- № -->
            <YTableTd
              :rowspan="obj.rowSpan"
              data-testid="OperationPathInfo-Tbody-FullName"
            >
              {{ obj.full_name }}
            </YTableTd>
            <!-- Операции -->
            <YTableTd
              :rowspan="obj.rowSpan"
              class="center"
              data-testid="OperationPathInfo-Tbody-worksHorsHandle"
            >
              {{ Number((worksHorsHandle(obj) / 60).toFixed(2)) }} /
              {{ worksHorsHandle(obj) }}
            </YTableTd>
            <!-- Норма времени на 1 шт.,час -->
            <YTableTd
              :rowspan="obj.rowSpan"
              class="center"
              data-testid="OperationPathInfo-Tbody-Izdeles"
            >
              {{
                Number(
                  (
                    (worksHorsHandle(obj, props.izdeles.shipments_kolvo) *
                      (returnKolvoCreateMark(obj, false) +
                        leftToDoByMarks(obj, props.izdeles))) /
                    60
                  ).toFixed(2)
                )
              }}
              /
              {{
                worksHorsHandle(obj, props.izdeles.shipments_kolvo) *
                (returnKolvoCreateMark(obj, false) +
                  leftToDoByMarks(obj, props.izdeles))
              }}
            </YTableTd>
            <!-- Норма времени, итого -->
            <YTableTd
              :rowspan="obj.rowSpan"
              class="center"
              data-testid="OperationPathInfo-Tbody-Marks"
            >
              {{
                Number(
                  (
                    returnKolvoCreateMark(obj, false) *
                    (worksHorsHandle(obj) / 60)
                  ).toFixed(2)
                )
              }}
              /
              {{
                Number(
                  (
                    returnKolvoCreateMark(obj, false) * worksHorsHandle(obj)
                  ).toFixed(2)
                )
              }}
            </YTableTd>
            <!-- Статус -->
            <YTableTd
              :rowspan="obj.rowSpan"
              data-testid="OperationPathInfo-Tbody-Status"
            >
              <div
                class="td-flex"
                :data-testid="`${props.dataTestid}-CircleProgress-Wrapper`"
              >
                <YCircularProgress
                  :percent="returnStatus(obj)"
                  :data-testid="`${props.dataTestid}-CircleProgress`"
                />
                {{ returnStatus(obj) + '%' }}
              </div>
            </YTableTd>
            <!-- Статус -->
            <YTableTd
              :rowspan="obj.rowSpan"
              class="center"
              data-testid="OperationPathInfo-tbodysdelano-sh"
            >
              {{ returnKolvoCreateMark(obj, false) }}
            </YTableTd>
            <!-- Сделано, шт. -->
            <YTableTd
              :rowspan="obj.rowSpan"
              class="center"
              data-testid="OperationPathInfo-Tbody-MakeSh"
            >
              {{ returnLeftToDoByMarks(obj, props.izdeles) }}
            </YTableTd>
          </template>
          <template v-else>
            <YTableTd @click.stop="openPopover(obj.id)">
              <div class="center_block">
                <YPopover
                  tooltip="Примечание и др."
                  :is-show="state.openPopover[obj.id]"
                  @close="() => (state.openPopover[obj.id] = false)"
                  :options="[
                    {
                      value: 'Примечание',
                      function: () => openDescription(obj.description)
                    },
                    ...(obj.idx !== 1 || !props.isAssembly
                      ? [
                          {
                            value: 'Перенести в архив',
                            function: () => (state.confirmBunId = obj.id),
                            style: 'color: var(--red6)'
                          }
                        ]
                      : [])
                  ]"
                />
              </div>
            </YTableTd>
            <YTableTd data-testid="OperationPathInfo-TbodyData-Build">
              {{ dateToFormat(obj.date_build) }}
            </YTableTd>
            <!-- Дата исполнения -->
            <YTableTd
              class="center"
              data-testid="OperationPathInfo-TbodyKol-MakeShipped"
            >
              {{ moreMinusNum(obj.kol - obj.quantity_shipped) }}
            </YTableTd>
            <!-- Кол-во сделано, шт. -->
            <YTableTd
              class="border-right-none"
              data-testid="OperationPathInfo-Tbody-TheNumberOfMade"
            >
              {{ obj?.user?.login || '-' }}
            </YTableTd>
          </template>
        </YTableRow>
      </template>
    </YTable>
    <ModalDescription
      :open="state.isShowDescription"
      :parametrs="state.description"
      :data-testid="`OperationPathInfo-Modal-Description${state.description.id}`"
      @unmount-close="state.isShowDescription = false"
    />

    <ModalMark
      v-if="state.mark_key && state.markId && state.isUpdate"
      :key="state.mark_key"
      :update="true"
      :max-by-complect="state.complectOperation ? state.maxByComplect : null"
      :markId="state.markId"
      @unmount="unmount_marks_update"
      :data-testid="`OperationPathInfo-Modal-MarkUpdate${state.markId}`"
    />
    <ModalMark
      v-if="state.mark_key && state.mark_data && !state.isUpdate"
      :key="state.mark_key"
      :max-by-complect="state.complectOperation ? state.maxByComplect : null"
      :operation-id="state.operationId"
      :id="props.izdeles.id || props.metaloworkingId"
      :tOperationId="state.objOperationId"
      :typeIzd="state.typeIzd"
      @unmount="unmount_marks_create"
      :data-testid="`OperationPathInfo-ModalMark-Create${state.objId}`"
    />
  </div>

  <ModalConfirm
    :open="!!state.confirmBunId"
    @unmount-confirm="deleteMarkChild"
    @unmount-close="state.confirmBunId = null"
  >
    <template #title>Архив</template>

    <template #default>
      Вы уверены, что хотите перенести отметку в архив?
    </template>
  </ModalConfirm>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalMark from '@/components/Sclad/ModalMark';
import {
  ProductionOperationType,
  moreMinusNum,
  worksHors,
  returnKolvoCreateWorking,
  leftToDoByMarks,
  dateToFormat,
  ModelOperation,
  ModelMarks
} from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription.vue';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useMarkStore } from '@/stores/marks';
import { IOperationPathInfoProps } from '@/components/Sclad/interfaces/interfaces';
import { useTechProcess } from '@/stores/techprocess';
import ModalConfirm from '@/UI/ModalConfirm.vue';

const usersStore = useUsersStore();
const markStore = useMarkStore();
const techProcessStore = useTechProcess();

const props = withDefaults(defineProps<IOperationPathInfoProps>(), {
  isAssembly: false
});
const emit = defineEmits(['unmount_operation', 'unmount_mark']);

const state = reactive({
  description: '',
  isShowDescription: false,
  operation_list: [],
  tableData: [],
  complectOperation: null,

  mark_key: null,
  markId: null,
  isUpdate: null,
  operationId: null,
  mark_data: null,
  objId: null,
  objOperationId: null,

  typeIzd: ProductionOperationType.metalworking,
  set_operation: null,

  selectedOperationId: null,
  selectedMarkId: null,

  loader: false,
  openPopover: {},
  confirmBunId: null,
  maxByComplect: computed(() =>
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const unmount_marks_update = async (res): Promise<void> => {
  if (!res || res == 'closed') return null;
  await setTechProcess();
};

const unmount_marks_create = async (result): Promise<void> => {
  if (!result || result == 'closed') return null;
  if (result) await setTechProcess();
};

const addMark = operation => {
  const createdKol = returnKolvoCreateWorking(operation.marks, false);
  if (
    createdKol >=
    state.complectOperation?.marks?.reduce((prev, current) => {
      prev += moreMinusNum(current.kol - current.quantity_shipped);
      return prev;
    }, 0)
  )
    return showMessage(
      '',
      'Вы не можете создать большее количество отметок, чем в комплектации',
      'w'
    );

  state.isUpdate = false;
  state.set_operation = operation;
  const entity = {
    ...operation,
    ...props.izdeles,
    operationId: operation.id,
    description: operation.description,
    operation_id: operation.id,
    mark: operation.marks
  };
  state.mark_key = random(1, 999);
  state.objId = props.izdeles.id;
  state.operationId = operation.id;
  state.objOperationId = operation.tOperationId;
  state.mark_data = entity;
  state.selectedOperationId = null;
};

const deleteMarkChild = async (): Promise<void> => {
  state.loader = true;
  const res = await markStore.fetchBanMarks(state.confirmBunId);
  state.loader = false;
  if (!res) {
    return showMessage('', 'Не получилось перенести отметку в архив', 'e');
  }

  showMessage('', 'Отметка успешно отправлена в архив', 's');
  await setTechProcess();
};

const returnKolvoCreateMark = (oper, brak = true) => {
  return returnKolvoCreateWorking(oper.marks, brak);
};

const returnLeftToDoByMarks = (oper, izdeles) => {
  if (props.isAssembly) {
    return leftToDoByMarks(oper, izdeles);
  } else {
    return (
      props.izdeles.detal.production_ordered -
      returnKolvoCreateMark(oper, false)
    );
  }
};

const returnStatus = oper => {
  if (props.isAssembly) {
    const { kolvo_shipments, kolvo_create } = props.izdeles;
    const created = returnKolvoCreateMark(oper, false);
    const left = kolvo_shipments - kolvo_create;
    return Math.round((created / left) * 100) || 0;
  } else {
    return Math.round(
      (returnKolvoCreateMark(oper, false) * 100) /
        props.izdeles.detal.production_ordered
    );
  }
};

const openMark = markId => {
  state.isUpdate = true;
  state.markId = markId;
  state.mark_key = random(1, 999);
};

const openDescription = (des: string) => {
  state.isShowDescription = true;
  state.description = des;
};

const worksHorsHandle = (operation, kolvo_all = 1) => {
  return worksHors(operation, kolvo_all);
};

const setOperation = (operation: ModelOperation): void => {
  emit('unmount_operation', operation);
  state.selectedOperationId = operation.id;
  state.selectedMarkId = null;
};

const setMark = (mark: ModelMarks) => {
  emit('unmount_mark', mark);
  state.selectedOperationId = null;
  state.selectedMarkId = mark.id;
};

const openPopover = (id: number): void => {
  if (!state.openPopover[id]) {
    state.openPopover = {};
  }
  state.openPopover[id] = !state.openPopover[id];
};

const setTechProcess = async () => {
  if (!props.tp?.id) return 0;
  state.loader = true;
  const techprocess = await techProcessStore.fetchTechProcess(props.tp?.id);
  state.loader = false;
  state.operation_list = (techprocess as any)?.operations || [];
  state.complectOperation = props.isAssembly
    ? state.operation_list.sort((a, b) => a?.idx - b?.idx)?.[0] || null
    : null;

  state.tableData = [];
  state.operation_list.forEach((operation, index) => {
    const object = operation;
    object.number = index + 1;
    object.rowSpan = operation.marks.length + 1;
    state.tableData.push(object);
    operation.marks.forEach(mark => {
      const object = mark;
      object.idx = operation.idx;
      state.tableData.push(object);
    });
  });
};

onMounted(async () => {
  if (!props.tp) return 0;

  if (props.izdeles?.cbed_id) state.typeIzd = ProductionOperationType.assembly;
  else state.typeIzd = ProductionOperationType.metalworking;

  await setTechProcess();

  await usersStore.getAllUsers({ light: true, checkedCache: false });
});

defineExpose({
  setOperation,
  deleteMarkChild,
  addMark
});
</script>

<style scoped>
.table-th {
  line-height: 18px !important;
}
.head-table-row .marks_done > span:hover {
  color: #797979;
}

.marks_done > span {
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
}

.td-flex {
  display: flex;
  justify-content: center;
  gap: 10px;

  & > div {
    margin: 0;
  }
}

:deep(.table__table) {
  border-collapse: collapse !important;
}

.table-td {
  border: 0.5px solid var(--border-grey);
  word-break: break-word;
}

.border-right-none {
  border-right: none !important;
}

.table-row:last-child {
  .table-td {
    border-bottom: none !important;
  }
}

.selected-tr {
  background-color: var(--blue21);
}
</style>
