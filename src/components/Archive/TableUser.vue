<template>
  <table class="table-base-detal">
    <thead>
      <tr>
        <th colspan="3" style="font-size: 12px">
          Кол-во: {{ state.getUsers.length }}
        </th>
      </tr>
    </thead>
    <tbody class="fixed_table_10">
      <tr>
        <th colspan="3" scope="col">Сорудники</th>
      </tr>
      <tr>
        <th>Табельный номер</th>
        <th>Должность</th>
        <th style="width: 300px">Инициалы</th>
      </tr>
      <tr>
        <td colspan="3">
          <Search :placeholder="'Поиск по инициалам'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tbody>
      <tr
        v-for="user in state.getUsers"
        :key="user"
        class="td-row"
        @click="e => setObject(user, (e.target as HTMLElement).parentElement)"
      >
        <td style="width: 10%">{{ user.tabel }}</td>
        <td style="width: 20%">{{ user.role ? user.role.name : '' }}</td>
        <td>{{ user.initial }}</td>
      </tr>
    </tbody>
  </table>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';
import { useUsersStore } from '@/stores/users';

const usersStore = useUsersStore();

const state = reactive({
  selected: null,
  tr: null,
  getUsers: computed(() => usersStore.getUsers)
});

const setObject = (user, e) => {
  state.selected = user;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  usersStore.searchUser(String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
