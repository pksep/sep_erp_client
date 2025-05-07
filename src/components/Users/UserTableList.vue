<template>
  <div class="user-table-list" :data-testid="props.dataTestid">
    <div
      ref="tableScrollElement"
      class="table-yui-kit__border user-table-list__scroll-table"
      data-testid="UserTableList-ScrollTable"
      @scroll="callPagination"
    >
      <table class="table-yui-kit" data-testid="UserTableList-Table">
        <thead
          class="table-yui-kit__thead"
          data-testid="UserTableList-Table-Thead"
        >
          <tr
            class="table-yui-kit__tr"
            data-testid="UserTableList-Thead-TableRow"
          >
            <th
              class="table-yui-kit__th colored user-table-list__th user-table-list__checkbox"
              data-testid="UserTableList-Thead-Checkbox"
            >
              <YCheckbox
                v-if="!props.getOne"
                size="small"
                @change="checkAll"
                data-testid="UserTableList-Thead-InputCheckbox"
                :modelValue="getCheckAll(Object.values(state.checked))"
              />
            </th>
            <th
              class="table-yui-kit__th colored user-table-list__table_number"
              data-testid="UserTableList-Thead-TabelNumber"
            >
              Табельный номер
            </th>
            <th
              class="table-yui-kit__th colored user-table-list__table_job-title"
              data-testid="UserTableList-Thead-JobTitle"
            >
              Должность
            </th>
            <th
              class="table-yui-kit__th colored user-table-list__table_job-full-name"
              data-testid="UserTableList-Thead-FullName"
            >
              ФИО
            </th>
          </tr>
          <tr
            class="table-yui-kit__tr table-yui-kit__tr-search"
            data-testid="UserTableList-Thead-SearchRow"
          >
            <th
              colspan="4"
              class="table-yui-kit__th table-yui-kit__td-search"
              data-testid="UserTableList-Thead-Search"
            >
              <YSearch
                placeholder="Поиск по инициалам и табелю"
                v-model="state.searchStr"
                data-testid="UserTableList-Thead-SearchInput"
                show-history
              />
            </th>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody" data-testid="UserTableList-Tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="user in state.getUsers"
            :key="user.id"
            :data-testid="`UserTableList-Tbody-TableRow${user.id}`"
            @click="getCheckUser(!state.checked[user.id], user)"
          >
            <td
              class="table-yui-kit__td user-table-list__td"
              data-testid="UserTableList-Tbody-Checkbox"
            >
              <YCheckbox
                size="small"
                data-testid="UserTableList-Tbody-CheckboxInput"
                :modelValue="state.checked[user.id]"
                @update:modelValue="val => getCheckUser(val, user)"
                @click.stop
              />
            </td>
            <td
              class="table-yui-kit__td"
              data-testid="UserTableList-Tbody-TabelNumber"
            >
              {{ user.tabel }}
            </td>
            <td
              class="table-yui-kit__td"
              data-testid="UserTableList-Tbody-JobTitle"
            >
              {{ user.role ? user.role.name : '' }}
            </td>
            <td
              class="table-yui-kit__td"
              data-testid="UserTableList-Tbody-FullName"
            >
              {{ user.initial }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
  <Loader v-if="state.loader" data-testid="UserTableList-Loader" />
  <YButton
    size="small"
    class="modal-list-user__section-button-add"
    @click="returnUsers"
    :disabled="!Object.values(state.checked).includes(true)"
    data-testid="ModalListUser-Section-AddButton"
  >
    <YIcon
      name="plus16"
      width="16"
      height="16"
      data-testid="ModalListUser-AddButton-Icon"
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
import {
  computed,
  nextTick,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
import { useUsersStore } from '@/stores/users';
import { IUserTableListProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IUserTableListProps>(), {
  isLight: true,
  ids: () => [],
  dataTestid: 'UserTableList'
});
const emits = defineEmits(['unmountSwitchArchive', 'unmountUserToShow']);

const state = reactive({
  isArchiveUsers: false,
  loader: false,
  ids: [],
  //для пагинации
  isChecked: false,
  isScrolling: false,
  currentPage: 1,
  searchStr: '',
  getUsers: [],
  getUsersPaginate: computed(() => usersStore.getUsersPaginate),
  getUserBan: computed(() => usersStore.getUserBan),
  getUsersCount: computed(() => usersStore.getUsersCount),
  checked: {},
  selectUsers: []
});

const tableScrollRef = useTemplateRef('tableScrollElement');

const getCheckAll = (arr: boolean[]): boolean =>
  arr.length > 0 && arr.every(val => val);

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  Object.keys(state.checked).map(key => (state.checked[key] = val));
};

watch(
  () => state.searchStr,
  async newSearchString => {
    state.searchStr = newSearchString;
    state.currentPage = 1;
    usersStore.clearUsersFromPagination();
    await fetchUsersWithPagination();
  }
);

watch(
  () => props.ids,
  (newValue, oldValue) => {
    if (newValue.length < oldValue.length) {
      state.ids = newValue;

      const filterUsers = state.getUsersPaginate.filter(item =>
        state.ids.includes(item.id)
      );

      state.selectUsers = filterUsers.filter(item =>
        state.ids.includes(item.id)
      );

      checkAll(false);
    }
  }
);

const getCheckUser = (val: boolean, user): void => {
  if (props.getOne) {
    state.checked = Object.keys(state.checked).reduce((acc, key) => {
      acc[key] = false;
      return acc;
    }, {});
  }
  state.checked[user.id] = val;

  const itemParent = !state.selectUsers.some(
    userItem => userItem.id === user.id
  );

  if (state.checked[user.id] && itemParent) {
    state.selectUsers = [
      ...state.selectUsers,
      {
        id: user.id,
        tabel: user.tabel,
        login: user.login,
        initial: user.initial
      }
    ];
    return;
  }
  if (!state.checked[user.id]) {
    state.selectUsers = state.selectUsers.filter(
      userItem => userItem.id !== user.id
    );
    return;
  }
};

const fetchUsersWithPagination = async (): Promise<any> => {
  const res = await usersStore.getAllUsersPagination({
    light: props.isLight,
    searchSring: state.searchStr,
    ban: state.isArchiveUsers,
    page: state.currentPage,
    ids: []
  });

  state.getUsers = [...state.getUsersPaginate];

  return res;
};

const paginationFetch = async (): Promise<any> => {
  state.currentPage++;
  const res = await fetchUsersWithPagination();

  if (res.rows?.length) {
    res.rows?.map(userRes => (state.checked[userRes.id] = false));
  }

  return res;
};

const callPaginationInstance = async (): Promise<void> => {
  if (tableScrollRef.value) {
    nextTick(async () => {
      if (
        tableScrollRef.value.clientHeight >= tableScrollRef.value.scrollHeight
      ) {
        await paginationFetch();
        filterUsers();
      }
    });
  }
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getUsersCount,
    allFilesLength: state.getUsersPaginate.length,
    state: state,
    scrollElement: '.user-table-list__scroll-table'
  });
};

