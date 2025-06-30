<template>
  <div class="table-yui-kit__border table-yui-kit-with-scroll">
    <table ref="tableRef" class="table-yui-kit">
      <thead class="table-yui-kit__thead table-file-head">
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
              placeholder="Поиск по наименованию"
              v-model="state.searchData"
              show-history
              @enter="handleSearch"
            />
          </td>
        </tr>
      </thead>

      <tbody
        class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
        ref="tbodyRef"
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
          <td width="10%" class="table-yui-kit__td">{{ inx + 1 }}</td>
          <td width="15%" class="table-yui-kit__td">{{ file.type }}</td>
          <td width="50%" class="table-yui-kit__td table-yui-kit__td-left">
            {{ file.name }}
          </td>
          <td width="15%" class="table-yui-kit__td">
            {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
          </td>
          <td width="20%" class="table-yui-kit__td table-yui-kit__td-left">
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
import { reactive, ref, nextTick, onMounted, watch, onUnmounted } from 'vue';
import { ITableDocumentProps } from '@/components/FileBase/interfaces/interfaces';

const props = withDefaults(defineProps<ITableDocumentProps>(), {});
const emit = defineEmits(['dbPushFile', 'pushFile', 'keySearch', 'pagination']);

const state = reactive({
  td: null,
  searchData: ''
});

const tableRef = ref<HTMLTableElement | null>(null);
const tbodyRef = ref<HTMLTableSectionElement | null>(null);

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

const handleSearch = (): void => {
  emit('keySearch', state.searchData);
};

const getScrollValue = () => {
  if (!tbodyRef.value) return;
  return tbodyRef.value.scrollTop;
};

const callPagination = (event: Event): void => {
  if (getScrollValue() > 100) {
    emit('pagination', event);
  }
};

const scrollToTop = (): void => {
  if (!tbodyRef.value) return;
  tbodyRef.value.scrollTop = 1;
};

const windowWidth = ref(window.innerWidth);
const windowHeight = ref(window.innerHeight);

const handleResize = () => {
  windowWidth.value = window.innerWidth;
  windowHeight.value = window.innerHeight;

  nextTick(() => adjustWidths());
};

onMounted(() => {
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

const adjustWidths = () => {
  if (!tableRef.value || !tbodyRef.value) return;

  const tableWidth = tableRef.value.offsetWidth;

  tbodyRef.value.style.width = `${tableWidth + 10}px`;

  tbodyRef.value.querySelectorAll('tr').forEach(tr => {
    (tr as HTMLElement).style.width = `${tableWidth}px`;
  });
};

onMounted(() => {
  adjustWidths();
});

watch(
  () => JSON.parse(JSON.stringify(props.documents)),
  () => {
    nextTick(() => adjustWidths());
  }
);

defineExpose({
  scrollToTop
});
</script>

<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

table.table-yui-kit {
  table-layout: fixed;
  border: none;
  width: 100%;
}

div.table-yui-kit__border {
  margin: 15px;
  box-sizing: content-box;
  overflow-x: unset;
  margin-bottom: 15px;
}

tqable.table-yui-kit td.table-yui-kit__td {
  padding: 11px 8px;
}

table.table-yui-kit th.table-yui-kit__th {
  font-size: 14px;
  color: #1d2433;
  padding: 13px 8px;
  height: 66px;
}

table.table-yui-kit tbody {
  --offset-height: -1px;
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
    background-color: var(--blue21) !important;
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
