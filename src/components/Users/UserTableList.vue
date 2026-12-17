<template>
  <YTable
    class="user-table-list table-yui-kit"
    data-testid="UserTableList-Table"
    :is-error="state.isFetchError"
    @error-handler="refreshUsersTable"
    @unmount-paginate="handlePaginate"
    @unmount-scroll="callPagination"
  >
    <template #colspan>
      <col style="width: 52px" />
      <col style="width: 120px" />
      <col style="width: 250px" />
      <col style="width: 285px" />
    </template>
    <template #head>
      <YHeadTableRow
        class="table-yui-kit__tr"
        data-testid="UserTableList-Thead-TableRow"
      >
        <YTableTh
          class="table-yui-kit__th colored user-table-list__th user-table-list__checkbox"
          data-testid="UserTableList-Thead-Checkbox"
          data-tour-id="UserTableList-Column-Stolbec1-1"
        >
          <div class="user-table-list__wrapper">
            <YCheckbox
              v-if="!props.getOne"
              data-testid="UserTableList-Thead-InputCheckbox"
              data-tour-id="UserTableList-SelectAll"
              size="small"
              :model-value="state.checkUserList.size === state.getUsers.length"
              @change="checkAll"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_number"
          data-testid="UserTableList-Thead-TabelNumber"
          data-tour-id="UserTableList-Column-TabelnyiNomer-2"
        >
          Табельный номер
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_job-title"
          data-testid="UserTableList-Thead-JobTitle"
          data-tour-id="UserTableList-Column-Dolzhnost-3"
        >
          Должность
        </YTableTh>

        <YTableTh
          class="table-yui-kit__th colored user-table-list__table_job-full-name"
          data-testid="UserTableList-Thead-FullName"
          data-tour-id="UserTableList-Column-Fio-4"
        >
          ФИО
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchStr"
        data-testid="UserTableList-Thead-SearchInput"
        data-tour-id="UserTableList-Filter-PoiskPoInicialamITabelyu-1"
        placeholder="Поиск по инициалам и табелю"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>
    <template #body>
      <YTableRow
        v-for="user in state.getUsers"
        :key="user.id"
        class="table-yui-kit__tr"
        :data-testid="`UserTableList-Tbody-TableRow${user.id}`"
        @click="getCheckUser(user)"
      >
        <YTableTd
          class="table-yui-kit__td user-table-list__td td-flex"
          data-testid="UserTableList-Tbody-Checkbox"
        >
          <div class="user-table-list__wrapper">
            <YCheckbox
              data-testid="UserTableList-Tbody-CheckboxInput"
              size="small"
              :data-tour-id="
                user.id === state.getUsers[0]?.id
                  ? 'UserTableList-SelectUser'
                  : undefined
              "
              :model-value="state.checkUserList.has(user.id)"
              @click.stop
              @update:model-value="() => getCheckUser(user)"
            />
          </div>
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-TabelNumber"
        >
          {{ user.tabel }}
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-JobTitle"
        >
          {{ user.role ? user.role.name : '' }}
        </YTableTd>

        <YTableTd
          class="table-yui-kit__td"
          data-testid="UserTableList-Tbody-FullName"
        >
          {{ user.initial }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
  <Loader v-if="state.loader" data-testid="UserTableList-Loader" />
  <YButton
    v-if="!props.getOne"
    class="modal-list-user__section-button-add"
    data-testid="ModalListUser-Section-AddButton"
    data-tour-id="UserTableList-Button-Dobavit-1"
    size="small"
    :disabled="!state.checkUserList.size"
    @click="returnUsers"
  >
    <YIcon
      data-testid="ModalListUser-AddButton-Icon"
      height="16"
      name="plus16"
      width="16"
    />
    Добавить
  </YButton>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Выбрать сотрудника => Активные пользователи || Архив
 * [DiscoveryConditions]:
 * Кликнул на "Активные пользователи" => "список пользователей"
 */

import { handleScroll } from '@/utils/pagination';
import { onMounted, reactive, watch } from 'vue';
import type {
  IUserTableListProps,
  IUserTableListState
} from '@/components/Users/interfaces/interfaces';
import { IPaginationReturnData, ModelUser } from '@pksep/zod-shared';
import useUsers from '@/api/users';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const props = withDefaults(defineProps<IUserTableListProps>(), {
  isLight: true,
  ids: () => [],
  dataTestid: 'UserTableList'
});
const emits = defineEmits(['unmountSwitchArchive', 'unmountUserToShow']);
const { fetchGetAllUsersPagination } = useUsers();

const state = reactive<IUserTableListState>({
  isArchiveUsers: false,
  loader: false,
  ids: [],
  isCanFetch: true,
  isFetchError: false,
  isPaginating: false,
  isReplaceFetch: true,
  isScrolling: false,
  currentPage: 1,
  searchStr: '',
  getUsers: [],
  usersPaginate: [],
  usersCount: 0,
  checkUserList: new Set<number>(),
  selectUsers: []
});

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.getUsers.forEach(user => state.checkUserList.add(user.id));
  else state.checkUserList.clear();
};

