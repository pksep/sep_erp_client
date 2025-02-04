<template>
  <div
    v-if="state.operation_list.length"
    data-testid="OperationPathInfo-main-div"
  >
    <h3 data-testid="OperationPathInfo-h3-title">Детали операций</h3>

    <MiniLoader
      v-if="state.loader"
      data-testid="OperationPathInfo-mini-loader"
    />
    <table class="table-end" v-else data-testid="OperationPathInfo-table">
      <thead data-testid="OperationPathInfo-thead">
        <tr class="fixed_table" data-testid="OperationPathInfo-thead-tr">
          <th data-testid="OperationPathInfo-thead-tr-th-nomer">№</th>
          <th data-testid="OperationPathInfo-thead-tr-th-operatsii">
            Операции
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-norma-vremeni-na-1-sh">
            Норма времени на 1 шт.,час
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-norma-vremeni-itogo">
            Норма времени, итого
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-vypolneno-v-n-ch">
            Выполнено в н/ч
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-status">Статус</th>
          <th data-testid="OperationPathInfo-thead-tr-th-sdelano-sh">
            Сделано, шт.
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-ostalos-sdelat-sh">
            Осталось сделать, шт.
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-data-ispolneniya">
            Дата исполнения
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-kol-sdelano-sh">
            Кол-во сделано, шт.
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-ispolnitel">
            Исполнитель
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-primechanie">
            Примечание
          </th>
          <th data-testid="OperationPathInfo-thead-tr-th-obnovit-otmetku">
            Обновить отметку
          </th>
        </tr>
      </thead>

      <tbody
        v-for="(operation, inx) of state.operation_list"
        :key="operation.id"
        @click="
          e => setOperation(operation, (e.target as HTMLElement).parentElement)
        "
        data-testid="OperationPathInfo-tbody-operation"
      >
        <tr
          :class="operation?.ban ? 'del_background' : '' + 'td-row'"
          data-testid="OperationPathInfo-tbody-tr-operation"
        >
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            data-testid="OperationPathInfo-tbody-tr-td-nomer"
          >
            {{ inx + 1 }}
          </td>
          <!-- № -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            data-testid="OperationPathInfo-tbody-tr-td-operatsii"
          >
            {{ operation.full_name }}
          </td>
          <!-- Операции -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-norma-vremeni-na-1-sh"
          >
            {{ worksHorsHandle(operation) }}
          </td>
          <!-- Норма времени на 1 шт.,час -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-norma-vremeni-itogo"
          >
            {{ worksHorsHandle(operation, props.izdeles.shipments_kolvo) }}
          </td>
          <!-- Норма времени, итого -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-vypolneno-v-n-ch"
          >
            {{ workingForMarksHandle(operation, operation.marks) }}
          </td>
          <!-- Выполнено в н/ч -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-if="returnStatus(operation)"
            class="success_operation"
            data-testid="OperationPathInfo-tbody-tr-td-status-gotovo"
          >
            Готово
          </td>
          <!-- Статус -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-else
            class="work_operation"
            data-testid="OperationPathInfo-tbody-tr-td-status-v-process"
          >
            В процессе
          </td>
          <!-- Статус -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-sdelano-sh"
          >
            {{ returnKolvoCreateMark(operation, false) }}
          </td>
          <!-- Сделано, шт. -->
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-ostalos-sdelat-sh"
          >
            {{ leftToDoByMarks(operation, props.izdeles) }}
          </td>
          <!-- Осталось сделать, шт. -->
        </tr>

        <tr
          v-for="mark of operation.marks"
          :key="mark"
          @click.stop="
            e => {
              if (!props.isAssembly || operation?.idx !== 1)
                setMark(mark, (e.target as HTMLElement).parentElement);
            }
          "
          :class="returnStatusMarks(mark) + ' td-row'"
          data-testid="OperationPathInfo-tbody-tr-mark"
        >
          <td
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-data-ispolneniya"
          >
            {{ mark.date_build }}
          </td>
          <!-- Дата исполнения -->
          <td
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-kol-sdelano-sh"
          >
            {{ moreMinusNum(mark.kol - mark.quantity_shipped) }}
          </td>
          <!-- Кол-во сделано, шт. -->
          <td
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-ispolnitel"
          >
            {{ returnUser(mark.user_id) }}
          </td>
          <!-- Исполнитель -->
          <td
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-primechanie"
          >
            <img
              src="@/assets/img/link.jpg"
              @click.stop="openDescription(mark.description)"
              class="link_img"
              atl="Показать"
              data-testid="OperationPathInfo-tbody-tr-td-primechanie-img"
            />
          </td>
          <!-- Примечание -->
          <td
            class="center"
            data-testid="OperationPathInfo-tbody-tr-td-obnovit-otmetku"
          >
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
              data-testid="OperationPathInfo-tbody-tr-td-obnovit-otmetku-img"
            />
          </td>
          <!-- Обновить отметку -->
        </tr>
      </tbody>
    </table>
    <ModalDescription
      v-if="state.show_des"
      :key="state.descriptionKey"
      :parametrs="state.description"
      data-testid="OperationPathInfo-modal-description"
    />

    <ModalMark
      v-if="state.mark_key && state.markId && state.isUpdate"
      :key="state.mark_key"
      :update="true"
      :max-by-complect="state.complectOperation ? state.maxByComplect : null"
      :markId="state.markId"
      @unmount="unmount_marks_update"
      data-testid="OperationPathInfo-modal-mark-update"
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
      data-testid="OperationPathInfo-modal-mark-create"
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
  leftToDoByMarks
} from '@sep-erp-server/zod-shared';
import ModalDescription from '@/UI/ModalDescription';
import { showMessage } from '@/utils';
import { computed, onMounted, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useMarkStore } from '@/stores/marks';
import { IOperationPathInfoProps } from '@/components/Sclad/interfaces/interfaces';

