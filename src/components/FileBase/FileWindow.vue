<template>
  <div :data-testid="props.dataTestid">
    <div class="type-issue" data-testid="FileWindow-type-issue-1">
      <span
        @click="e => getType('all', e.target)"
        ref="allFilesLink"
        data-testid="FileWindow-typeIssue-All"
      >
        Все
      </span>
      <span
        @click="e => getType('ban', e.target)"
        data-testid="FileWindow-typeIssue-ban"
        >Архив</span
      >
      <span
        @click="e => getType('DXF', e.target)"
        data-testid="FileWindow-typeIssue-DXF"
        >DXF</span
      >
      <span
        @click="e => getType('noTies', e.target)"
        data-testid="FileWindow-typeIssue-noTies"
        >Без связи</span
      >
      <span
        @click="e => getType('nonType', e.target)"
        data-testid="FileWindow-typeIssue-nonType"
        >Без типа</span
      >
    </div>
    <div class="type-issue" data-testid="FileWindow-type-issue-2">
      <span
        @click="e => getType('МД', e.target)"
        data-testid="FileWindow-typeIssue-Media"
        >Медиа (тип МД)</span
      >
      <span
        @click="e => getType('КД', e.target)"
        data-testid="FileWindow-typeIssue-Construct"
      >
        Конструкторская документация (тип КД)
      </span>
      <span
        @click="e => getType('ЧЖ', e.target)"
        data-testid="FileWindow-typeIssue-Drawings"
        >Чертежи (тип ЧЖ)</span
      >
      <span
        @click="e => getType('СД', e.target)"
        data-testid="FileWindow-typeIssue-OtherDocs"
      >
        Сопутствующие документы (тип СД)
      </span>
    </div>

    <div
      class="scroll-table"
      ref="scrollRef"
      style="height: 600px"
      data-testid="FileWindow-scroll-table"
    >
      <Tables
        :documents="state.filesByParams"
        search_data=""
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keySearch"
        data-testid="FileWindow-Tables"
      />
    </div>
    <Loader v-if="state.loader" data-testid="FileWindow-Loader" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';
import type { IDataTestidProp } from '@/utils/types/types';

const filesStore = useFilesStore();
const emit = defineEmits(['getFilesToClick', 'dbPushFile', 'changeEnv']);

const props = withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'FileWindow-root'
});

const state = reactive({
  searchData: '',
  targetLink: null,
  nowType: 'all',
  searchFileType: '',
  currentParam: '',
  loader: false,
  isScrolling: false,
  currentPage: 1,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams)
});

const scrollRef = ref(null);
const allFilesLink = ref();

const getFilesToClick = file => {
  emit('getFilesToClick', file);
};

const dbPushFile = file => {
  emit('dbPushFile', file);
};

const fetchFiles = async () => {
  filesStore.fetchFilesByParams({
    ban: state.nowType === 'ban' ? true : false,
    searchString: state.searchData,
    currentPage: state.currentPage,
    currentParam: state.currentParam
  });
};

const getType = async (types, e = state.targetLink) => {
  if (state.currentParam === types) return;
  state.loader = true;
  filesStore.cleaerAllFiles();
  state.searchData = '';
  if (state.targetLink) state.targetLink.style.color = 'black';

  state.targetLink = e;

  state.targetLink.style.color = '#0c40dd';
  state.currentPage = 1;
  switch (types) {
    case 'all':
      state.nowType = 'all';
      state.currentParam = 'all';
      break;
    case 'ban':
      state.nowType = 'ban';
      state.currentParam = 'ban';
      break;
    default:
      state.nowType = 'typesFile';
      state.currentParam = types;
      break;
  }
  emit('changeEnv', { nowType: state.nowType });
  await fetchFiles();
  state.loader = false;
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
  state.currentPage++;
  const res = await fetchFiles();
  state.loader = false;
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.filesByParamsCount,
    allFilesLength: state.filesByParams.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};

onMounted(async () => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  getType('all');
  filesStore.cleaerAllFiles();
  await fetchFiles();
  state.loader = false;

  scrollRef.value = document.querySelector('.scroll-table');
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
