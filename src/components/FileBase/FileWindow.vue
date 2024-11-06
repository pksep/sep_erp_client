<template>
  <div>
    <div class="file-window__filters">
      <YSwitch
        :items="state.typeFiles"
        @change="({ index }) => changeParams('typeFilter', index)"
        class="file-window__switch"
        ref="allFilesLink"
      />

      <YDropdown
        width="354px"
        class="file-window__dropdown"
        :default-option="state.dropdownDefaultValue"
        :options="Object.values(state.categoriesMap)"
        @click="item => changeParams('categoryFilter', item)"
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
import {
  filterOptions,
  FileType,
  FileCategory
} from '@sep-erp-server/zod-shared';

const filesStore = useFilesStore();
const emit = defineEmits(['getFilesToClick', 'dbPushFile', 'changeTypeFilter']);

const state = reactive({
  searchData: '',
  targetLink: null,
  nowType: 'all',
  searchFileType: '',
  filterOptions: {
    category: null,
    typeFilter: null
  } as filterOptions,
  categoriesMap: {
    '': 'Фильтрация по типу',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.PDF]: 'PDF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  currentParam: '',
  loader: false,
  isScrolling: false,
  currentPage: 1,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams),
  typeFiles: ['Все', 'Архив', 'Без связи', 'Без типа'],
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

const fetchFiles = async filterOptions => {
  filesStore.fetchFilesByParams({
    ban: state.nowType === 'ban' ? true : false,
    searchString: state.searchData,
    page: state.currentPage,
    filterOptions
  });
};

const getCategory = (item: string): FileType =>
  Object.keys(state.categoriesMap).find(
    key => state.categoriesMap[key] === item
  );

const getType = (index: number): fileWindowTypes | FileCategory =>
  Object.values(fileWindowTypes)[index];

const changeParams = async (type, val): Promise<void> => {
  if (type === 'categoryFilter') {
    state.filterOptions.category = getCategory(val);
  }

  if (type === 'typeFilter') {
    state.filterOptions.typeFilter = getType(val) === 'all' ? '' : getType(val);
    console.log(state.filterOptions.typeFilter);
  }

  emit('changeTypeFilter', state.filterOptions.typeFilter);

  state.loader = true;
  scroll.value.scrollToTop();
  state.currentPage = 1;
  state.searchData = '';
  filesStore.clearAllFiles();

  await fetchFiles(state.filterOptions);
  state.loader = false;
};

const keySearch = async str => {
  if (str === state.searchData) return;
  state.loader = true;
  filesStore.clearAllFiles();
  state.searchData = str;

  await fetchFiles(state.filterOption);
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage++;
  const res = await fetchFiles(state.filterOptions);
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
  filesStore.clearAllFiles();
  await fetchFiles(state.filterOptions);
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
