<template>
  <table class="table-base-detal" data-testid="TableUser-table">
    <thead data-testid="TableUser-thead">
      <tr data-testid="TableUser-thead-row-count">
        <th
          colspan="3"
          style="font-size: 12px"
          data-testid="TableUser-thead-th-count"
        >
          Кол-во: {{ state.getUsers.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr data-testid="TableUser-thead-row-title">
        <th colspan="3" scope="col" data-testid="TableUser-thead-th-title">
          Сорудники
        </th>
      </tr>
      <tr data-testid="TableUser-thead-row-headers">
        <Th data-testid="TableUser-thead-th-tabel">Табельный номер</Th>
        <th data-testid="TableUser-thead-th-role">Должность</th>
        <th style="width: 300px" data-testid="TableUser-thead-th-initial">
          Инициалы
        </th>
      </tr>
      <tr data-testid="TableUser-tbody-search">
        <td colspan="3" data-testid="TableUser-tbody-td-search">
          <Search
            :placeholder="'Поиск по Инициалам'"
            @unmount="keySearch"
            data-testid="TableUser-tbody-search-component"
          />
        </td>
      </tr>
    </tbody>
    <tbody data-testid="TableUser-tbody-users">
      <tr
        v-for="user in state.getUsers"
        :key="user"
        class="td-row"
        @click="e => setObject(user, (e.target as HTMLElement).parentElement)"
        data-testid="TableUser-tbody-tr-user"
      >
        <td style="width: 10%" data-testid="TableUser-tbody-td-tabel">
          {{ user.tabel }}
        </td>
        <td style="width: 20%" data-testid="TableUser-tbody-td-role">
          {{ user.role ? user.role.name : '' }}
        </td>
        <td data-testid="TableUser-tbody-td-initial">{{ user.initial }}</td>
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
