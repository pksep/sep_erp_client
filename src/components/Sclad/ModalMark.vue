<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', 'closed')"
      data-testid="ModalMark-CloseButton"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalMark-Content">
      <div :style="hiddens">
        <h3 data-testid="ModalMark-Title">Отметка о выполнении</h3>

        <div class="head_block" data-testid="ModalMark-HeadBlock">
          <div class="first_b" data-testid="ModalMark-FirstBlock">
            <p class="obj_char" data-testid="ModalMark-ObjChar">
              <span data-testid="ModalMark-Type">
                Тип:
                {{
                  state.typeIzdFromProps === ProductionOperationType.assembly
                    ? 'СБ:'
                    : 'Д'
                }}
              </span>
              <span
                class="obj_name"
                @click="openChangeEntityPage"
                data-testid="ModalMark-ObjName"
              >
                <span data-testid="ModalMark-ObjName-Name">
                  Наименование:
                  {{ state.objName }}
                </span>
                <span data-testid="ModalMark-ObjName-Designation">
                  Обозначение:
                  {{ state.objDesignation }}
                </span>
              </span>
            </p>
            <p class="flex_p" data-testid="ModalMark-Date">
              <span>Дата отметки: </span>
              <span>{{
                new Date().toLocaleString('ru-RU').split(',')[0]
              }}</span>
            </p>
          </div>
          <p data-testid="ModalMark-Operation">
            <span>Операция: </span>
            <span
              class="small_hide"
              v-if="state.izd?.before"
              data-testid="ModalMark-Operation-Before"
            >
              <span npo-copy>
                {{
                  `${state.izd?.before?.name}. ${state.izd?.before?.full_name}`
                }}
              </span>
              >
            </span>
            <span
              style="font-weight: bold"
              data-testid="ModalMark-Operation-Current"
            >
              <span npo-copy>
                {{
                  `${state.izd?.current?.name}. ${state.izd?.current?.full_name}`
                }}
              </span>
              >
            </span>
            <span
              npo-copy
              class="small_hide"
              v-if="state.izd?.after"
              data-testid="ModalMark-Operation-After"
            >
              {{ `${state.izd?.after?.name}. ${state.izd?.after?.full_name}` }}
            </span>
          </p>
          <p v-if="!props.isHideComplet" data-testid="ModalMark-Completed">
            <span>Выполнено: </span>
            <span
              style="font-weight: bold"
              data-testid="ModalMark-Completed-Count"
            >
              {{ state.objKolvoCreateInOperation }} из
              {{
                props.maxByComplect !== null
                  ? props.maxByComplect
                  : state.objKolvoAll
              }}</span
            >
          </p>
        </div>

        <h3 data-testid="ModalMark-FieldsTitle">Поля для заполнения</h3>
        <div data-testid="ModalMark-Fields">
          <p class="flex_p" data-testid="ModalMark-Fields-Flex">
            <span style="font-weight: bold" data-testid="ModalMark-Fields-Title"
              >Дата исполнения:</span
            >
            <DatePicterCustom
              :ket="state.date"
              @unmount="changeDatePicter"
              :dateStart="state.date"
              :classs="'select_big'"
              data-testid="ModalMark-DatePicterCustom"
            />
          </p>
          <p data-testid="ModalMark-Executive-Paragraph">
            <span
              data-testid="ModalMark-Executive-Title"
              style="font-weight: bold"
              >Исполнитель:</span
            >
            <select
              class="sle"
              v-model="state.userId"
              data-testid="ModalMark-Executive-Select"
            >
              <option
                v-for="user in state.userOptaions"
                :class="user?.used ? 'select_user' : ''"
                :key="user"
                :value="user.id"
                :data-testid="`ModalMark-Executive-Select${user.id}`"
              >
                {{ user.login }}
              </option>
            </select>
          </p>
          <p data-testid="ModalMark-Executive-CountParagraph">
            <span
              style="font-weight: bold"
              data-testid="ModalMark-Executive-CountText"
              >Количество выполненных
              {{
                state.typeIzdFromProps === ProductionOperationType.metalworking
                  ? 'деталей'
                  : 'сборочных единиц'
              }}:</span
            >

            <input
              type="number"
              :min="state.minDet"
              :max="state.objMaxDet"
              :value="state.actualKol"
              data-testid="ModalMark-Executive-CountInput"
              @input="changeMarkKol"
            />
          </p>

          <p data-testid="ModalMark-Executive-Paragraph">
            <span
              style="font-weight: bold"
              data-testid="ModalMark-Executive-Title"
              >Количество отгруженных
              {{
                state.typeIzdFromProps === ProductionOperationType.metalworking
                  ? 'деталей'
                  : 'сборочных единиц'
              }}:</span
            >
            {{ state.quantityShipped }}
          </p>
          <p data-testid="ModalMark-FlawParagraph">
            <span style="font-weight: bold" data-testid="ModalMark-FlawTitle"
              >Брак:
            </span>
            <span
              style="font-weight: bold"
              data-testid="ModalMark-FlawTitleInput"
            >
              <input
                type="checkbox"
                v-model="state.brak"
                data-testid="ModalMark-FlawInput"
                :disabled="
                  state.actualKol > state.objMaxDet && state?.currentMark?.brak
                "
              />
            </span>
          </p>
          <p data-testid="ModalMark-FactParagraph">
            <span style="font-weight: bold" data-testid="ModalMark-FactTitle"
              >Фактическое время выполнения в мин.:</span
            >
            <span
              style="font-weight: bold"
              data-testid="ModalMark-FactTitleInput"
            >
              <input
                data-testid="ModalMark-FactInput"
                type="number"
                v-model="state.executionTime"
              />
            </span>
          </p>
        </div>

        <div data-testid="ModalMark-Time1Operation">
          <span
            data-testid="ModalMark-Time1Operation-Title"
            style="font-weight: bold"
            >Время выполнения 1 операции:
            {{ state.timeExecutionOneOperation }} м.</span
          >
          <table
            class="table-time"
            data-testid="ModalMark-Time1Operation-Table"
          >
            <thead data-testid="ModalMark-Time1Operation-Thead">
              <tr data-testid="ModalMark-Time1Operation-TableRow">
                <th data-testid="ModalMark-Time1TableHeader-preTime">
                  Подготовительное
                </th>
                <th data-testid="ModalMark-Time1TableHeader-helperTime">
                  Вспомогательное
                </th>
                <th data-testid="ModalMark-Time1TableHeader-mainTime">
                  Основное
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalMark-Time1TableBody-Tbody">
              <tr data-testid="ModalMark-Time1TableBody-TableRow">
                <td data-testid="ModalMark-Time1TableData-preTime">
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.preTime"
                  />
                </td>
                <td data-testid="ModalMark-Time1TableData-helperTime">
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.helperTime"
                  />
                </td>
                <td data-testid="ModalMark-Time1TableData-mainTime">
                  <input
                    type="number"
                    v-model="state.operationExecutionTime.mainTime"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3 data-testid="ModalMark-Note-Title">Примечание</h3>
        <textarea
          data-testid="ModalMark-Note-TextArea"
          maxlength="250"
          v-model="state.description"
        ></textarea>

        <div
          class="container__out-btn-control"
          data-testid="ModalMark-Button-Control-Wrapper"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalMark-Button-Control"
          >
            <button
              class="btn-status"
              @click="historyActions"
              v-if="props.update"
              data-testid="ModalMark-Button-History"
            >
              История изменений
            </button>
            <button
              class="btn-status btn-black"
              @click="save"
              v-if="!props.update"
              data-testid="ModalMark-Button-Save"
            >
              Сохранить Отметку
            </button>
            <button
              v-else
              class="btn-status btn-black"
              @click="fethUpdate"
              data-testid="ModalMark-Button-Update"
            >
              Обновить Отметку
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      v-if="state.actionModalKey"
      :key="state.actionModalKey"
      :type="'mark'"
      :object_id="props.markId"
      :name="`Отметка о выполнении от ${state.date}`"
      :data-testid="`ModalMark-ModalHistoryAction${props.markId}`"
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
import { computed, onBeforeMount, reactive } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { useOperationStore } from '@/stores/operation';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import * as _ from 'lodash';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';
import {
  ActionEntityTypes,
  DateMethods,
  leftToDoByMarks,
  moreMinusNum,
  openInNewTab,
  ProductionOperationType,
  returnKolvoCreateWorking
} from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const marksStore = useMarkStore();

