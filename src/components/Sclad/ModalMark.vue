<template>
  <ModalRight
    :open="state.openModal"
    @close="closeModal"
    :data-testid="props.dataTestid"
    width="758px"
  >
    <template #title>Отметка о выполнении</template>

    <div class="modal-content">
      <div class="head-block" data-testid="ModalMark-HeadBlock">
        <div>
          <span class="title">Тип:</span>
          <span data-testid="ModalMark-Type">
            {{
              state.typeIzdFromProps === ProductionOperationType.assembly
                ? 'Сборная единица'
                : 'Деталь'
            }}</span
          >
        </div>
        <div>
          <span class="title">Наименование:</span>
          <span data-testid="ModalMark-ObjName" @click="openChangeEntityPage">{{
            state.objName
          }}</span>
        </div>
        <div>
          <span class="title">Обозначение:</span>
          <span
            data-testid="ModalMark-ObjName-Designation"
            @click="openChangeEntityPage"
            >{{ state.objDesignation }}</span
          >
        </div>
        <div>
          <span class="title">Дата отметки:</span>
          <span data-testid="ModalMark-Date">{{
            new Date().toLocaleString('ru-RU').split(',')[0]
          }}</span>
        </div>
        <div class="operations">
          <span class="title">Операция:</span>
          <div class="steps">
            <span
              v-if="!!state.izd?.before"
              data-testid="ModalMark-Operation-Before"
            >
              {{
                `${state.izd?.before?.name}. ${state.izd?.before?.full_name} >`
              }}
            </span>
            <span
              v-if="!!state.izd?.current"
              data-testid="ModalMark-Operation-Current"
              class="current"
            >
              {{
                `${state.izd?.current?.name}. ${state.izd?.current?.full_name} >`
              }}
            </span>
            <span
              v-if="!!state.izd?.after"
              data-testid="ModalMark-Operation-After"
            >
              {{ `${state.izd?.after?.name}. ${state.izd?.after?.full_name}` }}
            </span>
          </div>
        </div>
        <div v-if="!props.isHideComplet">
          <span class="title">Выполнено: </span>
          <span data-testid="ModalMark-Completed-Count">
            {{ state.objKolvoCreateInOperation }} из
            {{
              props.maxByComplect !== null
                ? props.maxByComplect
                : state.objKolvoAll
            }}</span
          >
        </div>
        <div data-testid="ModalMark-Executive-Paragraph">
          <span class="title"
            >Кол-во отгруженных
            {{
              state.typeIzdFromProps === ProductionOperationType.metalworking
                ? 'деталей'
                : 'сборочных единиц'
            }}:</span
          >
          <span data-testid="ModalMark-Executive-Title">{{
            state.quantityShipped
          }}</span>
        </div>
      </div>

      <div class="fields" data-testid="ModalMark-Fields">
        <div data-testid="ModalMark-FlawParagraph">
          <span data-testid="ModalMark-FlawTitle">Брак: </span>
          <span data-testid="ModalMark-FlawTitleInput">
            <YCheckbox
              v-model="state.brak"
              data-testid="ModalMark-FlawInput"
              :disabled="
                state.actualKol > state.objMaxDet && state?.currentMark?.brak
              "
            />
          </span>
        </div>
        <div data-testid="ModalMark-Fields-Flex">
          <span data-testid="ModalMark-Fields-Title">Дата исполнения:</span>
          <YCalendar
            is-small
            v-model="state.date"
            @change="changeDatePicter"
            data-testid="ModalMark-DatePicterCustom"
          />
        </div>
        <div data-testid="ModalMark-Executive-Paragraph">
          <span data-testid="ModalMark-Executive-Title">Исполнитель:</span>
          <YSelectFilter
            class="editor__information-responsible"
            :options="state.userOptaions"
            :default-option="defaultOptionResponsible"
            title="Исполнители:"
            @change="filterUsers"
            data-testid="ModalMark-Executive-Select"
          />
        </div>
        <div data-testid="ModalMark-Executive-CountParagraph">
          <span data-testid="ModalMark-Executive-CountText"
            >Кол-во выполненных
            {{
              state.typeIzdFromProps === ProductionOperationType.metalworking
                ? 'деталей'
                : 'сборочных единиц'
            }}:</span
          >
          <YInputNumber
            style="width: 97px"
            class="minor"
            :min="state.minDet"
            :max="state.objMaxDet"
            v-model="state.actualKol"
            data-testid="ModalMark-Executive-CountInput"
          />
        </div>

        <div data-testid="ModalMark-FactParagraph">
          <span data-testid="ModalMark-FactTitle"
            >Фактическое время выполнения (мин.)</span
          >

          <YInputNumber
            style="width: 97px"
            class="minor"
            data-testid="ModalMark-FactInput"
            v-model="state.executionTime"
          />
        </div>
      </div>

      <div class="fields-2" data-testid="ModalMark-Time1Operation">
        <span data-testid="ModalMark-Time1Operation-Title"
          >Время выполнения 1 операции:
          {{ state.timeExecutionOneOperation }} м.</span
        >
        <YTable
          data-testid="ModalMark-Time1Operation-Table"
          style="width: 528px"
        >
          <template #head>
            <YHeadTableRow data-testid="ModalMark-Time1Operation-TableRow">
              <YTableTh
                style="height: 40px"
                data-testid="ModalMark-Time1TableHeader-preTime"
              >
                Подготовительное
              </YTableTh>
              <YTableTh data-testid="ModalMark-Time1TableHeader-helperTime">
                Вспомогательное
              </YTableTh>
              <YTableTh data-testid="ModalMark-Time1TableHeader-mainTime">
                Основное
              </YTableTh>
            </YHeadTableRow>
          </template>
          <template #body>
            <YTableRow data-testid="ModalMark-Time1TableBody-TableRow">
              <YTableTd
                style="padding: 4px 10px"
                data-testid="ModalMark-Time1TableData-preTime"
              >
                <YInputNumber
                  class="minor"
                  size="small"
                  style="width: 128px"
                  v-model="state.operationExecutionTime.preTime"
                />
              </YTableTd>
              <YTableTd
                style="padding: 4px 10px"
                data-testid="ModalMark-Time1TableData-helperTime"
              >
                <YInputNumber
                  class="minor"
                  size="small"
                  style="width: 128px"
                  v-model="state.operationExecutionTime.helperTime"
                />
              </YTableTd>
              <YTableTd
                style="padding: 4px 10px"
                data-testid="ModalMark-Time1TableData-mainTime"
              >
                <YInputNumber
                  class="minor"
                  size="small"
                  style="width: 128px"
                  v-model="state.operationExecutionTime.mainTime"
                />
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>

      <div class="fields-2">
        <span data-testid="ModalMark-Note-Title">Описание/Примечание</span>
        <YTextarea
          class="description-textarea"
          data-testid="ModalMark-Note-TextArea"
          placeholder="Отсутствует"
          type="minor"
          maxlength="250"
          v-model="state.description"
        />
      </div>
      <div class="fields-2">
        <YButton
          type="outline"
          @click="historyActions"
          data-testid="ModalMark-Button-History"
          size="small"
        >
          История изменений
        </YButton>
      </div>

      <div class="btn-control" data-testid="ModalMark-Button-Control">
        <YButton
          type="outline"
          @click="closeModal"
          data-testid="ModalMark-Button-Cancel"
        >
          Отменить
        </YButton>
        <YButton
          @click="save"
          v-if="!props.update"
          data-testid="ModalMark-Button-Save"
        >
          Сохранить
        </YButton>
        <YButton
          v-else
          @click="fethUpdate"
          data-testid="ModalMark-Button-Update"
        >
          Обновить
        </YButton>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      open
      v-if="state.actionModalKey"
      :key="state.actionModalKey"
      :type="ActionEntityTypes.mark"
      :entity-id="props.markId"
      :name="`Отметка о выполнении от ${dateToFormat(state.date)}`"
      :data-testid="`ModalMark-ModalHistoryAction${props.markId}`"
    />
  </ModalRight>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * assembly/operation-assemble/3/Заготовительный-зачистная - Операция: Заготовительный-зачистная
 * [DiscoveryConditions]:
 * Кликнул на ячейку "Иконка ручки"
 */