const handleSearch = async (newSearchString: string): Promise<void> => {
  // Сохраняем новую строку поиска и начинаем загрузку с первой страницы.
  state.searchStr = newSearchString;
  state.currentPage = 1;
  state.isReplaceFetch = true;
  state.loader = true;

  try {
    // Выполняем независимый запрос таблицы пользователей.
    await fetchUsersWithPagination();
  } finally {
    // Завершаем loader поиска при любом результате.
    state.loader = false;
  }
};

watch(
  () => props.ids,
  (newValue, oldValue) => {
    if (newValue.length < oldValue.length) {
      state.ids = newValue;

      const filterUsers = state.usersPaginate.filter(item =>
        state.ids.includes(item.id)
      );

      state.selectUsers = filterUsers.filter(item =>
        state.ids.includes(item.id)
      );

      state.getUsers = state.usersPaginate.filter(
        userRef => !state.ids.includes(userRef.id)
      );

      checkAll(false);
    }
  }
);

const getCheckUser = (user: ModelUser): void => {
  if (props.getOne) {
    state.checkUserList.clear();
    state.checkUserList.add(user.id);
    emits('unmountUserToShow', [user]);
  }

  if (state.checkUserList.has(user.id)) {
    state.checkUserList.delete(user.id);
  }
  state.checkUserList.add(user.id);
};

/** Загружает текущую страницу пользователей в локальное состояние таблицы. */
const fetchUsersWithPagination =
  async (): Promise<IPaginationReturnData<ModelUser> | null> => {
    // Сохраняем локальные данные для восстановления после ошибки запроса.
    const previousUsers = state.getUsers;
    const previousPaginatedUsers = state.usersPaginate;
    const previousUsersCount = state.usersCount;
    // Сбрасываем ошибку перед основной или повторной загрузкой таблицы.
    state.isFetchError = false;

    try {
      // Загружаем страницу пользователей напрямую через API.
      const response = await fetchGetAllUsersPagination({
        light: props.isLight,
        searchSring: state.searchStr,
        ban: state.isArchiveUsers,
        page: state.currentPage,
        ids: []
      });

      if (!response) {
        // Пустой ответ отображаем только внутри таблицы пользователей.
        state.isFetchError = true;
        return null;
      }

      if (state.isReplaceFetch) {
        // Для первой страницы и поиска полностью заменяем локальный список.
        state.usersPaginate = [...response.rows];
      } else {
        // При пагинации добавляем только ещё не загруженных пользователей.
        const existingIds = new Set(state.usersPaginate.map(user => user.id));
        state.usersPaginate = state.usersPaginate.concat(
          response.rows.filter(user => !existingIds.has(user.id))
        );
      }

      // Сохраняем количество и строки исключительно в состоянии компонента.
      state.usersCount = response.count;
      state.getUsers = [...state.usersPaginate];
      state.isReplaceFetch = false;

      return response;
    } catch (error) {
      // Восстанавливаем последние успешно загруженные строки и количество.
      state.getUsers = previousUsers;
      state.usersPaginate = previousPaginatedUsers;
      state.usersCount = previousUsersCount;

      // Отменённый запрос не отображаем как ошибку таблицы.
      if (isAbortError(error)) return null;

      // Устанавливаем ошибку только таблицы выбора пользователей.
      state.isFetchError = true;

      if (isClientError(error)) {
        // Показываем сообщение только для клиентской ошибки.
        showMessage('', error.message, 'e');
        return null;
      }

      // Неизвестную ошибку передаём глобальному обработчику.
      throw error;
    } finally {
      // Разрешаем повторную пагинацию или ручной refresh после завершения запроса.
      state.isCanFetch = true;
    }
  };

