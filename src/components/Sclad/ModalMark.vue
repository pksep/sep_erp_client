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
              <span>{{ props.type_izd == 'assemble' ? 'СБ:' : 'Д' }} </span>
              <span style="font-weight: bold; margin-left: 10px">{{
                state.obj_name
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
            <span class="small_hide">{{ state.obj_before }} ></span>
            <span style="font-weight: bold">{{ state.obj_curent }} ></span>
            <span class="small_hide">{{ state.obj_after }}</span>
          </p>
          <p>
            <span>Выполнено: </span>
            <span style="font-weight: bold"
              >{{ state.obj_kolvo_create_in_operation }} из
              {{ state.obj_kolvo_all }}</span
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
            <select class="sle" v-model="state.user_id">
              <option
                v-for="user in state.user_optaions"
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
                props.type_izd == 'metalloworking' ? 'деталей' : 'сборочных единиц'
              }}:</span
            >
            <input
              type="number"
              :min="state.min_det"
              :max="state.obj_max_det"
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
              <th>Подготовительное</th>
              <th>Вспомогательное</th>
              <th>Основное</th>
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
      :object_id="props.mark_id"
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
import { afterAndBeforeOperation, returnKolvoCreate } from '@/utils/operation';
import { computed, onMounted, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useOperationStore } from '@/stores/operation';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import * as _ from 'lodash';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';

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

  obj_name: null,
  obj_max_det: 1,
  obj_before: '',
  obj_curent: '',
  obj_after: '',
  obj_kolvo_create_in_operation: 0,
  obj_kolvo_all: 0,
  min_det: 1,
  assemble_id: null,
  metaloworking_id: null,

  description: '',
  user_id: 1,
  kol: 1,
  brak: false,
  executionTime: 0,
  date: new Date().toLocaleDateString('ru-RU'),
  operation_id: null,
  user_optaions: [],

  operationExecutionTime: {
    preTime: 0,
    helperTime: 0,
    mainTime: 0
  },

  timeExecutionOneOperation: computed(
    () => _.round(state.executionTime / state.kol, 2) || 0
  ),

  action_modal_key: null,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const changeDatePicter = date => {
  state.date = date;
};

const historyActions = () => {
  state.action_modal_key = random(1, 999);
};

const save = async () => {
  if (!state.min_det) return showMessage('', 'Вы выполнили все', 'w');
  if (state.obj_max_det < state.kol)
    return showMessage(
      '',
      `Вы указали слишком большое кол-во выполненных\n
						Максимальное кол-во выполненных не может быть более: ${state.obj_max_det}`,
      'w'
    );

  const data = {
    kol: state.kol,
    brak: state.brak,
    date_build: state.date,
    user_id: state.user_id,
    oper_id: state.operation_id,
    assemble_id: state.assemble_id,
    description: state.description,
    metaloworking_id: state.metaloworking_id,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime
  };

  const res = await marksStore.fetchCreateMarks(data);
  emit('unmount', res);
  destroyModalF();
};

const fethUpdate = async () => {
  if (!props.mark_id) return showMessage('', 'Произошла ошибка', 'e');

  state.loader = true;
  const res = await marksStore.fetchUpdateMarks({
    id: props.mark_id,
    kol: state.kol,
    date_build: state.date,
    description: state.description,
    user_id: state.user_id,
    brak: state.brak,
    operation_execution_time: state.operationExecutionTime,
    execution_time: state.executionTime
  });
  state.loader = false;
  if (!res) return showMessage('', 'Не получилось обновить отметку', 'e');
  showMessage('', 'Отметка успешно обновлена', 's');
  emit('unmount', res);
  return destroyModalF();
};

const showOperationStep = obj => {  
  let res;
  
  res.current = obj.current;
  res.before = obj.before;
  res.after = obj.after;
  
  // state.obj_curent = obj?.current
  //   ? `${obj?.current.name}. ${obj?.current.full_name}`
  //   : `${obj?.name}. ${obj?.full_name}`;
  // if (res?.before)
  //   if (res.before.id != obj.name)
  //     state.obj_before = `${res.before.name}. ${res.before.full_name}`;
  // if (res?.after)
  //   if (res.after.id != obj.operation_id)
  //     state.obj_after = `${res.after.name}. ${res.after.full_name}`;
  
  state.obj_curent = obj?.current
    ? `${obj?.current.name}. ${obj?.current.full_name}`
    : `${obj?.name}. ${obj?.full_name}`;
  if (res?.before)
    if (res.before.id != obj.name)
      state.obj_before = `${obj.before.name}. ${obj.before.full_name}`;
  if (res?.after)
    if (res.after.id != obj.operation_id)
      state.obj_after = `${obj.after.name}. ${obj.after.full_name}`;
    
};

const updateVarilables = mark => {
  state.date = mark.date_build;
  state.kol = mark.kol;
  state.description = mark.description;
  state.user_id = mark.user_id;
  state.obj_max_det = 999999999;
  state.brak = mark.brak;

  state.user_optaions = state.getUsers;
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  if (props.update) {
    if (!props.mark_id) return destroyModalF();
    const mark = await marksStore.fetchOneMark(props.mark_id);
    state.loader = false;
    return updateVarilables(mark);
  }

  await operationStore.getAllTypeOperations();

   
    const izd = await marksStore.fetchGetDataModelMarkObject({id: props.id,type_izd: props.type_izd,tOperationId: props.tOperationId});

    // Сортируем пользователей по отношению к операции
    for (const item of state.getTypeOperations) {
      if (item.id == izd.tOperationId) {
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

        state.user_optaions = responsibleUsers.concat(otherUsers);
        break;
      }
    }

    state.kolvo_create = izd.kolvo_create;
    state.kolvo_shipments = izd.kolvo_shipments;

    if (izd?.entityName) {
      state.obj_name = izd.entityName;
      if (props.type_izd == 'assemble') {
        state.assemble_id = izd.id;
      } else {
        state.metaloworking_id = izd.id;
      }
    } 

    if (izd.kolvo_create > returnKolvoCreate(izd?.current || izd)) {
      state.obj_max_det = izd.kolvo_shipments - izd.kolvo_create;
      state.obj_kolvo_create_in_operation = izd.kolvo_create;
    } else {
      state.obj_max_det =
        izd.kolvo_shipments - returnKolvoCreate(izd?.current || izd);
      state.obj_kolvo_create_in_operation = returnKolvoCreate(
        izd?.current || izd
      );
    }

    state.obj_kolvo_all = izd.kolvo_shipments;
    state.operation_id = izd.operation_id || izd.current.id;
    showOperationStep(izd);

    if (state.obj_max_det <= 0) state.min_det = 0;
 
  state.loader = false;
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