import * as _ from 'lodash';
import { random } from 'lodash';
import { showMessage, unwrapTitle } from '@/utils';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { computed, onBeforeMount, onMounted, reactive, ref } from 'vue';
import { useOperationStore } from '@/stores/operation';
import { useMarkStore } from '@/stores/marks';
import { useUsersStore } from '@/stores/users';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';
import { getUTCDate } from '@/utils/date/get-utc-date';
import {
  ActionEntityTypes,
  dateToFormat,
  leftToDoByMarks,
  moreMinusNum,
  openInNewTab,
  ProductionOperationType,
  returnKolvoCreateWorking
} from '@sep-erp-server/zod-shared';
import Loader from '@/UI/Loader.vue';
import ModalRight from '@/UI/ModalRight.vue';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const marksStore = useMarkStore();

const props = withDefaults(defineProps<IModalMarkProps>(), {
  maxByComplect: null,
  update: false,
  isHideComplet: false
});
const emit = defineEmits(['unmount', 'close']);

const defaultOptionResponsible = ref(null);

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
  openModal: false,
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
  date: new Date(),
  operationId: null,
  userOptaions: [],
  objDesignation: '',
  historyActionName: computed((): any[] => [
    {
      key: 'Отметка о выполнении от',
      value: state.date
    }
  ]),
  operationExecutionTime: {
    preTime: 0,
    helperTime: 0,
    mainTime: 0
  },

  timeExecutionOneOperation: computed(
    (): number => _.round(state.executionTime / state.kol, 2) || 0
  ),

  actionModalKey: null,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

