<template>
  <table>
    <tbody class="fixed_table_10">
      <tr>
        <th>№</th>
        <th>Тип</th>
        <th>Наименование</th>
        <th>Дата</th>
        <th>Примечание</th>
      </tr>
      <tr>
        <td colspan="5">
          <Search
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
            :search_data="search_data"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="(file, inx) in documents"
      :key="file"
      class="td-row"
      @click="e => propEvent(file, e.target.parentElement)"
      @dblclick="dbEvent(file)"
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

    <tr class="td-row">
      <td>...</td>
      <td width="400px">...</td>
      <td>...</td>
      <td class="width-350">...</td>
    </tr>
  </table>
</template>

<script>
import { getReversDate } from '@/js/';
import { eSelectSpan } from '@/js/methods';

export default {
  props: ['documents', 'search_data'],
  data() {
    return {
      td: null
    };
  },
  methods: {
    getDateRevers(date) {
      return getReversDate(date).date;
    },
    propEvent(file, e) {
      this.td = eSelectSpan(this.td, e);

      this.$emit('pushFile', file);
    },
    dbEvent(file) {
      this.$emit('dbPushFile', file);
    },
    keySearch(str) {
      this.$emit('keySearch', String(str));
    }
  }
};
</script>
<style scoped>
table {
  user-select: none;
  width: 890px;
}
</style>
