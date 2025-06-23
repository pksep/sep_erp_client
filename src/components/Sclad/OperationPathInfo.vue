<template>
  <div v-if="state.operation_list.length" :data-testid="props.dataTestid">
    <h3 data-testid="OperationPathInfo-Title">Детали операций</h3>

    <MiniLoader
      v-if="state.loader"
      data-testid="OperationPathInfo-MiniLoader"
    />
    <table class="table-end" v-else data-testid="OperationPathInfo-Table">
      <thead data-testid="OperationPathInfo-Thead">
        <tr class="fixed_table" data-testid="OperationPathInfo-TheadTableRow">
          <th data-testid="OperationPathInfo-TheadTableRow-Number">№</th>
          <th data-testid="OperationPathInfo-Thead-Operation">Операции</th>
          <th data-testid="OperationPathInfo-Thead-TimeForm1">
            Норма времени на 1 шт.,час
          </th>
          <th data-testid="OperationPathInfo-Thead-TimeNorm">
            Норма времени, итого
          </th>
          <th data-testid="OperationPathInfo-Thead-Complete">
            Выполнено в н/ч
          </th>
          <th data-testid="OperationPathInfo-Thead-Status">Статус</th>
          <th data-testid="OperationPathInfo-Thead-Maked">Сделано, шт.</th>
          <th data-testid="OperationPathInfo-Thead-RemainsToDo">
            Осталось сделать, шт.
          </th>
          <th data-testid="OperationPathInfo-Thead-DateExucator">
            Дата исполнения
          </th>
          <th data-testid="OperationPathInfo-Thead-Make">
            Кол-во сделано, шт.
          </th>
          <th data-testid="OperationPathInfo-Thead-Exucator">Исполнитель</th>
          <th data-testid="OperationPathInfo-Thead-Description">Примечание</th>
          <th data-testid="OperationPathInfo-Thead-Update">Обновить отметку</th>
        </tr>
      </thead>

      <tbody
        v-for="(operation, inx) of state.operation_list"
        :key="operation.id"
        @click="
          e => setOperation(operation, (e.target as HTMLElement).parentElement)
        "
        :data-testid="`OperationPathInfo-Tbody-Operation${operation.id}`"
      >
        <tr
          :class="operation?.ban ? 'del_background' : '' + 'td-row'"
          data-testid="OperationPathInfo-Tbody-TableRowOperation"
        >
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            data-testid="OperationPathInfo-Tbody-Number"
          >
            {{ inx + 1 }}
          </td>
          <!-- № -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            data-testid="OperationPathInfo-Tbody-FullName"
          >
            {{ operation.full_name }}
          </td>
          <!-- Операции -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-Tbody-worksHorsHandle"
          >
            {{ worksHorsHandle(operation) }}
          </td>
          <!-- Норма времени на 1 шт.,час -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-Tbody-Izdeles"
          >
            {{ worksHorsHandle(operation, props.izdeles.shipments_kolvo) }}
          </td>
          <!-- Норма времени, итого -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-Tbody-Marks"
          >
            {{ workingForMarksHandle(operation, operation.marks) }}
          </td>
          <!-- Выполнено в н/ч -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-if="returnStatus(operation)"
            class="success_operation"
            data-testid="OperationPathInfo-Tbody-Complete"
          >
            Готово
          </td>
          <!-- Статус -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-else
            class="work_operation"
            data-testid="OperationPathInfo-Tbody-Status"
          >
            В процессе
          </td>
          <!-- Статус -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbodysdelano-sh"
          >
            {{ returnKolvoCreateMark(operation, false) }}
          </td>
          <!-- Сделано, шт. -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-Tbody-MakeSh"
          >
            {{ leftToDoByMarks(operation, props.izdeles) }}
          </td>
          <!-- Осталось сделать, шт. -->
        </tr>

        <tr
          v-for="mark of operation.marks"
          :key="mark.id"
          @click.stop="
            e => {
              if (!props.isAssembly || operation?.idx !== 1)
                setMark(mark, (e.target as HTMLElement).parentElement);
            }
          "
          :class="returnStatusMarks(mark) + ' td-row'"
          :data-testid="`OperationPathInfo-tbody-tr-mark${mark.id}`"
        >
          <td class="center" data-testid="OperationPathInfo-TbodyData-Build">
            {{ dateToFormat(mark.date_build) }}
          </td>
          <!-- Дата исполнения -->
          <td
            class="center"
            data-testid="OperationPathInfo-TbodyKol-MakeShipped"
          >
            {{ moreMinusNum(mark.kol - mark.quantity_shipped) }}
          </td>
          <!-- Кол-во сделано, шт. -->
          <td
            class="center"
            data-testid="OperationPathInfo-Tbody-TheNumberOfMade"
          >
            {{ mark?.user?.login || '-' }}
          </td>
          <!-- Исполнитель -->
          <td class="center" data-testid="OperationPathInfo-Tbody-Execution">
            <img
              src="@/assets/img/link.jpg"
              @click.stop="openDescription(mark.description)"
              class="link_img"
              atl="Показать"
              data-testid="OperationPathInfo-TbodyPrimeChanie-Image"
            />
          </td>
          <!-- Примечание -->
          <td class="center" data-testid="OperationPathInfo-TbodyData-Mark">
            <img
              src="@/assets/img/link.jpg"
              @click="
                () => {
                  if (!props.isAssembly || operation?.idx !== 1)
                    openMark(mark.id);
                }
              "
              class="link_img"
              atl="Обновить"
              data-testid="OperationPathInfo-Tbody-MarkImage"
            />
          </td>
          <!-- Обновить отметку -->
        </tr>
      </tbody>
    </table>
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
      :id="state.objId"
      :tOperationId="state.objOperationId"
      :typeIzd="state.typeIzd"
      @unmount="unmount_marks_create"
      :data-testid="`OperationPathInfo-ModalMark-Create${state.objId}`"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalMark from '@/components/Sclad/ModalMark';
