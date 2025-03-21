<template>
  <YTable
    class="user-table-list-new"
    @unmount-scroll="callPagination"
    is-show-vertical-scroll
  >
    <template #head>
      <YHeadTableRow class="user-table-list-new__head-row">
        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.tabel') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.jobTitle') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.remote') }}
        </YTableTh>

        <YTableTh class="user-table-list-new__th user-table-list-new__cell">
          {{ $t('staff.table.headers.fullName') }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch v-model="searchStr" class="user-table-list-new__search" />
    </template>

    <template #body>
      <YTableRow
        v-for="user in users"
        :key="user.id"
        class="user-table-list-new__row"
      >
        <YTableTd class="user-table-list-new__td" user-table-list-new__cell>
          {{ user.tabel }}
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          role
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          todo: передать с сервера
        </YTableTd>

        <YTableTd class="user-table-list-new__td user-table-list-new__cell">
          {{ user.initial }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
  <Loader v-if="loader" data-testid="UserTableList-Loader" />
</template>

<script setup lang="ts">
import { IUserTableListNewProps } from '@/components/Users/interfaces/interfaces';
import { IFullUser, IPaginationUsers, IUser } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/utils/pagination';
import { storeToRefs } from 'pinia';
import { onMounted, ref, watch } from 'vue';

defineOptions({
  name: 'UserTableListNew'
});

const usersStore = useUsersStore();
const props = withDefaults(defineProps<IUserTableListNewProps>(), {
  isLight: true,
  dataTestid: 'UserTableList'
});

const loader = ref<boolean>(false);
const ids = ref<number[]>([]);
const { getUsersPaginate, getUserBan, getUsersCount } = storeToRefs(usersStore);
const currentPage = ref<number>(1);
const users = ref<IUser[] | IFullUser[]>([]);
const searchStr = ref<string>('');
const selectUser = ref<IUser | null>(null);
const state = ref<{
  isScrolling: boolean;
  isArchiveUsers: boolean;
}>({
  isScrolling: false,
  isArchiveUsers: false
});

watch(
  () => searchStr.value,
  async newSearchString => {
    searchStr.value = newSearchString;
    currentPage.value = 1;
    usersStore.clearUsersFromPagination();
    await fetchUsersWithPagination();
  }
);

const fetchUsersWithPagination = async (): Promise<void> => {
  const res = await usersStore.getAllUsersPagination({
    light: props.isLight,
    searchSring: searchStr.value,
    ban: state.value.isArchiveUsers,
    page: currentPage.value,
    ids: []
  });

  users.value = res.rows;
};

const paginationFetch = async (): Promise<void> => {
  currentPage.value++;
  await fetchUsersWithPagination();
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: getUsersCount.value,
    allFilesLength: getUsersPaginate.value.length,
    state: state,
    scrollElement: '.user-table-list__scroll-table',
    el: document
  });
};

onMounted(async () => {
  loader.value = true;
  await fetchUsersWithPagination();

  loader.value = false;
});
</script>

<style scoped>
.user-table-list-new {
}
.user-table-list-new__head-row {
}

.user-table-list-new__th {
}

.user-table-list-new__cell:first-child {
  min-width: 112px;
  width: 14.893617021%;
}

.user-table-list-new__cell:nth-child(2) {
  min-width: 190px;
  width: 25.265957447%;
}

.user-table-list-new__cell:nth-child(3) {
  min-width: 190px;
  width: 25.265957447%;
}

.user-table-list-new__cell:nth-child(4) {
  min-width: 260px;
  width: 34.574468085%;
}

.user-table-list-new__search {
}

.user-table-list-new__row {
}

.user-table-list-new__td {
}
</style>
