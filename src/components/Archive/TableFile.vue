<template>
  <div
    class="scroll-table"
    style="height: 600px"
    ref="scrollRef"
    data-testid="TableFile-ScrollTable"
  >
    <table data-testid="TableFile-Table">
      <thead class="fixed_table_10" data-testid="TableFile-Thead">
        <tr data-testid="TableFile-Thead-TableRowCount">
          <td
            data-testid="TableFile-Thead-Count"
            colspan="5"
            style="font-size: 12px"
            class="center"
          >
            Всего: {{ filesStore.filesByParamsCount }}
          </td>
        </tr>
        <tr data-testid="TableFile-Thead-TableRowHeader">
          <th data-testid="TableFile-Thead-Number">№</th>
          <th data-testid="TableFile-Thead-Type">Тип</th>
          <th data-testid="TableFile-Thead-Name">Наименование</th>
          <th data-testid="TableFile-Thead-Date">Дата</th>
          <th data-testid="TableFile-Thead-Description">Примечание</th>
        </tr>
        <tr data-testid="TableFile-Thead-SearchTableRow">
          <td data-testid="TableFile-Thead-SearchTableCell" colspan="5">
            <Search
              data-testid="TableFile-Thead-SearchInput"
              :placeholder="'Поиск по Наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>
      <tbody data-testid="TableFile-Tbody">
        <tr
          v-for="(file, inx) in filesStore.filesByParams"
          :key="file"
          class="td-row"
          @click="e => setObject(file, (e.target as HTMLElement).parentElement)"
          :class="file.ban ? 'del_background' : ''"
          :style="file.ava ? 'background: orange;' : ''"
          :data-testid="`TableFile-Tbody-TableRow${file.id}`"
        >
          <td
            :data-testid="`TableFile-Tbody-DataNumber${file.id}`"
            class="center"
            style="width: 10px"
          >
            {{ inx + 1 }}
          </td>
          <td
            :data-testid="`TableFile-Tbody-Type${file.id}`"
            style="width: 10px"
          >
            {{ file.type }}
          </td>
          <td :data-testid="`TableFile-Tbody-Name${file.id}`" width="400px">
            {{ file.name }}
          </td>
          <td
            :data-testid="`TableFile-Tbody-updateDate${file.id}`"
            width="100px"
          >
            {{ file.updatedAt ? getDateRevers(file.updatedAt) : '...' }}
          </td>
          <td
            :data-testid="`TableFile-Tbody-Description${file.id}`"
            class="width-350"
          >
            {{ file.description }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <Loader data-testid="TableFile-Loader" v-if="state.loader" />
</template>
<script setup lang="ts">
import { eSelectSpan, getReversDate } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { reactive, onMounted, onUnmounted, ref, nextTick } from 'vue';
import { useFilesStore } from '@/stores/files';

const filesStore = useFilesStore();
const state = reactive({
  selected: null,
  tr: null,
  loader: false,
  searchData: '',
  currentParam: 'all',
  isScrolling: false
});

const scrollRef = ref(null);
const currentPage = ref(1);

const getDateRevers = date => {
  return getReversDate(date).date;
};

const setObject = (file, e) => {
  state.selected = file;
  state.tr = eSelectSpan(state.tr, e);
};

const keySearch = async str => {
  if (str === state.searchData) return;
  state.loader = true;
  filesStore.cleaerAllFiles();
  state.searchData = str;
  await fetchFiles();
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  currentPage.value += 1;
  const res = await fetchFiles();
  state.loader = false;
  return res;
};

const callPagination = event => {
  if (scrollRef.value) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: filesStore.filesByParamsCount,
      allFilesLength: filesStore.filesByParams.length,
      state: state,
      scrollElement: '.scroll-table',
      el: document
    });
  }
};

const fetchFiles = async () => {
  await filesStore.fetchFilesByParams({
    ban: true,
    searchString: state.searchData,
    currentPage: currentPage.value,
    currentParam: state.currentParam
  });
};

onMounted(async () => {
  state.loader = true;
  await fetchFiles();
  state.loader = false;
  scrollRef.value = document.querySelector('scroll-table');
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>
<style>
.table_content {
  width: fit-content !important;
}
</style>
