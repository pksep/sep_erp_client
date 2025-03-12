<template>
  <div class="user-table-list" :data-testid="props.dataTestid">
    <div
      class="table-yui-kit__border user-table-list__scroll-table"
      @scroll="callPagination"
      data-testid="UserTableList-ScrollTable"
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
              class="table-yui-kit__th colored"
              data-testid="UserTableList-Thead-Checkbox"
              width="10%"
            >
              <YCheckbox
                size="small"
                @change="checkAll"
                data-testid="UserTableList-Thead-InputCheckbox"
                :modelValue="getCheckAll(Object.values(state.checked))"
              />
            </th>
            <th
              class="table-yui-kit__th colored"
              width="20%"
              data-testid="UserTableList-Thead-TabelNumber"
            >
              Табельный номер
            </th>
            <th
              class="table-yui-kit__th colored"
              width="35%"
              data-testid="UserTableList-Thead-JobTitle"
            >
              Должность
            </th>
            <th
              class="table-yui-kit__th colored"
              width="35%"
              data-testid="UserTableList-Thead-FullName"
            >
              ФИО
            </th>
          </tr>
          <tr
            class="table-yui-kit__tr"
            data-testid="UserTableList-Thead-SearchRow"
          >
            <td
              colspan="4"
              class="table-yui-kit__td-search"
              data-testid="UserTableList-Thead-Search"
            >
              <YSearch
                placeholder="Поиск по инициалам и Табелю"
                v-model="state.searchStr"
                data-testid="UserTableList-Thead-SearchInput"
              />
            </td>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody" data-testid="UserTableList-Tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="user in state.getUsersPaginate"
            :key="user.id"
            :data-testid="`UserTableList-Tbody-TableRow${user.id}`"
          >
            <td
              class="table-yui-kit__td"
              data-testid="UserTableList-Tbody-Checkbox"
            >
              <YCheckbox
                v-model="state.checked[user.id]"
                size="small"
                @change="val => getCheckUser(val, user)"
                data-testid="UserTableList-Tbody-CheckboxInput"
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
    <YButton
      size="small"
      class="modal-list-user__section-button-add"
      @click="returnUsers"
      :disabled="!Object.values(state.checked).includes(true)"
      data-testid="ModalListUser-Section-AddButton"
    >
      <template #left-icon>
        <YIcon
          name="plus"
          width="16"
          height="16"
          data-testid="ModalListUser-AddButton-Icon"
        />
      </template>
      Добавить
    </YButton>
    <Loader v-if="state.loader" data-testid="UserTableList-Loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Выбрать сотрудника => Активные пользователи || Архив
 * [DiscoveryConditions]:
 * Кликнул на "Активные пользователи" => "список пользователей"
 */

import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, watch } from 'vue';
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
  getUsersPaginate: computed(() => usersStore.getUsersPaginate),
  getUserBan: computed(() => usersStore.getUserBan),
  getUsersCount: computed(() => usersStore.getUsersCount),
  checked: {},
  selectUsers: []
});

// const switchIsArchiveUsersHandle = async () => {
//   state.loader = true;
//   state.searchStr = '';
//   state.currentPage = 0;
//   usersStore.clearUsersFromPagination();
//   state.isArchiveUsers = !state.isArchiveUsers;
//   emits('unmount_switch_archive', state.isArchiveUsers);
//   await fetchUsersWithPagination();
//   state.loader = false;
// };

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

const getCheckUser = (val: boolean, user): void => {
  state.checked[user.id] = val;
  const itemParent = !state.selectUsers.some(
    userItem => userItem.id === user.id
  );
  if (itemParent) {
    if (state.checked[user.id]) {
      state.selectUsers = [
        ...state.selectUsers,
        {
          id: user.id,
          tabel: user.tabel,
          login: user.login
        }
      ];
    } else {
      // state.selectUsers = [
      //   ...state.selectUsers.filter(userItem => userItem.id === user.id)
      // ];
    }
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

  return res;
};

const paginationFetch = async (): Promise<any> => {
  state.currentPage++;
  const res = await fetchUsersWithPagination();
  return res;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getUsersCount,
    allFilesLength: state.getUsersPaginate.length,
    state: state,
    scrollElement: '.user-table-list__scroll-table',
    el: document
  });
};

watch(
  () => props.ids,
  newValue => {
    state.ids.map(id => {
      if (new Set(newValue).has(id)) {
        state.checked[id] = true;
      } else {
        state.selectUsers = [
          ...state.selectUsers.filter(userItem => userItem.id === id)
        ];
        state.checked[id] = false;
      }
    });
  }
);

const returnUsers = (): void => {
  emits('unmountUserToShow', state.selectUsers);
};

onMounted(async () => {
  state.loader = true;
  const res = await fetchUsersWithPagination();

  if (res?.rows?.length) {
    for (const userRes of res?.rows) {
      state.checked[userRes.id] = false;
    }
    if (props.ids) {
      state.ids = props.ids;
      state.ids.map(id => (state.checked[id] = true));
      // state.selectUsers = state.selectUsers.filter(
      //   item => item.id === state.ids.find(id => id)
      // );
    }
  }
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
  height: 50vh;
  overflow-y: auto;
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
}

input {
  padding: 0;
}

.modal-list-user__section-button-add {
  justify-self: end;
}
</style>