import {
  ProductionOperationType,
  eSelectSpan,
  moreMinusNum,
  worksHors,
  workingForMarks,
  returnKolvoCreateWorking,
  leftToDoByMarks,
  dateToFormat
} from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription.vue';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useMarkStore } from '@/stores/marks';
import { IOperationPathInfoProps } from '@/components/Sclad/interfaces/interfaces';
import { useTechProcess } from '@/stores/techprocess';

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

  tr_operation: null,
  tr_mark: null,

  loader: false,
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
};

const deleteMarkChild = async (markId: number): Promise<void> => {
  state.loader = true;
  const res = await markStore.fetchBanMarks(markId);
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

const returnStatus = oper => {
  const { kolvo_shipments, kolvo_create } = props.izdeles;

  const created = returnKolvoCreateMark(oper, false);
  if (created >= kolvo_shipments - kolvo_create) return true;
  else return false;
};

const returnStatusMarks = mark => {
  return mark.brak ? 'delete_operation' : '';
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

const workingForMarksHandle = (operation, marks) => {
  return workingForMarks(operation, marks);
};

const setOperation = (operation, e) => {
  emit('unmount_operation', operation);
  state.tr_operation = eSelectSpan(state.tr_operation, e);
};

const setMark = (mark, e) => {
  emit('unmount_mark', mark);
  state.tr_mark = eSelectSpan(state.tr_mark, e);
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
};

onMounted(async () => {
  if (!props.tp) return 0;

  if (props.izdeles?.cbed_id) state.typeIzd = ProductionOperationType.assembly;
  else state.typeIzd = ProductionOperationType.metalworking;

  await setTechProcess();

  await usersStore.getAllUsers({ light: true, checkedCache: false });
});

defineExpose({
  deleteMarkChild,
  addMark
});
</script>

<style scoped>
.marks_done > span:hover {
  color: #797979;
}

.active-mark {
  background-color: #b3b3b3;
}

.marks_done > span {
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
}

.operation,
.mark {
  cursor: pointer;
}

.mark:hover {
  background-color: #e7e7e7;
}
</style>