const props = withDefaults(defineProps<IModalMarkProps>(), {
  maxByComplect: null,
  update: false,
  isHideComplet: false
});
const emit = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const dateMethods = new DateMethods();

const state = reactive({
  loader: false,
  currentMark: null,
  izd: null,
  objName: null,
  objMaxDet: 0,
  objMaKolInThisMark: 0,
  objKolvoCreateInOperation: 0,
  objKolvoAll: 0,
  minDet: 1,
  assembleId: null,
  metaloworkingId: null,
  typeIzdFromProps: null,
  description: '',
  userId: 1,
  kol: 1,
  actualKol: 1,
  quantityShipped: 0,
  brak: false,
  executionTime: 0,
  date: new Date().toLocaleDateString('ru-RU'),
  operationId: null,
  userOptaions: [],
  objDesignation: '',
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

const changeMarkKol = (event): void => {
  const trimDecimal = event.target.value.replace(/\.\d*$/, '');
  const number = Number(trimDecimal);

  if (number > state.quantityShipped && number <= state.objMaxDet) {
    state.actualKol = number;
    event.target.value = trimDecimal;
  } else {
    showMessage(
      '',
      `Кол-во выполненных не может быть более ${state.objMaxDet} и не менее ${state.quantityShipped || 1}`,
      'w'
    );
    event.target.value = state.actualKol;
  }
};

const openChangeEntityPage = (): void => {
  switch (state.izd.entityType) {
    case ActionEntityTypes.detal:
      openInNewTab(`/detal/edit/false/${state.izd.entityId}`);
      break;
    case ActionEntityTypes.product:
      openInNewTab(`/product/edit/false/${state.izd.entityId}`);
      break;
    case ActionEntityTypes.cbed:
      openInNewTab(`/cbed/edit/false/${state.izd.entityId}`);
      break;
  }
};

const changeDatePicter = (date): void => {
  state.date = date;
};

const historyActions = (): void => {
  state.actionModalKey = random(1, 999);
};

const save = async (): Promise<void> => {
  if (!state.minDet) return showMessage('', 'Вы выполнили все', 'w');
  if (state.objMaxDet < state.kol)
    return showMessage(
      '',
      `Вы указали слишком большое кол-во выполненных\n
						Максимальное кол-во выполненных не может быть более: ${state.objMaxDet}`,
      'w'
    );

  const data = {
    kol: state.actualKol,
    brak: state.brak,
    date_build: dateMethods.formatToPostgresTimeFromat(
      dateMethods.toJsDateFormat(state.date)
    ),
    user_id: state.userId,
    oper_id: state.operationId,
    assemble_id: state.assembleId,
    description: state.description,
    metaloworking_id: state.metaloworkingId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime,
    production_task_id: props.productionTaksId || null
  };

  const res = await marksStore.fetchCreateMarks(data);
  emit('unmount', res);
  destroyModalF();
};

const fethUpdate = async (): Promise<void> => {
  if (!props.markId) return showMessage('', 'Произошла ошибка', 'e');
  state.loader = true;
  const res = await marksStore.fetchUpdateMarks({
    id: props.markId,
    kol: state.actualKol,
    date_build: state.date,
    description: state.description,
    user_id: state.userId,
    brak: state.brak,
    oper_id: state.operationId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime
  });
  state.loader = false;
  if (!res) return showMessage('', 'Не получилось обновить отметку', 'e');
  showMessage('', 'Отметка успешно обновлена', 's');
  emit('unmount', res);
  return destroyModalF();
};

const markActualisation = (): void => {
  if (!state.izd) destroyModalF();
  state.kol = moreMinusNum(
    state.currentMark.kol - state.currentMark.quantity_shipped
  );
  state.actualKol = state.currentMark.kol;
  state.quantityShipped = state.currentMark.quantity_shipped;
  state.brak = state.currentMark.brak;
  state.date = state.currentMark.date_build;

  state.executionTime = state.currentMark.execution_time || 0;
};

onBeforeMount(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCaсhе: false });

  if (props.update) {
    if (!props.markId) return destroyModalF();
    state.izd = await marksStore.fetchOneMark(props.markId, false);
    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return destroyModalF();
    }

    state.currentMark = state.izd.current.marks.find(
      mark => mark.id === Number(props.markId)
    );
    if (state.currentMark) {
      markActualisation();
    }
  } else {
    state.izd = await marksStore.fetchGetDataModelMarkObject({
      operationId: props.operationId,
      id: props.id,
      typeIzd: props.typeIzd,
      isIncludeBan: false
    });
    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return destroyModalF();
    }
  }

  await operationStore.getAllTypeOperations();
  state.typeIzdFromProps = state.izd.typeIzd;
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
    state.objDesignation = state.izd.entityDesignation;
    if (state.typeIzdFromProps === ProductionOperationType.assembly) {
      state.assembleId = state.izd.id;
    } else {
      state.metaloworkingId = state.izd.id;
    }
  }

  const countCreate = returnKolvoCreateWorking(
    (state.izd?.current || state.izd).marks,
    false
  );
  const actualCreateByOrder = moreMinusNum(
    state.izd.kolvo_shipments - state.izd.kolvo_create
  );
  // Максимальное число которое может быть выполнено

  // Количество сделанных по операции
  state.objKolvoCreateInOperation = countCreate;
  // Количество всех сделанных по заказу
  state.objKolvoAll = actualCreateByOrder;

  if (props.maxByComplect !== null) {
    state.objMaxDet = moreMinusNum(
      props.maxByComplect -
        state.izd.current.marks
          .filter(mark => mark.id !== Number(props.markId))
          .reduce((sum, mark) => {
            if (!mark.ban)
              sum += mark.brak
                ? 0
                : moreMinusNum(mark.kol - mark.quantity_shipped);
            return sum;
          }, 0)
    );
  } else if (props.markId) {
    state.objMaxDet =
      moreMinusNum(
        state.objKolvoAll -
          state.izd.current.marks
            .filter(mark => mark.id !== Number(props.markId))
            .reduce((sum, mark) => {
              if (!mark.brak && !mark.ban)
                sum += moreMinusNum(mark.kol - mark.quantity_shipped);
              return sum;
            }, 0)
      ) + state.quantityShipped;
  } else {
    state.objMaxDet =
      leftToDoByMarks(state.izd.current, state.izd) + state.quantityShipped;
  }

  state.operationId = state.izd.operation_id || state.izd.current.id;

  if (state.objMaxDet <= 0) state.minDet = 0;

  if (props.markId) {
    state.izd.currentMarkUser = state.izd.current?.marks?.find(
      mark => mark.id === Number(props.markId)
    );
    state.userId = state.izd?.currentMarkUser?.user?.id || 1;
  } else {
    state.userId = state.userOptaions[0].id;
  }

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

.obj_char {
  display: flex;
  align-items: flex-start;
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

.obj_name {
  font-weight: 600;
  margin-left: 10px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
