<template>
  <div>
    <div class="file-window__filters">
      <YSwitch
        :items="categoriesFiles"
        @click="e => getType('all', e.target)"
        class="file-window__switch"
        ref="allFilesLink"
      />

      <YDropdown
        :options="state.categories"
        @click="e => changeCategoriesType(item, e.target)"
      />
    </div>

    <div class="custom">
      <YScroll
        :style="{ height: '50vh', 'padding-right': '15px' }"
        :railStyle="{
          y: {
            right: '4px'
          }
        }"
        ref="scrollRef"
      >
        <Tables
          :documents="state.filesByParams"
          search_data=""
          @pushFile="getFilesToClick"
          @dbPushFile="dbPushFile"
          @keySearch="keySearch"
        />
      </YScroll>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';

const categoriesFiles = ['Все', 'Архив', 'Без связи', 'Без типа'];

const filesStore = useFilesStore();
const emit = defineEmits(['getFilesToClick', 'dbPushFile', 'changeEnv']);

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
  filesByParams: computed(() => filesStore.filesByParams),
  categories: [
    'Медиа (тип МД)',
    'DXF',
    'PDF',
    'Конструкторская документация (тип КД)',
    'Чертежи (тип ЧЖ)',
    'Сопутствующие документы (тип СД)'
  ]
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

const changeCategoriesType = async (item: string, e): void => {
  const categoriestTitle =
    item !== 'PDF' ? String(item.title).slice(-3).split(')')[0] : item;
  await getType(categoriestTitle, e);
};

const getType = async (types, e = state.targetLink) => {
  switch (e.textContent) {
    case 'Все':
      types = 'all';
      state.categories.map(el => (el.active = false));
      break;
    case 'Архив':
      types = 'ban';
      state.categories.map(el => (el.active = false));
      break;
    case 'Без связи':
      types = 'noTies';
      state.categories.map(el => (el.active = false));
      break;
    case 'Без типа':
      types = 'nonType';
      state.categories.map(el => (el.active = false));
      break;
    default:
      break;
  }

  if (state.currentParam === types) return;
  state.loader = true;
  filesStore.cleaerAllFiles();
  state.searchData = '';
  state.targetLink = e;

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
    case 'PDF':
      state.nowType = 'pdf';
      state.currentParam = 'pdf';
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

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.filesByParamsCount,
    allFilesLength: state.filesByParams.length,
    changeIsScrol: changeScroll,
    isScrolling: state.isScrolling,
    scrollElement: '.file-window__table-scroll',
    el: document
  });
};

onMounted(async () => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  await getType('all');
  filesStore.cleaerAllFiles();
  await fetchFiles();
  state.loader = false;

  scrollRef.value = document.querySelector('.file-window__table-scroll');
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

<style scoped>
.file-window__table {
  display: grid;
  justify-items: center;
  align-items: center;
  padding: 0.05rem 0.75rem;
  width: 59.5rem;
  height: 50vh;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: white;
  border-radius: 15px;
}

.file-window__switch {
  gap: 10px;
  font-size: 14px;
}

:global(.switch-yui-kit-item) {
  width: initial !important;
}

.custom > div:first-child {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #ffffff;
  padding-bottom: 15px;
  padding-top: 15px;
  border-radius: 15px;
  padding-left: 15px;
}

.file-window__filters {
  display: flex;
  margin-bottom: 15px;
}

.dropdown-yui-kit {
  margin-left: 19px;
  width: 354px !important;
  height: inherit !important;
}
</style>
