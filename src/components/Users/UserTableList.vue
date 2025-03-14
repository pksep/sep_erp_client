<template>
  <div :data-testid="props.dataTestid">
    <div class="type-issue" data-testid="UserTableList-typeIssue">
      <span
        @click="switchIsArchiveUsersHandle"
        data-testid="UserTableList-span"
        >{{
          state.isArchiveUsers
            ? 'Архив: ' + state.getUsersCount
            : 'Активные пользователи: ' + state.getUsersCount
        }}</span
      >
    </div>
    <div
      class="scroll-table"
      style="height: 450px"
      ref="scrollTable"
      data-testid="UserTableList-scrollTable"
    >
      <table data-testid="UserTableList-table">
        <thead data-testid="UserTableList-thead">
          <tr data-testid="UserTableList-tr-1">
            <th data-testid="UserTableList-th-PersonnelNumber">
              Табельный номер
            </th>
            <th data-testid="UserTableList-th-Position">Должность</th>
            <th style="width: 300px" data-testid="UserTableList-th-Initials">
              Инициалы
            </th>
          </tr>
          <tr data-testid="UserTableList-TableRow2-SearchRow">
            <td colspan="3" data-testid="UserTableList-TableData-Search">
              <Search
                :placeholder="'Поиск по Инициалам и Табелю'"
                @unmount="keySearch"
                data-testid="UserTableList-Search"
              />
            </td>
          </tr>
        </thead>
        <tbody data-testid="UserTableList-tbody">
          <tr
            class="td-row"
            v-for="user in state.getUsersPaginate"
            :key="user"
            @click="
              e =>
                getUsersAllFolder(user, (e.target as HTMLElement).parentElement)
            "
            :data-testid="`UserTableList-tr-user-${user.tabel}`"
          >
            <td class="tabel-td" data-testid="UserTableList-td-PersonnelNumber">
              {{ user.tabel }}
            </td>
            <td data-testid="UserTableList-td-Position">
              {{ user.role ? user.role.name : '' }}
            </td>
            <td class="center_align" data-testid="UserTableList-td-Initials">
              {{ user.initial }}
            </td>
          </tr>
          <tr class="td-row" data-testid="UserTableList-tr-Spacer">
            <td style="height: 10px" data-testid="UserTableList-td"></td>
            <td></td>
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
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

import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useUsersStore } from '@/stores/users';
import { IUserTableListProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IUserTableListProps>(), {
  isLight: true,
  ids: () => []
});
const emits = defineEmits(['unmount_switch_archive', 'unmount_user_to_show']);

const state = reactive({
  isArchiveUsers: false,
  loader: false,
  //для пагинации
  isScrolling: false,
  currentPage: 1,
  searchStr: '',
  span: null,
  getUsersPaginate: computed(() => usersStore.getUsersPaginate),
  getUserBan: computed(() => usersStore.getUserBan),
  getUsersCount: computed(() => usersStore.getUsersCount)
});

const scrollTable = ref(null);

const switchIsArchiveUsersHandle = async () => {
  state.loader = true;
  state.searchStr = '';
  state.currentPage = 1;
  usersStore.clearUsersFromPagination();
  state.isArchiveUsers = !state.isArchiveUsers;
  emits('unmount_switch_archive', state.isArchiveUsers);
  await fetchUsersWithPagination();
  state.loader = false;
};
const keySearch = async str => {
  state.loader = true;
  state.searchStr = str;
  state.currentPage = 1;
  usersStore.clearUsersFromPagination();
  await fetchUsersWithPagination();
  state.loader = false;
};
const getUsersAllFolder = async (user, e = null) => {
  state.loader = true;
  state.span = eSelectSpan(state.span, e);
  const res = await usersStore.getUserById(user.id);
  if (res) emits('unmount_user_to_show', user);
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
    scrollElement: '.scroll-table',
    el: document
  });
};

onMounted(async () => {
  state.loader = true;
  const res = await fetchUsersWithPagination();
  if (res?.rows?.length) {
    const user = await usersStore.getUserById(res.rows[0].id);
    emits('unmount_user_to_show', user);
  }
  if (scrollTable.value) {
    scrollTable.value.addEventListener('scroll', callPagination);
  }
  state.loader = false;
});
onUnmounted(() => {
  if (scrollTable.value) {
    scrollTable.value.removeEventListener('scroll', callPagination);
  }
});
</script>
<style scoped></style>
