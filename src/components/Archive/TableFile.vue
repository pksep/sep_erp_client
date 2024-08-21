<template>
  <div class="scroll-table" style="height: 600px" ref="scrollRef">
    <table>
      <tbody class="fixed_table_10">
        <tr>
          <td colspan="5" style="font-size: 12px" class="center">
            Всего: {{ filesStore.filesByParamsCount }}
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
            <Search
              :placeholder="'Поиск по Наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </tbody>
      <tr
        v-for="(file, inx) in filesStore.filesByParams"
        :key="file"
        class="td-row"
        @click="e => setObject(file, (e.target as HTMLElement).parentElement)"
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
  </div>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { getReversDate } from '@/utils/';
import { eSelectSpan } from '@/utils/methods';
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

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  if (scrollRef.value) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: filesStore.filesByParamsCount,
      allFilesLength: filesStore.filesByParams.length,
      changeIsScrol: changeScroll,
      isScrolling: state.isScrolling,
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
