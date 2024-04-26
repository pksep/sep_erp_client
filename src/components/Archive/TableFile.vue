<template>
  <table>
    <tbody class="fixed_table_10">
      <tr>
        <td colspan="5" style="font-size: 12px" class="center">
          Всего: {{ state.banFiles.length }}
        </td>
      </tr>
      <tr>
        <th>№</th>
        <th>Тип</th>
        <th>Наименование</th>
        <th>Дата</th>
        <th>Примечание</th>
      </tr>
      <tr>
        <td colspan="5">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="(file, inx) in state.banFiles"
      :key="file"
      class="td-row"
      @click="e => setObject(file, e.target.parentElement)"
      :class="file.ban ? 'del_background' : ''"
      :style="file.ava ? 'background: orange;' : ''"
    >
      <td class="center" style="width: 10px">{{ inx + 1 }}</td>
      <td style="width: 10px">{{ file.type }}</td>
      <td width="400px">{{ file.name }}</td>
      <td width="100px">
        {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
      </td>
      <td class="width-350">{{ file.description }}</td>
    </tr>
  </table>
</template>
<script setup>
import { getReversDate } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { computed, reactive } from 'vue';
import { useStore } from 'vuex';

const store = useStore();

const state = reactive({
  selected: null,
  tr: null,
  banFiles: computed(() => store.getters.banFiles)
});

const getDateRevers = date => {
  return getReversDate(date).date;
};

const setObject = (file, e) => {
  state.selected = file;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = str => {
  store.commit('searchToBanFiles', String(str));
};
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
