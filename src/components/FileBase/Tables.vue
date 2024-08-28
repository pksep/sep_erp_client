<template>
  <table class="table-yui-kit">
    <tbody>
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th">№</th>
        <th class="table-yui-kit__th">Тип</th>
        <th class="table-yui-kit__th">Наименование</th>
        <th class="table-yui-kit__th">Дата</th>
        <th class="table-yui-kit__th">Примечание</th>
      </tr>
      <tr class="table-yui-kit__tr">
        <td colspan="5" class="table-yui-kit__td">
          <YSearch
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
            :searchValue="props.search_data"
          />
        </td>
      </tr>
    </tbody>
    <tr
      v-for="(file, inx) in props.documents"
      :key="file"
      class="table-yui-kit__tr"
      @click="e => propEvent(file, (e.target as HTMLElement).parentElement)"
      @dblclick="dbEvent(file)"
      :class="file.ban ? 'del_background' : ''"
      :style="file.ava ? 'background: ;' : ''"
    >
      <td class="table-yui-kit__td">{{ inx + 1 }}</td>
      <td class="table-yui-kit__td">{{ file.type }}</td>
      <td class="table-yui-kit__td">{{ file.name }}</td>
      <td class="table-yui-kit__td">
        {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
      </td>
      <td class="table-yui-kit__td">{{ file.description }}</td>
    </tr>

    <tr class="table-yui-kit__tr">
      <td class="table-yui-kit__td">...</td>
      <td class="table-yui-kit__td">...</td>
      <td class="table-yui-kit__td">...</td>
      <td class="table-yui-kit__td">...</td>
    </tr>
  </table>
</template>
<script setup lang="ts">
import { getReversDate } from '@/utils';
import { eSelectSpan } from '@/utils/methods';
import { reactive } from 'vue';
import { ITablesProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITablesProps>(), { search_data: '' });
const emit = defineEmits(['dbPushFile', 'pushFile', 'keySearch']);

const state = reactive({
  td: null
});

const getDateRevers = date => {
  return getReversDate(date).date;
};

const propEvent = (file, e) => {
  state.td = eSelectSpan(state.td, e);

  emit('pushFile', file);
};

const dbEvent = file => {
  emit('dbPushFile', file);
};

const keySearch = str => {
  emit('keySearch', String(str));
};
</script>

<style scoped>
table.table-yui-kit {
  overflow: hidden;
  border: 0.5px solid #e0e0e0;
  border-spacing: 0;
  border-collapse: separate;
  outline: none;
  border-radius: 15px;
  width: 929px;
  height: 548px;
}

table.table-yui-kit th.table-yui-kit__th,
table.table-yui-kit td.table-yui-kit__td {
  border: none;
}

table.table-yui-kit th.table-yui-kit__th:not(:last-child),
table.table-yui-kit td.table-yui-kit__td:not(:last-child) {
  border-right: 0.5px solid #e0e0e0;
}

table.table-yui-kit tr.active {
   background-color: #EAF2FF;
   color: inherit;
}

table.table-yui-kit th.table-yui-kit__th {
  padding: 13px 8px;
  background-color: #f2f7ff;
}

table.table-yui-kit
  > thead
  > tr.table-yui-kit__tr:not(:last-child)
  > tr.table-yui-kit__th
  table.table-yui-kit
  > thead
  > tr.table-yui-kit__tr:not(:last-child)
  > td,
table.table-yui-kit
  > tbody
  > tr.table-yui-kit__tr:not(:last-child)
  > tr.table-yui-kit__th
  table.table-yui-kit
  > tbody
  > tr.table-yui-kit__tr:not(:last-child)
  > td,
table.table-yui-kit
  > tfoot
  > tr.table-yui-kit__tr:not(:last-child)
  > tr.table-yui-kit__th
  table.table-yui-kit
  > tfoot
  > tr.table-yui-kit__tr:not(:last-child)
  > td,
table.table-yui-kit > tr.table-yui-kit__tr:not(:last-child) > td,
table.table-yui-kit
  > tr.table-yui-kit__tr:not(:last-child)
  > tr.table-yui-kit__th
  table.table-yui-kit
  > thead:not(:last-child),
table.table-yui-kit > tbody:not(:last-child),
table.table-yui-kit > tfoot:not(:last-child) {
  padding: 10px 8px;
  border-bottom: 0.5px solid #e0e0e0;
}
</style>
