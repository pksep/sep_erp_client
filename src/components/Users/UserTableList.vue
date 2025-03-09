<template>
  <div class="user-table-list" data-testid="UserTableList">
    <div
      class="table-yui-kit__border user-table-list__scroll-table"
      @scroll="callPagination"
      data-testid="UserTableList-ScrollTable"
    >
      <table class="table-yui-kit">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="10%">
              <YCheckbox />
            </th>
            <th class="table-yui-kit__th colored" width="20%">
              Табельный номер
            </th>
            <th class="table-yui-kit__th colored" width="35%">Должность</th>
            <th class="table-yui-kit__th colored" width="35%">ФИО</th>
          </tr>
          <tr class="table-yui-kit__tr">
            <td colspan="4" class="table-yui-kit__td">
              <YSearch
                :placeholder="'Поиск по инициалам и Табелю'"
                v-model="state.searchStr"
              />
            </td>
          </tr>
        </thead>
        <tbody class="table-yui-kit__tbody">
          <tr
            class="table-yui-kit__tr"
            v-for="user in state.getUsersPaginate"
            :key="user"
            @click="getUsersAllFolder(user)"
          >
            <td class="table-yui-kit__td">{{ user.tabel }}</td>
            <td class="table-yui-kit__td">
              {{ user.role ? user.role.name : '' }}
            </td>
            <td class="table-yui-kit__td">
              {{ user.initial }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Выбрать сотрудника => Активные пользователи || Архив
 * [DiscoveryConditions]:
 * Кликнул на "Активные пользователи" => "список пользователей"
 */

// import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { IUserTableListProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IUserTableListProps>(), {
  isLight: true,
  ids: () => []
});
const emits = defineEmits(['unmountSwitchArchive', 'unmountUserToShow']);

const state = reactive({
  isArchiveUsers: false,
  loader: false,
  //для пагинации
  isScrolling: false,
  currentPage: 0,
  searchStr: '',
  span: null,
  getUsersPaginate: computed(() => usersStore.getUsersPaginate),
  getUserBan: computed(() => usersStore.getUserBan),
  getUsersCount: computed(() => usersStore.getUsersCount)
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

watch(
  () => state.searchStr,
  async newSearchString => {
    state.searchStr = newSearchString;
    state.currentPage = 0;
    usersStore.clearUsersFromPagination();
    await fetchUsersWithPagination();
  }
);

const getUsersAllFolder = async (user, e = null) => {
  state.loader = true;
  // state.span = eSelectSpan(state.span, e);
  const res = await usersStore.getUserById(user.id);
  if (res) emits('unmountUserToShow', user);
  state.loader = false;
};

const fetchUsersWithPagination = async () => {
  const res = await usersStore.getAllUsersPagination({
    light: props.isLight,
    searchSring: state.searchStr,
    ban: state.isArchiveUsers,
    page: state.currentPage,
    ids: props.ids
  });

  return res;
};

const paginationFetch = async () => {
  state.currentPage++;
  const res = await fetchUsersWithPagination();
  return res;
};

const callPagination = event => {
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

onMounted(async () => {
  state.loader = true;
  const res = await fetchUsersWithPagination();
  console.log('res', res);
  if (res?.rows?.length) {
    const user = await usersStore.getUserById(res.rows[0].id);
    emits('unmountUserToShow', user);
  }
  state.loader = false;
});
</script>
<style scoped>
.user-table-list {
  background: var(--blue15);
  padding: 15px;
  border-radius: 5px;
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
</style>
