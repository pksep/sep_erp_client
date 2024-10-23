<template>
  <div>
    <div class="file-window__filters">
      <YSwitch
        :items="categoriesFiles"
        @click="e => changeParams('', e.target)"
        class="file-window__switch"
        ref="allFilesLink"
      />

      <YDropdown
        width="354px"
        class="file-window__dropdown"
        :default-option="state.dropdownDefaultValue"
        :options="state.categories"
        @click="item => changeParams(item)"
      />
    </div>

    <div class="file-window__table">
      <YScroll
        class="file-window__table-scroll"
        :rail-style="{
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
          @push-file="getFilesToClick"
          @db-push-file="dbPushFile"
          @key-search="keySearch"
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
import { fileWindowTypes, currentParams } from './enums/enums';
import { useFilesStore } from '@/stores/files';

const categoriesFiles = ['Все', 'Архив', 'Без связи', 'Без типа'];

const filesStore = useFilesStore();
const emit = defineEmits(['getFilesToClick', 'dbPushFile', 'changeEnv']);

const categoriesMap = {
  [currentParams.base]: 'Фильтрация по типу',
  [currentParams.media]: 'Медиа (тип МД)',
  [currentParams.constDoc]: 'Конструкторская документация (тип КД)',
  [currentParams.sketch]: 'Чертежи (тип ЧЖ)',
  [currentParams.dxf]: 'DXF',
  [currentParams.pdf]: 'PDF',
  [currentParams.relDoc]: 'Сопутствующие документы (тип СД)'
};

/*
const categoriesNext = {
    filter: [{
       category: currentParams.base,
       type: currentParams.base
    }]
}
*/

const state = reactive({
  searchData: '',
  targetLink: null,
  nowType: 'all',
  searchFileType: '',
  currentfilter: {
    category: '',
    type: ''
  },
  //currentParam: '',
  loader: false,
  isScrolling: false,
  currentPage: 1,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams),
  categories: Object.values(categoriesMap),
  dropdownDefaultValue: currentParams.base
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
  state.dropdownDefaultValue = currentParams.base;
  for (const key in categoriesMap) {
    if (categoriesMap[key] === item) {
      if (key === currentParams.base) {
        return await getType('all', null, false);
      }
      await getType(key, null, false);
    }
  }
};

const getCategory = (item: string): currentParams => {
  for (const key in categoriesMap) {
    if (categoriesMap[key] === item) {
      return key;
    }
  }
};

const getType = (e): fileWindowTypes => {
  scroll.value.scrollToTop();
  state.searchData = '';
  filesStore.clearAllFiles();
  state.targetLink = e;

  let types = fileWindowTypes.all;
  switch (e.textContent) {
    case 'Все':
      types = fileWindowTypes.all;
      break;
    case 'Архив':
      types = fileWindowTypes.ban;
      break;
    case 'Без связи':
      types = fileWindowTypes.noTies;
      break;
    case 'Без типа':
      types = fileWindowTypes.nonType;
      break;
    default:
      break;
  }

  return types;
};

const changeParams = async (item, e = state.targetLink): Promise<void> => {
  const types = getType(e);
  const category = getCategory(item);
  if (state.currentParam === types) return;
  state.loader = true;
  emit('changeEnv', { nowType: state.nowType });
  await fetchFiles();
  state.loader = false;
};

/*
const getType = async (
  types,
  e = state.targetLink,
  isSwitch = true
): Promise<void> => {
  scroll.value.scrollToTop();

  if (state.currentParam === types) return;
  state.loader = true;
  filesStore.clearAllFiles();
  state.searchData = '';
  state.targetLink = e;

  state.currentPage = 1;
  console.log(types)
  switch (types) {
    case fileWindowTypes.all:
      state.nowType = fileWindowTypes.all;
      state.currentParam = fileWindowTypes.all;
      break;
    case fileWindowTypes.ban:
      state.nowType = fileWindowTypes.ban;
      state.currentParam = fileWindowTypes.ban;
      break;
    case currentParams.pdf:
      state.nowType = fileWindowTypes.typesFile;
      state.currentParam = currentParams.pdf;
      break;
    default:
      state.nowType = fileWindowTypes.typesFile;
      state.currentParam = types;
      break;
  }

  emit('changeEnv', { nowType: state.nowType });
  await fetchFiles();
  state.loader = false;
};
*/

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