const filterUsers = (val: string): void => {
  state.userId = state.userOptaions.find(item => item.initial === val)?.id || 0;
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emit('close'), 1);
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
  state.date = getUTCDate(date, { isTime: true });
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
    date_build: state.date,
    user_id: state.userId,
    oper_id: state.operationId,
    assemble_id: state.assembleId,
    description: state.description,
    metaloworking_id: state.metaloworkingId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: state.executionTime,
    production_task_id: props.productionTaksId || null
  };

  state.loader = true;
  const res = await marksStore.fetchCreateMarks(data);
  state.loader = false;
  emit('unmount', res);
  closeModal();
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
  return closeModal();
};

const markActualisation = (): void => {
  if (!state.izd) closeModal();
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
  await usersStore.getAllUsers({ light: true, checkedCache: false });

  if (props.update) {
    if (!props.markId) return closeModal();
    state.izd = await marksStore.fetchOneMark(props.markId, false);
    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return closeModal();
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
      return closeModal();
    }
  }

  await operationStore.getAllTypeOperations();
  state.typeIzdFromProps = state.izd.typeIzd;
  state.operationExecutionTime.preTime = state.izd.current.preTime;
  state.operationExecutionTime.mainTime = state.izd.current.mainTime;
  state.operationExecutionTime.helperTime = state.izd.current.helperTime;
  // Сортируем пользователей по отношению к операции
  const typeOperations = state.getTypeOperations.find(
    item => item.id === state.izd.tOperationId
  );

  if (typeOperations) {
    const userIds = typeOperations.users.map(user => user.id);

    const responsibleUsers = [];
    const otherUsers = [];

    for (const user of state.getUsers) {
      if (userIds.includes(user.id)) {
        responsibleUsers.push({ ...user, used: true });
      } else {
        otherUsers.push(user);
      }
    }

    state.userOptaions = [...responsibleUsers, ...otherUsers];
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
  defaultOptionResponsible.value = state.userOptaions.find(
    val => val.id === state.userId
  )?.login;

  state.userOptaions = state.userOptaions.map(item => ({
    key: item.login,
    value: item.initial || item.login,
    used: !!item.used
  }));
  state.loader = false;
});

onMounted(() => {
  state.openModal = true;
});
</script>

<style scoped>
span {
  font-size: 18px;
}
.modal-content {
  padding-bottom: 100px;
}
.head-block,
.fields {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--blue15);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & .title {
    color: var(--blue1);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }

    & .steps {
      display: flex;
      flex-wrap: wrap;
      column-gap: 5px;
      align-items: center;

      & .current {
        background-color: var(--blue12);
        color: var(--blue4);
        padding: 3px 8px;
        border-radius: 6px;
      }
    }
  }
}

.fields {
  margin-top: 15px;
  padding: 0;
  background-color: transparent;
  & > div {
    align-items: center;
    gap: 10px;
  }
  & span {
    min-height: min-content;
  }
}

.fields-2 {
  margin-top: 15px;
  & span {
    display: block;
    margin-bottom: 10px;
  }
}

.btn-control {
  position: fixed;
  width: 698px;
  height: 80px;
  bottom: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  background-color: var(--white);

  & button {
    margin: 0;
  }
}

:deep(.description-textarea .input-yui-kit__input) {
  height: 140px !important;
}
</style>