const usersStore = useUsersStore();
const markStore = useMarkStore();

const props = withDefaults(defineProps<IOperationPathInfoProps>(), {
  isAssembly: false
});
const emit = defineEmits(['unmount_operation', 'unmount_mark']);

const state = reactive({
  description: '',
  descriptionKey: random(1, 999),
  show_des: false,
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

const unmount_marks_update = res => {
  if (!res || res == 'closed') return false;
  for (const oper of state.operation_list) {
    for (const mark of oper.marks) {
      if (mark.id == res.id) {
        mark.date_build = res.date_build;
        mark.kol = res.kol;
        mark.user_id = res.user_id;
        mark.description = res.description;
      }
    }
  }
};

const unmount_marks_create = result => {
  if (!result || result == 'closed') return false;
  if (result) state.set_operation.marks.push(result);
};

const addMark = operation => {
  const createdKol = returnKolvoCreateWorking(operation, false);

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
  const obj = {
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
  state.mark_data = obj;
};

const deleteMarkChild = async markId => {
  state.loader = true;
  const res = await markStore.fetchBanMarks(markId);
  state.loader = false;
  if (!res) {
    return showMessage('', 'Не получилось перенести отметку в архив', 'e');
  }

  showMessage('', 'Отметка успешно отправлена в архив', 's');
};

const returnKolvoCreateMark = (oper, brak = true) => {
  return returnKolvoCreateWorking(oper, brak);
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

const openDescription = des => {
  state.descriptionKey = random(1, 999);
  state.show_des = true;
  state.description = des;
};

const worksHorsHandle = (operation, kolvo_all = 1) => {
  return worksHors(operation, kolvo_all);
};

const workingForMarksHandle = (operation, marks) => {
  return workingForMarks(operation, marks);
};

const returnUser = user_id => {
  for (const user of state.getUsers) {
    if (user.id == user_id) return user.login;
  }
};

const setOperation = (operation, e) => {
  emit('unmount_operation', operation);
  state.tr_operation = eSelectSpan(state.tr_operation, e);
};

const setMark = (mark, e) => {
  emit('unmount_mark', mark);
  state.tr_mark = eSelectSpan(state.tr_mark, e);
};

onMounted(async () => {
  if (!props.tp) return 0;

  if (props.izdeles?.cbed_id) state.typeIzd = ProductionOperationType.assembly;
  else state.typeIzd = ProductionOperationType.metalworking;

  state.operation_list = props.tp.operations;
  state.complectOperation = props.isAssembly
    ? state.operation_list.find(operation => operation.idx === 1) || null
    : null;

  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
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
