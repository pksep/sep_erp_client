<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', 'closed')"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Отметка о выполнении</h3>
        <div class="head_block" v-if="!props.update">
          <div class="first_b">
            <p>
              <span
                >{{
                  props.typeIzd === ProductionOperationType.assembly
                    ? 'СБ:'
                    : 'Д'
                }}
              </span>
              <span style="font-weight: bold; margin-left: 10px">{{
                state.objName
              }}</span>
            </p>
            <p class="flex_p">
              <span>Дата отметки: </span>
              <span>{{
                new Date().toLocaleString('ru-RU').split(',')[0]
              }}</span>
            </p>
          </div>
          <p>
            <span>Операция: </span>
            <span class="small_hide" v-if="state.izd?.before"
              >{{
                `${state.izd?.before?.name}. ${state.izd?.before?.full_name}`
              }}
              >
            </span>
            <span style="font-weight: bold"
              >{{
                `${state.izd?.current?.name}. ${state.izd?.current?.full_name}`
              }}
              ></span
            >
            <span class="small_hide" v-if="state.izd?.after"
              >{{ `${state.izd?.after?.name}. ${state.izd?.after?.full_name}` }}
            </span>
          </p>
          <p>
            <span>Выполнено: </span>
            <span style="font-weight: bold"
              >{{ state.objKolvoCreateInOperation }} из
              {{ state.objKolvoAll }}</span
            >
          </p>
        </div>

        <h3>Поля для заполнения</h3>
        <div>
          <p class="flex_p">
            <span style="font-weight: bold">Дата исполнения:</span>
            <DatePicterCustom
              :ket="state.date"
              @unmount="changeDatePicter"
              :dateStart="state.date"
              :classs="'select_big'"
            />
          </p>
          <p>
            <span style="font-weight: bold">Исполнитель:</span>
            <select class="sle" v-model="state.userId">
              <option
                v-for="user in state.userOptaions"
                :class="user?.used ? 'select_user' : ''"
                :key="user"
                :value="user.id"
              >
                {{ user.login }}
              </option>
            </select>
          </p>
          <p>
            <span style="font-weight: bold"
              >Количество выполненных
              {{
                props.typeIzd === ProductionOperationType.metalworking
                  ? 'деталей'
                  : 'сборочных единиц'
              }}:</span
            >
            <input
              type="number"
              :min="state.minDet"
              :max="state.objMaxDet"
              v-model="state.kol"
            />
          </p>
          <p>
            <span style="font-weight: bold">Брак: </span>
            <span style="font-weight: bold">
              <input type="checkbox" v-model="state.brak" />
            </span>
          </p>
          <p>
            <span style="font-weight: bold"
              >Фактическое время выполнения в мин.:</span
            >
            <span style="font-weight: bold">
              <input type="number" v-model="state.executionTime" />
            </span>
          </p>
        </div>

        <div>
          <span style="font-weight: bold"
            >Время выполнения 1 операции:
            {{ state.timeExecutionOneOperation }} м.</span
          >
          <table class="table-time">
            <thead>
              <tr>
                <th>Подготовительное</th>
                <th>Вспомогательное</th>
                <th>Основное</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.preTime"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.helperTime"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.mainTime"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="state.description"></textarea>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button
              class="btn-status"
              @click="historyActions"
              v-if="props.update"
            >
              История изменений
            </button>
            <button
              class="btn-status btn-black"
              @click="save"
              v-if="!props.update"
            >
              Сохранить Отметку
            </button>
            <button class="btn-status btn-black" @click="fethUpdate" v-else>
              Обновить Отметку
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      v-if="state.action_modal_key"
      :key="state.action_modal_key"
      :type="'mark'"
      :object_id="props.markId"
      :name="`Отметка о выполнении от ${state.date}`"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * assembly/operation-assemble/3/Заготовительный-зачистная - Операция: Заготовительный-зачистная
 * [DiscoveryConditions]:
 * Кликнул на ячейку "Иконка ручки"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils';
import DatePicterCustom from '@/UI/DatePicter';
import ModalHistoryAction from '@/components/ModalHistoryAction';
import { leftToDoByMarks, returnKolvoCreate } from '@/utils/operation';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useOperationStore } from '@/stores/operation';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import * as _ from 'lodash';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';
import { ProductionOperationType } from '@/utils/enums/common';
import { moreMinusNum } from '@/utils/methods';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const marksStore = useMarkStore();

const props = withDefaults(defineProps<IModalMarkProps>(), {
  update: false
});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);

