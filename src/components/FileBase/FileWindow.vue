<template>
  <div>
    <div class="file-window__filters">
      <YSwitch
        :items="state.category"
        :default-value="state.defaultCategory"
        @change="({ index }) => changeParams('categoryFilter', index)"
        class="file-window__switch"
        ref="allFilesLink"
      />

      <YDropdown
        width="354px"
        class="file-window__dropdown"
        :default-option="state.dropdownDefaultValue"
        :options="Object.values(state.fileTypeMap)"
        @change="item => changeParams('typeFile', item)"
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
        @scroll="callPagination"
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
import { computed, onMounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';
import {
  filterOptions,
  FileType,
  FileCategory
} from '@sep-erp-server/zod-shared';

const filesStore = useFilesStore();
const emits = defineEmits([
  'getFilesToClick',
  'dbPushFile',
  'changeCategoryFilter'
]);

const state = reactive({
  searchData: '',
  targetLink: null,
  searchFileType: '',
  filterOptions: {
    category: null,
    typeFile: null
  } as filterOptions,
  fileTypeMap: {
    '': 'Фильтрация по типу',
    [FileType.MD]: 'Медиа (тип МД)',
    [FileType.KD]: 'Конструкторская документация (тип КД)',
    [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
    [FileType.DXF]: 'DXF',
    [FileType.SD]: 'Сопутствующие документы (тип СД)'
  },
  currentParam: '',
  loader: false,
  isScrolling: false,
  currentPage: 1,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams),
  category: ['Все', 'Архив', 'Без связи', 'Без типа'],
  defaultCategory: 0,
  dropdownDefaultValue: ''
});

const allFilesLink = ref();
const scroll = ref(null);

const getFilesToClick = file => {
  emits('getFilesToClick', file);
};

const dbPushFile = file => {
  emits('dbPushFile', file);
};

const fetchFiles = async (filterOptions: filterOptions) => {
  filesStore.fetchFilesByParams({
    searchString: state.searchData,
    page: state.currentPage,
    filterOptions
  });
};

const getType = (item: string): FileType =>
  Object.keys(state.fileTypeMap).find(key => state.fileTypeMap[key] === item);

const getCategory = (index: number): FileCategory | null => {
  if (index === 0) {
    return null;
  }
  return Object.values(FileCategory)[index - 1];
};

const changeParams = async (type, val): Promise<void> => {
  if (type === 'typeFile') {
    if (state.filterOptions.category === FileCategory.nonType) {
        state.defaultCategory = state.category[0]
        state.filterOptions.category = getCategory(0)
    }
    state.filterOptions.typeFile = getType(val);
    state.dropdownDefaultValue = val;
  }

  if (type === 'categoryFilter') {
    const category = getCategory(val);
    if (category === FileCategory.nonType) {
      state.dropdownDefaultValue = state.fileTypeMap[''];
      state.filterOptions.typeFile = getType(state.dropdownDefaultValue);
    }
    state.defaultCategory = state.category[val];
    state.filterOptions.category = category;
    console.log(state.filterOptions.typeFile)
  }

  emits('changeCategoryFilter', state.filterOptions.category);

  state.loader = true;
  scroll.value.scrollToTop();
  state.currentPage = 1;
  state.searchData = '';
  filesStore.clearAllFiles();

  await fetchFiles(state.filterOptions);
  state.loader = false;
};

const keySearch = async (str: string): Promise<void> => {
  if (str === state.searchData) return;
  state.loader = true;
  filesStore.clearAllFiles();
  state.searchData = str;

  await fetchFiles(state.filterOption);
  state.loader = false;
};

const paginationFetch = async (): Promise<void> => {
  state.loader = true;
  state.currentPage++;
  const res = await fetchFiles(state.filterOptions);
  state.loader = false;
  return res;
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.filesByParamsCount,
    allFilesLength: state.filesByParams.length,
    state: state,
    scrollElement: '.file-window__table',
    el: document
  });
};

onMounted(async (): Promise<void> => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  filesStore.clearAllFiles();
  await fetchFiles(state.filterOptions);
  state.loader = false;
});
</script>

<style scoped>
.file-window__table {
  padding: 15px 0 15px 15px;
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
