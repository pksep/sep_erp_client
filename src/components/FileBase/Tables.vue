<template>
  <table class="table-yui-kit">
    <thead class="sticky-head">
      <tr class="table-yui-kit__tr">
        <th class="table-yui-kit__th colored" width="68px">№</th>
        <th class="table-yui-kit__th colored" width="104px">Тип</th>
        <th class="table-yui-kit__th colored" width="475px">Наименование</th>
        <th class="table-yui-kit__th colored" width="104px">Дата</th>
        <th class="table-yui-kit__th colored" width="178px">Примечание</th>
      </tr>
      <tr class="table-yui-kit__tr">
        <td colspan="5" class="table-yui-kit__td table-yui-kit__td-search">
          <YSearch
            :placeholder="'Поиск по Наименованию'"
            @unmount="keySearch"
            :show-history="true"
            :search-value="props.search_data"
          />
        </td>
      </tr>
    </thead>

    <tbody class="table-yui-kit__tbody">
      <tr
        v-for="(file, inx) in props.documents"
        :key="file"
        class="table-yui-kit__tr"
        @click="e => propEvent(file, (e.target as HTMLElement).parentElement)"
        @dblclick="dbEvent(file)"
        :class="{
          ban: file.ban,
          ava: file.ava
        }"
      >
        <td class="table-yui-kit__td">{{ inx + 1 }}</td>
        <td class="table-yui-kit__td">{{ file.type }}</td>
        <td class="table-yui-kit__td">{{ file.name }}</td>
        <td class="table-yui-kit__td">
          {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
        </td>
        <td class="table-yui-kit__td">{{ file.description }}</td>
      </tr>
      <tr class="table-yui-kit__empty"></tr>
    </tbody>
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
  state.td = eSelectSpan(state.td, e, 'active');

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
.sticky-head {
  position: sticky;
  top: 0px;
  background: white;
}

table.table-yui-kit {
  table-layout: fixed;
  width: 58rem;

  height: 450px;
  & .table-yui-kit__empty {
    height: 100%;
  }
}

table.table-yui-kit tr.table-yui-kit__tr:nth-last-child(-n + 2) {
  td.table-yui-kit__td {
    border-bottom: none;
  }
}

table.table-yui-kit td.table-yui-kit__td {
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 10px 8px;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 68px;
  font-size: 14px;
  color: #1d2433;
  &:first-child {
    border-left: 0.5px solid #e0e0e0;
  }
  &:last-child {
    border-right: 0.5px solid #e0e0e0;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  &:first-child {
    td.table-yui-kit__td {
      border-top: 0.5px solid #e0e0e0;
    }
  }
  &:hover,
  &.active {
    cursor: pointer;
    background-color: #eaf2ff !important;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  &.ava:hover {
    background-color: #ffebc1 !important;
  }
  &.ava.active {
    background-color: #ffebc1 !important;
  }
  &.ban:hover {
    background-color: #ffd3ca !important;
  }
  &.ban.active {
    background-color: #ffd3ca !important;
  }
}

.table-yui-kit__td-search {
  padding: 5px !important;
  overflow: visible !important;
}
</style>