const state = reactive({
  loader: false,
  izd: null,
  objName: null,
  objMaxDet: 0,
  objKolvoCreateInOperation: 0,
  objKolvoAll: 0,
  minDet: 1,
  assembleId: null,
  metaloworkingId: null,

  description: '',
  userId: 1,
  kol: 1,
  brak: false,
  executionTime: 0,
  date: new Date().toLocaleDateString('ru-RU'),
  operation_id: null,
  userOptaions: [],

  operationExecutionTime: {
    preTime: 0,
    helperTime: 0,
    mainTime: 0
  },

  timeExecutionOneOperation: computed(
    () => _.round(state.executionTime / state.kol, 2) || 0
  ),

  actionModalKey: null,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const changeDatePicter = date => {
  state.date = date;
};

const historyActions = () => {
  state.actionModalKey = random(1, 999);
};

const save = async () => {
  if (!state.minDet) return showMessage('', 'Вы выполнили все', 'w');
  if (state.objMaxDet < state.kol)
    return showMessage(
      '',
      `Вы указали слишком большое кол-во выполненных\n
						Максимальное кол-во выполненных не может быть более: ${state.objMaxDet}`,
      'w'
    );

  const data = {
    kol: state.kol,
    brak: state.brak,
    date_build: state.date,
    user_id: state.userId,
    oper_id: state.operation_id,
    assemble_id: state.assembleId,
    description: state.description,
    metaloworking_id: state.metaloworkingId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime
  };

  const res = await marksStore.fetchCreateMarks(data);
  emit('unmount', res);
  destroyModalF();
};

const fethUpdate = async () => {
  if (!props.markId) return showMessage('', 'Произошла ошибка', 'e');

  state.loader = true;
  const res = await marksStore.fetchUpdateMarks({
    id: props.markId,
    kol: state.kol,
    date_build: state.date,
    description: state.description,
    user_id: state.userId,
    brak: state.brak,
    oper_id: state.operation_id,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime
  });
  state.loader = false;
  if (!res) return showMessage('', 'Не получилось обновить отметку', 'e');
  showMessage('', 'Отметка успешно обновлена', 's');
  emit('unmount', res);
  return destroyModalF();
};

const updateVarilables = mark => {
  state.date = mark.date_build;
  state.kol = mark.kol;
  state.description = mark.description;
  state.userId = mark.user_id;
  state.objMaxDet = 999999999;
  state.brak = mark.brak;
  state.executionTime = mark.execution_time;
  state.operationExecutionTime = {
    preTime: mark.operation_execution_time.preTime,
    mainTime: mark.operation_execution_time.mainTime,
    helperTime: mark.operation_execution_time.helperTime
  };
  state.operation_id = mark.oper_id;
  state.userOptaions = state.getUsers;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  if (props.update) {
    if (!props.markId) return destroyModalF();
    const mark = await marksStore.fetchOneMark(props.markId);
    state.loader = false;
    return updateVarilables(mark);
  } else {
    await operationStore.getAllTypeOperations();

    state.izd = await marksStore.fetchGetDataModelMarkObject({
      operationId: props.operationId,
      id: props.id,
      typeIzd: props.typeIzd,
      tOperationId: props.tOperationId
    });
    state.executionTime = Number(state.izd.generalCountTime);
    state.operationExecutionTime.preTime = state.izd.current.preTime;
    state.operationExecutionTime.mainTime = state.izd.current.mainTime;
    state.operationExecutionTime.helperTime = state.izd.current.helperTime;
    // Сортируем пользователей по отношению к операции
    for (const item of state.getTypeOperations) {
      if (item.id === state.izd.tOperationId) {
        const responsibleUsers = [];
        const otherUsers = [];
        for (const user of item.users) {
          responsibleUsers.push({ used: true, ...user });
        }

        for (const user of state.getUsers) {
          let find = false;
          for (const userRes of responsibleUsers) {
            if (userRes.id == user.id) find = true;
          }
          if (!find) otherUsers.push(user);
        }

        state.userOptaions = responsibleUsers.concat(otherUsers);
        break;
      }
    }

    if (state.izd?.entityName) {
      state.objName = state.izd.entityName;
      if (props.typeIzd === ProductionOperationType.assembly) {
        state.assembleId = state.izd.id;
      } else {
        state.metaloworkingId = state.izd.id;
      }
    }
    const countCreate = returnKolvoCreate(state.izd?.current || state.izd);
    const actualCreateByOrder = moreMinusNum(
      state.izd.kolvo_shipments - state.izd.kolvo_create
    );
    // Максимальное число которое может быть выполнено
    state.objMaxDet = leftToDoByMarks(state.izd.current, state.izd);
    // Количество сделанных по операции
    state.objKolvoCreateInOperation = countCreate;
    // Количество всех сделанных по заказу
    state.objKolvoAll = actualCreateByOrder;

    state.operation_id = state.izd.operation_id || state.izd.current.id;

    if (state.objMaxDet <= 0) state.minDet = 0;

    state.loader = false;
  }
});
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}

.head_block {
  display: flex;
  background: #c1c1c1c0;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
  border-radius: 3px;
}

.first_b {
  display: flex;
  justify-content: space-around;
}

.first_b > p {
  width: 50%;
}

.out-btn-control {
  position: fixed;
  bottom: 10px;
  width: 28%;
}

input[type='number'] {
  width: 30px;
}

input[type='text'] {
  width: 100px;
}

input {
  margin-left: 10px;
}

select {
  width: 148px;
}

.flex_p {
  display: flex;
  align-items: center;
}

input {
  font-size: 23px;
}

.picter {
  margin-left: 10px;
}

.small_hide {
  opacity: 0.6;
  font-weight: small;
  font-size: 13px;
}

input[type='number'] {
  width: 100px;
}

.block-update-time {
  width: 100%;
  display: flex;
  align-items: end;
  justify-content: flex-end;
  margin-top: 10px;
}

.table-time {
  width: 100%;
}
</style>
