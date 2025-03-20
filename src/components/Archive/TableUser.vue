<template>
  <table class="table-base-detal" data-testid="TableUser-Table">
    <thead data-testid="TableUser-Thead">
      <tr data-testid="TableUser-Thead-TableRow">
        <th
          colspan="3"
          style="font-size: 12px"
          data-testid="TableUser-Thead-Count"
        >
          Кол-во: {{ state.getUsers.length }}
        </th>
      </tr>
    </thead>
    <thead class="fixed_table_10" data-testid="TableUser-Thead2">
      <tr data-testid="TableUser-Thead2-TableRowTitle">
        <th
          colspan="3"
          scope="col"
          data-testid="TableUser-Thead2-TableHeadTitle"
        >
          Сорудники
        </th>
      </tr>
      <tr data-testid="TableUser-Thead2-TableRowsHeader">
        <th data-testid="TableUser-Thead2-Tabel">Табельный номер</th>
        <th data-testid="TableUser-Thead2-Role">Должность</th>
        <th style="width: 300px" data-testid="TableUser-Thead2-Initial">
          Инициалы
        </th>
      </tr>
      <tr data-testid="TableUser-Thead2-SearchRow">
        <td colspan="3" data-testid="TableUser-Thead2-TableDataSearch">
          <Search
            :placeholder="'Поиск по Инициалам'"
            @unmount="keySearch"
            data-testid="TableUser-SearchInput"
          />
        </td>
      </tr>
    </thead>
    <tbody data-testid="TableUser-Tbody">
      <tr
        v-for="user in state.getUsers"
        :key="user"
        class="td-row"
        @click="e => setObject(user, (e.target as HTMLElement).parentElement)"
        :data-testid="`TableMaterial-Row-${user.id}`"
      >
        <td style="width: 10%" :data-testid="`TableUser-Row-${user.id}`">
          {{ user.tabel }}
        </td>
        <td
          style="width: 20%"
          :data-testid="`TableUser-Row-UserRole${user.id}`"
        >
          {{ user.role ? user.role.name : '' }}
        </td>
        <td :data-testid="`TableUser-Row-Initial${user.id}`">
          {{ user.initial }}
        </td>
      </tr>
    </tbody>
  </table>
  <Loader v-if="state.loader" data-testid="TableUser-Loader" />
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';

const usersStore = useUsersStore();

const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  getUsers: computed(() => usersStore.getUsers)
});

const setObject = (user, e) => {
  state.selected = user;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async (str: string): Promise<void> => {
  state.loader = true;
  await usersStore.getAllUsersArchive({ searchString: str });
  state.loader = false;
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