const filterUsers = (): void => {
  const userIds = state.selectUsers.map(user => user.id);
  state.getUsers = state.getUsersPaginate.filter(
    userRef => !userIds.includes(userRef.id)
  );
  state.checked = Object.fromEntries(
    Object.entries(state.checked).map(([key]) => [key, false])
  );
};

const returnUsers = (): void => {
  const userIds = Object.entries(state.checked).map(
    ([key, val]) => val && Number(key)
  );

  const selectUserIds = state.selectUsers.map(user => user.id);

  const paginateItems = state.getUsersPaginate
    .filter(
      userRef =>
        userIds.includes(userRef.id) || selectUserIds.includes(userRef.id)
    )
    .map(userRef => ({
      id: userRef.id,
      tabel: userRef.tabel,
      login: userRef.login,
      initial: userRef.initial
    }));

  state.selectUsers = paginateItems;

  filterUsers();

  emits('unmountUserToShow', state.selectUsers);
  callPaginationInstance();
};

onMounted(async () => {
  state.loader = true;
  usersStore.clearUsersFromPagination();
  state.currentPage = 1;
  const res = await fetchUsersWithPagination();

  if (res.rows?.length) {
    res.rows?.map(userRes => (state.checked[userRes.id] = false));
    if (props.ids.length > 0) {
      state.ids = props.ids;
      state.selectUsers = res?.rows?.filter(item =>
        state.ids.includes(item.id)
      );
      filterUsers();
    }
  }

  await callPaginationInstance();
  state.loader = false;
});
</script>
<style scoped>
.user-table-list {
  background: var(--blue15);
  padding: 15px;
  display: grid;
  gap: 10px;
  border-radius: 5px;
}

.user-table-list__scroll-table {
  height: calc(100vh - 380px);
  overflow: auto;
  background: var(--white);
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

input.checkbox-yui-kit {
  margin-top: 4px;
}

table.table-yui-kit td.table-yui-kit__td.user-table-list__td {
  padding: 0;
}

table.table-yui-kit th.table-yui-kit__th {
  padding-block: 15.5px;
}

table.table-yui-kit
  tbody.table-yui-kit__tbody:has(tr.table-yui-kit__tr:last-child)
  td.table-yui-kit__td {
  border-bottom: 0.5px solid #e0e0e0;
}

input {
  padding: 0;
}

.modal-list-user__section-button-add {
  justify-self: end;
}

.modal-list-user__section-button-add {
  margin-top: -5px;
}

table.table-yui-kit {
  th.user-table-list__checkbox {
    width: 52px;
  }
  th.user-table-list__table_number {
    width: 120px;
  }
  th.user-table-list__table_job-title {
    width: 250px;
  }
  th.user-table-list__table_job-full-name {
    width: 285px;
  }
}
</style>
