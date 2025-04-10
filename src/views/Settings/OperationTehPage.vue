<template>
  <div class="main-dive" data-testid="OperationTehPage-Container">
    <h3 data-testid="OperationTehPage-Title">
      6. Операции технологического процесса
    </h3>
    <div class="cont" data-testid="OperationTehPage-Content">
      <div
        class="cont scroll-table scrolls-type-490"
        data-testid="OperationTehPage-ScrollTable"
      >
        <table
          class="type-table"
          v-if="!state.loader"
          data-testid="OperationTehPage-Table"
        >
          <thead data-testid="OperationTehPage-TableHead">
            <tr data-testid="OperationTehPage-TableHeadRow1">
              <th
                rowspan="2"
                scope="rowgroup"
                data-testid="OperationTehPage-TableHead-Number"
              >
                №
              </th>
              <th
                rowspan="2"
                scope="rowgroup"
                data-testid="OperationTehPage-TableHead-OperationName"
              >
                Наименование операции
              </th>
              <th
                colspan="3"
                scope="colgroup"
                data-testid="OperationTehPage-TableHead-WorkHours"
              >
                Учет выработки сотрудником в нормо-часах
              </th>
              <th
                colspan="4"
                scope="colgroup"
                data-testid="OperationTehPage-TableHead-OtherParams"
              >
                Прочие параметры
              </th>
            </tr>
            <tr data-testid="OperationTehPage-TableHeadRow2">
              <th data-testid="OperationTehPage-TableHead-PreparationTime">
                Подготовительное
              </th>
              <th data-testid="OperationTehPage-TableHead-HelperTime">
                Вспомогательное
              </th>
              <th data-testid="OperationTehPage-TableHead-MainTime">
                Основное
              </th>
              <th data-testid="OperationTehPage-TableHead-CPU">С ЧПУ</th>
              <th data-testid="OperationTehPage-TableHead-Square">
                Резка круга / профиля
              </th>
              <th data-testid="OperationTehPage-TableHead-List">
                Листовая резка
              </th>
              <th
                width="400px"
                data-testid="OperationTehPage-TableHead-ResponsiblePersons"
              >
                Ответственные лица
              </th>
            </tr>
          </thead>
          <tbody data-testid="OperationTehPage-TableBody">
            <tr data-testid="OperationTehPage-TableBody-PlaceholderRow"></tr>
            <tr
              class="td-row"
              v-for="(operation, inx) in state.operations"
              :key="operation.id"
              @click="
                e =>
                  selectedF(operation, (e.target as HTMLElement).parentElement)
              "
              :data-testid="`OperationTehPage-TableBody-TableRow${operation.id}`"
            >
              <td data-testid="OperationTehPage-Index">{{ inx + 1 }}</td>
              <td data-testid="OperationTehPage-TableData-WorkHours">
                <input
                  type="text"
                  class="name_input"
                  v-model="operation.name"
                  style="font-size: 16px"
                  @blur="checkNameExistingHandle"
                  data-testid="OperationTehPage-Input-OperationName"
                />
              </td>
              <td
                class="checkeds"
                data-testid="OperationTehPage-TableData-PreparationTime"
              >
                <input
                  type="checkbox"
                  :checked="operation.preTime"
                  v-model="operation.preTime"
                  data-testid="OperationTehPage-Checkbox-PreparationTime"
                />
              </td>
              <td
                class="checkeds"
                data-testid="OperationTehPage-TableData-OtherParams"
              >
                <input
                  type="checkbox"
                  :checked="operation.helperTime"
                  v-model="operation.helperTime"
                  data-testid="OperationTehPage-Checkbox-HelperTime"
                />
              </td>
              <td
                class="checkeds"
                data-testid="OperationTehPage-TableData-MainTime"
              >
                <input
                  type="checkbox"
                  :checked="operation.mainTime"
                  v-model="operation.mainTime"
                  data-testid="OperationTehPage-Checkbox-MainTime"
                />
              </td>
              <td class="checkeds" data-testid="OperationTehPage-TableData-CPU">
                <input
                  type="checkbox"
                  :checked="operation.cpu"
                  v-model="operation.cpu"
                  data-testid="OperationTehPage-Checkbox-CPU"
                />
              </td>
              <td
                class="checkeds"
                data-testid="OperationTehPage-TableData-Square"
              >
                <input
                  type="radio"
                  name="square"
                  :checked="operation.square"
                  v-model="operation.square"
                  data-testid="OperationTehPage-Radio-Square"
                />
              </td>
              <td
                class="checkeds"
                data-testid="OperationTehPage-TableData-RadioList"
              >
                <input
                  type="radio"
                  name="list"
                  :checked="operation.list"
                  v-model="operation.list"
                  data-testid="OperationTehPage-Radio-List"
                />
              </td>
              <td
                class="tooltip"
                data-testid="OperationTehPage-TableData-ResponsiblePersons"
              >
                <multiselect
                  :key="operation.id"
                  v-model="operation.users"
                  :options="state.optionsUsers"
                  mode="multiple"
                  :close-on-select="false"
                  @change="console.log"
                  data-testid="OperationTehPage-Multiselect-ResponsiblePersons"
                />
                <p
                  class="tooltiptext"
                  data-testid="OperationTehPage-TableData-Users"
                >
                  {{ returnUsersLogin(operation.users) }}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="OperationTehPage-ButtonControl"
      >
        <button
          class="btn-small btn-add"
          @click="addOperation"
          v-if="!state.isCreate"
          data-testid="OperationTehPage-ButtonControl-AddOperation"
        >
          Добавить
        </button>
        <button
          class="btn-small btn-add"
          @click="saveOperation"
          v-if="state.isCreate"
          data-testid="OperationTehPage-ButtonControl-SaveOperation"
        >
          Создать
        </button>
        <button
          class="btn-small"
          ref="editButtonRef"
          @click="editTO"
          data-testid="OperationTehPage-ButtonControl-Edit"
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="archive"
          data-testid="OperationTehPage-ButtonControl-Archive"
        >
          В архив
        </button>
      </div>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="OperationTehPage-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import { sha256 } from 'js-sha256';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const authStore = useAuthStore();
