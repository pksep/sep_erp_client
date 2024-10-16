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
        width="354px"
        class="file-window__dropdown"
        :defaultOption="state.dropdownDefaultValue"
        :options="state.categories"
        @click="item => changeCategoriesType(item)"
      />
    </div>

    <div class="file-window__table">
      <YScroll
        class="file-window__table-scroll"
        :railStyle="{
          y: {
            right: '4px'
          }
        }"
        @scroll="nextTick(() => callPagination())"
        ref="scroll"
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
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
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
    'Фильтрация по типу',
    'Медиа (тип МД)',
    'DXF',
    'PDF',
    'Конструкторская документация (тип КД)',
    'Чертежи (тип ЧЖ)',
    'Сопутствующие документы (тип СД)'
  ],
  dropdownDefaultValue: ''
});

const allFilesLink = ref();
const scroll = ref(null);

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

const changeCategoriesType = async (item: string): Promise<void> => {
  state.dropdownDefaultValue = '';
  const categoriestTitle = item =>
    item !== 'PDF' || item !== 'DXF'
      ? String(item).slice(-3).split(')')[0]
      : item;

  const categoriesTypes = state.categories.map(i => categoriestTitle(i));
  if (categoriestTitle(item) === 'ипу') {
    if (categoriesTypes.filter(i => i !== 'ипу').includes(state.currentParam)) {
      return await getType('all', null, false);
    }
    return await getType(state.currentParam, null, false);
  }
  await getType(categoriestTitle(item), null, false);
};

const getType = async (types, e = state.targetLink, isSwitch = true) => {
  scroll.value.scrollToTop();

  if (isSwitch) {
    switch (e.textContent) {
      case 'Все':
        types = 'all';
        state.dropdownDefaultValue = state.categories[0];
        break;
      case 'Архив':
        types = 'ban';
        state.dropdownDefaultValue = state.categories[0];
        break;
      case 'Без связи':
        types = 'noTies';
        state.dropdownDefaultValue = state.categories[0];
        break;
      case 'Без типа':
        types = 'nonType';
        state.dropdownDefaultValue = state.categories[0];
        break;
      default:
        break;
    }
  }

  if (state.currentParam === types) return;
  state.loader = true;
  filesStore.clearAllFiles();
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
      state.nowType = 'typesFile';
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
  filesStore.clearAllFiles();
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
    scrollElement: '.file-window__table',
    el: document
  });
};

onMounted(async () => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  await getType('all');
  filesStore.clearAllFiles();
  await fetchFiles();
  state.loader = false;
});
</script>

<style scoped>
.file-window__table {
  padding-top: 15px;
  padding-left: 15px;
  background-color: white;
  border-radius: 15px;
}

.file-window__table > div:first-child {
  display: grid;
  justify-items: center;
  align-items: center;
  min-width: 49.2vw;
  overflow-y: auto;
  overflow-x: hidden;
  border-radius: 5px;
}

:global(.file-window__table-scroll) {
  height: 55vh;
  padding-right: 15px;
  width: 100%;
}

.file-window__switch {
  gap: 6px;
  height: 36px;
  font-size: 14px;
}

:global(.switch-yui-kit-item) {
  width: initial !important;
}

.file-window__filters {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}

.dropdown-yui-kit {
  margin-left: 15px;
  font-size: 14px;
}

:global(.ps__thumb-y) {
  min-height: 30px;
}
</style>