/** Загружает следующую страницу таблицы пользователей. */
const paginationFetch = async (): Promise<void> => {
  // Не запускаем параллельную пагинацию.
  if (state.isCanFetch === false) return;

  state.isCanFetch = false;
  state.currentPage++;
  state.isReplaceFetch = false;
  state.isPaginating = true;

  try {
    // Выполняем запрос следующей страницы.
    await fetchUsersWithPagination();
  } finally {
    // Завершаем состояние пагинации при любом результате.
    state.isPaginating = false;
  }
};

/** Повторяет точный запрос, завершившийся ошибкой таблицы. */
const refreshUsersTable = async (): Promise<void> => {
  // Запоминаем, была ли таблица пустой до повторной загрузки.
  const isInitialFetch = state.usersPaginate.length === 0;
  // Показываем loader только внутри блока таблицы.
  state.loader = true;

  try {
    // Повторяем запрос с текущей страницей, поиском и режимом замены.
    const response = await fetchUsersWithPagination();

    if (response && isInitialFetch) {
      // После успешного initial-refresh восстанавливаем входной выбор.
      syncSelectedUsersFromProps();
    }
  } finally {
    // Завершаем loader ручного обновления.
    state.loader = false;
  }
};

const handlePaginate = (isCanPaginate: boolean): void => {
  if (isCanPaginate) {
    paginationFetch();
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.usersCount,
    itemsLength: state.usersPaginate.length,
    state: state,
    scrollElement: '.user-table-list .scroll-wrapper__slot'
  });
};

const filterUsers = (): void => {
  if (props.getOne) {
    state.selectUsers = state.getUsers
      .slice(0)
      .filter(user => state.checkUserList.has(user.id));
  } else {
    state.selectUsers = state.selectUsers.concat(
      state.getUsers
        .slice(0)
        .filter(
          user =>
            state.checkUserList.has(user.id) &&
            state.selectUsers.findIndex(
              addedUser => addedUser.id === user.id
            ) === -1
        )
    );
    const selectUserIds = state.selectUsers.map(user => user.id);

    state.getUsers = state.getUsers.filter(
      user =>
        !(state.checkUserList.has(user.id) || selectUserIds.includes(user.id))
    );
  }

  state.checkUserList.clear();
};

const returnUsers = (): void => {
  filterUsers();
  emits('unmountUserToShow', state.selectUsers);
};

/** Восстанавливает выбранных пользователей из входных идентификаторов. */
const syncSelectedUsersFromProps = (): void => {
  // Сохраняем входные идентификаторы в локальном состоянии.
  state.ids = [...(props.ids || [])];

  if (!state.ids.length) return;

  // Отмечаем переданные строки и переносим их в выбранный список.
  state.ids.forEach(state.checkUserList.add, state.checkUserList);
  filterUsers();
};

onMounted(async () => {
  // Инициализируем локальную пагинацию первой страницей.
  state.loader = true;
  state.currentPage = 1;
  state.isReplaceFetch = true;

  try {
    // Загружаем таблицу напрямую через API.
    const response = await fetchUsersWithPagination();

    if (response) {
      // После успешной загрузки восстанавливаем входной выбор.
      syncSelectedUsersFromProps();
    }
  } finally {
    // Завершаем initial-loader при любом результате.
    state.loader = false;
  }
});
</script>
<style scoped>
td.table-yui-kit__td {
  height: 40px;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  table-layout: fixed;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
  & td.table-yui-kit__td {
    &:first-child {
      user-select: none;
    }
    &:not(:first-child) {
      text-align: left;
    }
  }
}

table.table-yui-kit td.table-yui-kit__td.user-table-list__td {
  padding: 0;
}

table.table-yui-kit th.table-yui-kit__th {
  padding-block: 15.5px;
}

.modal-list-user__section-button-add {
  justify-self: end;
}

.table-yui-kit {
  max-height: calc(100vh - 380px);

  & th {
    height: 66px;
    font-size: 14px;
  }

  & .td-flex {
    display: flex;
    justify-content: center;
  }
}

.user-table-list__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