const state = reactive({
  operations: [],
  isCreate: false,

  selected: null,
  span: null,
  loader: false,
  hashObjet: {},
  optionsUsers: [],

  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'operations', true)
  )
});

const editButtonRef = ref(null);

const addOperation = () => {
  state.operations.push({
    name: '',
    preTime: false,
    helperTime: false,
    mainTime: false,
    cpu: false,
    square: false,
    list: false,
    users: []
  });
  state.isCreate = true;
};

const checkNameExistingHandle = async (): Promise<boolean> => {
  if (!state.selected?.name) return;
  state.loader = true;
  const hash = sha256(state.selected?.name);
  let operationWithSameName;

  if (Object.prototype.hasOwnProperty.call(state.hashObjet, hash)) {
    operationWithSameName = state.hashObjet[hash];
  } else {
    operationWithSameName = await operationStore.checkNameExisting({
      name: state.selected?.name
    });
    state.hashObjet[hash] = operationWithSameName;
  }

  state.loader = false;

  if (
    (state.selected?.id !== operationWithSameName || !state.selected?.id) &&
    operationWithSameName
  ) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
};

const saveOperation = async () => {
  const lastOperation = state.operations.at(-1);

  if (lastOperation?.name?.length < 2) {
    showMessage('', 'Наименование должно быть длинее двух символов.', 'w');
    return;
  }

  const unique = await checkNameExistingHandle();

  if (!unique) return;

  operationStore.createTypeOperation(lastOperation);
  state.operations.splice(lastOperation, 1);
  state.isCreate = false;
};

const selectedF = (to, e) => {
  state.selected = to;

  state.span = eSelectSpan(state.span, e);
  if (state.selected.id) {
    editButtonRef.value.classList.add('btn-add');
    editButtonRef.value.innerText =
      ' Редактировать операцию ' + state.selected.name;
  }
};

const returnUsersLogin = users => {
  let str = '\n';
  if (!users?.length) return str;
  users.forEach(el => {
    for (const item of state.optionsUsers) {
      if (el == item.value) str += `\n\t${item.label}, `;
    }
  });
  return str;
};

const archive = () => {
  if (!state.selected?.id) return 0;

  operationStore.deleteTypeOperation(state.selected.id);
  state.operations = state.operations.filter(op => op.id != state.selected.id);
};

const editTO = async () => {
  if (!state.selected?.id) return showMessage('', 'Выберите операцию.', 'w');
  if (state.selected?.name?.length < 2)
    return showMessage(
      '',
      'Наименование должно быть длинее двух символов.',
      'w'
    );

  const unique = await checkNameExistingHandle();

  if (!unique) return;

  state.loader = true;
  await operationStore.updateTypeOperation(state.selected);
  state.loader = false;

  editButtonRef.value.classList.remove('btn-add');
  editButtonRef.value.innerText = ' Редактировать';
};

onMounted(async () => {
  state.loader = true;
  await operationStore.getAllTypeOperations();
  await usersStore.getAllUsers({
    light: true,
    checkedCaсhе: false,
    includeRole: true
  });
  if (state.getTypeOperations) state.operations = state.getTypeOperations;

  for (const el of state.operations) {
    el.users = el.users.map(user => user.id);
  }

  state.getUsers.forEach(element => {
    state.optionsUsers.push({
      value: element.id,
      label: `${element.tabel + ' ' + element.login + ' ' + element?.role?.name}`
    });
  });

  state.loader = false;
});
</script>

<style scoped>
input {
  width: 22px;
  height: 22px;
}
.checkeds {
  text-align: center;
}
.name_input {
  width: 96%;
}

.tooltiptext {
  top: 60px;
}
</style>
