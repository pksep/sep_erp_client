<template>
  <div class="table-yui-kit__border table-yui-kit-with-scroll">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="10%">№</th>
          <th class="table-yui-kit__th colored" width="15%">Тип</th>
          <th class="table-yui-kit__th colored" width="50%">Наименование</th>
          <th class="table-yui-kit__th colored" width="15%">Дата</th>
          <th class="table-yui-kit__th colored" width="20%">Примечание</th>
        </tr>
        <tr class="table-yui-kit__tr">
          <td colspan="5" class="table-yui-kit__td table-yui-kit__td-search">
            <YSearch
              :placeholder="'Поиск по Наименованию'"
              @input="keySearch"
              :show-history="true"
              :search-value="props.search_data"
            />
          </td>
        </tr>
      </thead>

      <tbody
        class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll"
        ref="refTable"
        @scroll="e => nextTick(() => callPagination(e))"
      >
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
          <td class="table-yui-kit__td table-yui-kit__td-left">
            {{ file.name }}
          </td>
          <td class="table-yui-kit__td">
            {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
          </td>
          <td class="table-yui-kit__td table-yui-kit__td-left">
            {{ file.description }}
          </td>
        </tr>
        <tr class="table-yui-kit__empty"></tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan, getReversDate } from '@sep-erp-server/zod-shared';
import { reactive, ref, nextTick } from 'vue';
import { ITablesProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITablesProps>(), { search_data: '' });
const emit = defineEmits(['dbPushFile', 'pushFile', 'keySearch', 'pagination']);

const state = reactive({
  td: null
});

const refTable = ref(null);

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

const getScrollValue = () => {
  if (!refTable.value) return;
  return refTable.value.scrollTop;
};

const callPagination = (event: Event): void => {
  if (getScrollValue() > 100) {
    emit('pagination', event);
  }
};

const scrollToTop = (): void => {
  if (!refTable.value) return;
  refTable.value.scrollTop = 1;
};

defineExpose({
  scrollToTop
});
</script>

<style scoped>
table.table-yui-kit {
  table-layout: fixed;
  border: none;
  width: 100%;
}

div.table-yui-kit__border {
  margin: 15px;
  --tr-width: 100%;
  --width: calc(42vw + 17px);
  --height: calc(56vh -120px);
  box-sizing: content-box;
}

.table-yui-kit__td-left {
  text-align: left;
}

table.table-yui-kit td.table-yui-kit__td {
  padding: 11px 8px;
}

table.table-yui-kit th.table-yui-kit__th {
  font-size: 14px;
  color: #1d2433;
  padding: 13px 8px;
  height: 66px;
}

table.table-yui-kit tbody {
  tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
    border-bottom: 0.5px solid #e0e0e0;
  }
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e0e0e0 !important;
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
  overflow: initial !important;
}

table.table-yui-kit
  tr.table-yui-kit__tr:has(td.table-yui-kit__td-search):hover {
  --background: var(--white);
  background: var(--background) !important;
}
</style>
