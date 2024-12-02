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

    <div class="file-window__table-wrapper">
      <Tables
        ref="refScroll"
        class="file-window__table"
        :documents="state.filesByParams"
        search_data=""
        @push-file="getFilesToClick"
        @db-push-file="dbPushFile"
        @key-search="keySearch"
        @scroll="e => nextTick(() => callPagination(e))"
      />
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, ref, nextTick } from 'vue';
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
const refScroll = ref(null);

const scrollToTop = (): void => {
  if (!scroll.value) return;
  refScroll.value.scrollTop = 1;
};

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
  scrollToTop();
  if (type === 'typeFile') {
    if (state.filterOptions.category === FileCategory.nonType) {
      state.defaultCategory = state.category[0];
      state.filterOptions.category = getCategory(0);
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
  }

  emits('changeCategoryFilter', state.filterOptions.category);

  state.loader = true;
  state.currentPage = 1;
  filesStore.clearAllFiles();

  await fetchFiles(state.filterOptions);
  state.loader = false;
};

const keySearch = async (str: string): Promise<void> => {
  if (str === state.searchData) return;
  state.loader = true;
  filesStore.clearAllFiles();
  state.searchData = str;
  state.currentPage = 1;
  await fetchFiles(state.filterOptions);
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage++;
  const res = await fetchFiles(state.filterOptions);
  state.loader = false;
  return res;
};

const callPagination = (event: Event): void => {
  if (refScroll.value.scrollTop > 0) {
    state.loader = true;
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: state.filesByParamsCount,
      allFilesLength: state.filesByParams.length,
      state: state,
      scrollElement: '.file-window__table',
      el: document
    });
    state.loader = false;
  }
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
.file-window__table-wrapper {
  display: grid;
  justify-items: center;
  align-items: center;
  min-width: calc((100vw - 240px) / 2);
  border-radius: 5px;
  background-color: white;
  border-radius: 15px;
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
</style>
