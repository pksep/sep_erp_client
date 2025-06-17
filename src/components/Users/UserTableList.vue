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
                :model-value="
                  state.checkUserList.size === state.getUsers.length
                "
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
            <td
              colspan="4"
              class="table-yui-kit__td table-yui-kit__td-search"
              data-testid="UserTableList-Thead-Search"
            >
              <YSearch
                placeholder="Поиск по инициалам и табелю"
                v-model="state.searchStr"
                data-testid="UserTableList-Thead-SearchInput"
                show-history
                @enter="handleSearch"
                @choosed="handleSearch"
              />
            </td>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody" data-testid="UserTableList-Tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="user in state.getUsers"
            :key="user.id"
            :data-testid="`UserTableList-Tbody-TableRow${user.id}`"
            @click="getCheckUser(user)"
          >
            <td
              class="table-yui-kit__td user-table-list__td"
              data-testid="UserTableList-Tbody-Checkbox"
            >
              <YCheckbox
                size="small"
                data-testid="UserTableList-Tbody-CheckboxInput"
                :model-value="state.checkUserList.has(user.id)"
                @update:model-value="() => getCheckUser(user)"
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
    v-if="!props.getOne"
    size="small"
    class="modal-list-user__section-button-add"
    @click="returnUsers"
    :disabled="!state.checkUserList.size"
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
import { ModelUser } from '@sep-erp-server/zod-shared';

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
  checkUserList: new Set(),
  selectUsers: []
});

const tableScrollRef = useTemplateRef('tableScrollElement');

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) state.getUsers.forEach(user => state.checkUserList.add(user.id));
  else state.checkUserList.clear();
};

const handleSearch = async (newSearchString: string): Promise<void> => {
  state.searchStr = newSearchString;
  state.currentPage = 1;
  usersStore.clearUsersFromPagination();
  await fetchUsersWithPagination();
};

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

      state.getUsers = state.getUsersPaginate.filter(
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
  callPaginationInstance();
};

onMounted(async () => {
  state.loader = true;
  usersStore.clearUsersFromPagination();
  state.currentPage = 1;

  await fetchUsersWithPagination();
  if (props.ids?.length) {
    props.ids.forEach(state.checkUserList.add, state.checkUserList);
    filterUsers();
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

tr.table-yui-kit__tr-search {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e0e0e0;
  }
}

.modal-list-user__section-button-add {
  justify-self: end;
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
