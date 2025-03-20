<template>
  <BasePage class="main-dive operation-teh-page">
    <template #title>
      {{ $tt('views.settings.technologicalProcessOperations') }}
    </template>

    <template #default>
      <div class="operation-teh-page__content">
        <YTable
          class="operation-teh-page__table"
          :is-show-vertical-scroll="true"
        >
          <template #head>
            <YHeadTableRow class="operation-teh-page__head-row">
              <YTableTh class="operation-teh-page__th" rowspan="2">№</YTableTh>

              <YTableTh class="operation-teh-page__th" rowspan="2">
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.nameOperation'
                  )
                }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th" colspan="3">
                {{
                  $tt('technologicalProcessOperations.table.headers.accounting')
                }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th" colspan="4">
                {{ $tt('technologicalProcessOperations.table.headers.others') }}
              </YTableTh>
            </YHeadTableRow>

            <YHeadTableRow class="operation-teh-page__head-row">
              <YTableTh class="operation-teh-page__th">
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.preparatory'
                  )
                }}</YTableTh
              >

              <YTableTh class="operation-teh-page__th">
                {{
                  $tt('technologicalProcessOperations.table.headers.auxiliary')
                }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th">
                {{ $tt('technologicalProcessOperations.table.headers.main') }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th">
                {{ $tt('technologicalProcessOperations.table.headers.CHPU') }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th">
                {{
                  $tt('technologicalProcessOperations.table.headers.cutCicrle')
                }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th">
                {{
                  $tt('technologicalProcessOperations.table.headers.cutList')
                }}
              </YTableTh>

              <YTableTh class="operation-teh-page__th">
                {{
                  $tt(
                    'technologicalProcessOperations.table.headers.responsible'
                  )
                }}
              </YTableTh>
            </YHeadTableRow>
          </template>

          <template #body>
            <YTableRow
              v-for="(operation, idx) in state.operations"
              :key="idx"
              class="operation-teh-page__row"
            >
              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  {{ idx + 1 }}
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                {{ operation.name }}
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YCheckbox v-model="operation.preTime" disabled />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YCheckbox v-model="operation.preTime" disabled />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YCheckbox v-model="operation.preTime" disabled />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YCheckbox v-model="operation.preTime" disabled />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YRadio
                    v-model="operation.square"
                    :name="`patametr-${operation.name}`"
                    disabled
                  />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__td-wrapper">
                  <YRadio
                    v-model="operation.list"
                    :name="`patametr-${operation.name}`"
                    disabled
                  />
                </div>
              </YTableTd>

              <YTableTd class="operation-teh-page__td">
                <div class="operation-teh-page__badges">
                  <YBadges
                    v-for="(login, idx) in returnUsersLogin(operation.users)"
                    :key="idx"
                    :text="login"
                    type="blue"
                    disabled
                  />
                </div>
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>

        <div class="operation-teh-page__buttons">
          <YButton class="operation-teh-page__button">
            <template #left-icon>
              <YIcon name="plus" size="small" :width="16" :height="16" />
            </template>

            <template #default>Создать</template>
          </YButton>

          <YButton class="operation-teh-page__button">
            <template #left-icon>
              <YIcon name="editing" size="small" :width="16" :height="16" />
            </template>

            <template #default>Редактировать</template>
          </YButton>

          <YButton class="operation-teh-page__button">
            <template #left-icon>
              <YIcon name="archive" size="small" :width="16" :height="16" />
            </template>

            <template #default>Архив</template>
          </YButton>
        </div>
      </div>
      <!-- <div class="cont">
        <div class="cont scroll-table scrolls-type-490">
          <table class="type-table" v-if="!state.loader">
            <thead>
              <tr>
                <th rowspan="2" scope="rowgroup">№</th>
                <th rowspan="2" scope="rowgroup">Наименование операции</th>
                <th colspan="3" scope="colgroup">
                  Учет выработки сотрудником в нормо-часах
                </th>
                <th colspan="4" scope="colgroup">Прочие параметры</th>
              </tr>
              <tr>
                <th>Подготовительное</th>
                <th>Вспомогательное</th>
                <th>Основное</th>
                <th>С ЧПУ</th>
                <th>Резка круга / профиля</th>
                <th>Листовая резка</th>
                <th width="400px">Ответственные лица</th>
              </tr>
            </thead>
            <tbody>
              <tr></tr>
              <tr
                class="td-row"
                v-for="(operation, inx) in state.operations"
                :key="operation"
                @click="
                  e =>
                    selectedF(
                      operation,
                      (e.target as HTMLElement).parentElement
                    )
                "
              >
                <td>{{ inx + 1 }}</td>
                <td>
                  <input
                    type="text"
                    class="name_input"
                    v-model="operation.name"
                    style="font-size: 16px"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="checkbox"
                    :checked="operation.preTime"
                    v-model="operation.preTime"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="checkbox"
                    :checked="operation.helperTime"
                    v-model="operation.helperTime"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="checkbox"
                    :checked="operation.mainTime"
                    v-model="operation.mainTime"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="checkbox"
                    :checked="operation.cpu"
                    v-model="operation.cpu"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="radio"
                    name="square"
                    :checked="operation.square"
                    v-model="operation.square"
                  />
                </td>
                <td class="checkeds">
                  <input
                    type="radio"
                    name="list"
                    :checked="operation.list"
                    v-model="operation.list"
                  />
                </td>
                <td class="tooltip">
                  <multiselect
                    :key="operation.id"
                    v-model="operation.users"
                    :options="state.optionsUsers"
                    mode="multiple"
                    :close-on-select="false"
                    @change="console.log"
                  />
                  <p class="tooltiptext">
                    {{ returnUsersLogin(operation.users) }}
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="btn-control" v-if="state.hasAcess">
          <button
            class="btn-small btn-add"
            @click="addOperation"
            v-if="!state.isCreate"
          >
            Добавить
          </button>
          <button
            class="btn-small btn-add"
            @click="saveOperation"
            v-if="state.isCreate"
          >
            Создать
          </button>
          <button class="btn-small" ref="editButtonRef" @click="editTO">
            Редактировать
          </button>
          <button class="btn-small" @click="deleteTO">Удалить</button>
        </div>
      </div> -->
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, ref, toRaw } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useOperationStore } from '@/stores/operation';
import { useUsersStore } from '@/stores/users';
import BasePage from '@/components/BasePage/BasePage.vue';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const authStore = useAuthStore();
const state = reactive({
  operations: [],
  isCreate: false,

  selected: null,
  span: null,
  loader: false,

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

const saveOperation = () => {
  const lastOperation = state.operations.at(-1);

  if (lastOperation?.name?.length < 2) return 0;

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
  // let str = '\n';
  // if (!users?.length) return str;

  const cloned = structuredClone(toRaw(state.getUsers));
  const names = cloned
    .filter(item => users.includes(item.id))
    .map(item => item.login);
  // users.forEach(el => {
  //   for (const item of state.optionsUsers) {
  //     if (el == item.value) str += `\n\t${item.label}, `;
  //   }
  // });
  return names;
};

const deleteTO = () => {
  if (!state.selected?.id) return 0;

  operationStore.deleteTypeOperation(state.selected.id);
  state.operations = state.operations.filter(op => op.id != state.selected.id);
};

const editTO = () => {
  if (!state.selected?.id) return 0;

  operationStore.updateTypeOperation(state.selected);
  editButtonRef.value.classList.remove('btn-add');
  editButtonRef.value.innerText = ' Редактировать';
};

onMounted(async () => {
  state.loader = true;
  await operationStore.getAllTypeOperations();
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  if (state.getTypeOperations) state.operations = state.getTypeOperations;

  for (const el of state.operations) {
    el.users = el.users.map(user => user.id);
  }

  state.getUsers.forEach(element => {
    state.optionsUsers.push({
      value: element.id,
      label: `${element.tabel + ' ' + element.login + ' ' + element.role?.name}`
    });
  });

  state.loader = false;
});
</script>

<style scoped>
.operation-teh-page {
  --base-page-font-size: 16px;
  --table-body-max-height: 50vh;
}

.operation-teh-page__table {
  padding: 12px;
  padding-right: 3px;
}

.operation-teh-page__head-row {
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th:nth-child(1),
.operation-teh-page__head-row:nth-child(1)
  .operation-teh-page__th:nth-child(2) {
  border-bottom: 1px solid var(--border-grey);
}

:deep(.operation-teh-page__table .table__header) {
  display: block;
  min-width: fit-content;
  width: 100%;
  border-radius: 0;
  border-top-left-radius: var(--border-radius);
  border-top-right-radius: var(--border-radius);
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th {
  color: var(--blue1);
  --th-horizontal-padding: 7px;
  line-height: 100%;
}
.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:first-child {
  border-left: 1px solid var(--border-grey);
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th:nth-child(1),
.operation-teh-page__td:nth-child(1) {
  min-width: 68px;
  width: 4.169221337%;
}

.operation-teh-page__head-row:nth-child(1) .operation-teh-page__th:nth-child(2),
.operation-teh-page__td:nth-child(2) {
  min-width: 696px;
  width: 42.918454936%;
}

@media (max-width: 1925px) {
  .operation-teh-page__td:nth-child(2) {
    width: 43.918454936%;
  }
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(1),
.operation-teh-page__td:nth-child(3) {
  min-width: 153px;
  width: 9.380748007%;
}

@media (max-width: 1925px) {
  .operation-teh-page__td:nth-child(3) {
    width: 9.680748007%;
  }
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(2),
.operation-teh-page__td:nth-child(4) {
  min-width: 143px;
  width: 8.767627223%;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(3),
.operation-teh-page__td:nth-child(5) {
  min-width: 86px;
  width: 5.272838749%;
}

@media (max-width: 1925px) {
  .operation-teh-page__td:nth-child(5) {
    width: 5.372838749%;
  }
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(4),
.operation-teh-page__td:nth-child(6) {
  min-width: 70px;
  width: 4.291845494%;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(5),
.operation-teh-page__td:nth-child(7) {
  min-width: 106px;
  width: 6.499080319%;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(6),
.operation-teh-page__td:nth-child(8) {
  min-width: 85px;
  width: 5.211526671%;
}

.operation-teh-page__head-row:nth-child(2) .operation-teh-page__th:nth-child(7),
.operation-teh-page__td:nth-child(9) {
  min-width: 220px;
  width: 13.488657265%;
}

:deep(.operation-teh-page__table .table__table) {
  /* table-layout: auto; */
}

.operation-teh-page__th {
}

.operation-teh-page__row {
}

.operation-teh-page__td {
  line-height: 1em;
  --td-vertical-padding: 7.5px;
}

.operation-teh-page__content {
  display: flex;
  flex-direction: column;
}

.operation-teh-page__td-wrapper {
  display: flex;
  justify-content: center;
}

.operation-teh-page__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.operation-teh-page__buttons {
  display: flex;
  gap: 10px;
}
</style>
