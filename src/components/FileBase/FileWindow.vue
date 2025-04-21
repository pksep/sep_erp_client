<template>
  <div>
    <div class="file-window__filters" :data-testid="props.dataTestid">
      <YSwitch
        :items="state.category"
        :default-value="state.defaultCategory"
        @change="({ index }) => changeParams('categoryFilter', index)"
        class="file-window__switch"
        ref="allFilesLink"
        :data-testid="`${props.dataTestid}-Switch`"
      />

      <YDropdown
        class="file-window__dropdown"
        :data-testid="`${props.dataTestid}-Dropdown`"
        :default-option="state.dropdownDefaultValue"
        :options="Object.values(state.fileTypeMap)"
        @change="item => changeParams('typeFile', item)"
      />
    </div>

    <div
      :class="[
        { 'in-modal': props.inModal, 'file-window__table-wrapper': true }
      ]"
      :data-testid="`${props.dataTestid}-FileTable-Wrapper`"
    >
      <SelectFileTable
        v-if="props.inModal"
        ref="refTable"
        class="file-window__table"
        :documents="filteredDocuments"
        @push-file="getFilesToClick"
        @db-push-file="dbPushFile"
        @key-search="keySearch"
        @pagination="callPagination"
        @select="setChecked"
        :data-testid="`${props.dataTestid}-FileTable`"
      />
      <Tables
        v-else
        ref="refTable"
        class="file-window__table"
        :data-testid="`${props.dataTestid}-Table`"
        :documents="state.filesByParams"
        @push-file="getFilesToClick"
        @db-push-file="dbPushFile"
        @key-search="keySearch"
        @pagination="callPagination"
      />
    </div>

    <YButton
      size="small"
      class="add_button"
      @click="setSelected"
      v-if="props.inModal"
      :data-testid="`${props.dataTestid}-AddButton`"
      :disabled="!state.checkedDocuments.length"
    >
      <YIcon width="16" height="16" name="plus16" />
      Добавить
    </YButton>

    <Loader v-if="state.loader" :data-testid="`${props.dataTestid}-Loader`" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useFilesStore } from '@/stores/files';
import { FileType, FileCategory } from '@sep-erp-server/zod-shared';
import SelectFileTable from '@/components/FileBase/SelectFileTable.vue';
import type { IPropsFileWindow } from './interfaces/interfaces';

const filesStore = useFilesStore();

const emits = defineEmits([
  'getFilesToClick',
  'dbPushFile',
  'changeCategoryFilter',
  'setFiles'
]);

const props = withDefaults(defineProps<IPropsFileWindow>(), {
  inModal: false,
  dataTestid: 'FileWindow',
  selectedDocuments: () => []
});

const state = reactive({
  searchData: '',
  targetLink: null,
  searchFileType: '',
  filterOptions: {
    category: null,
    typeFile: null
  },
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
  currentPage: 0,
  filesByParamsCount: computed(() => filesStore.filesByParamsCount),
  filesByParams: computed(() => filesStore.filesByParams),
  category: ['Все', 'Архив', 'Без связи', 'Без типа'],
  defaultCategory: 0,
  dropdownDefaultValue: '',
  selectedDocuments: [],
  checkedDocuments: []
});

const filteredDocuments = computed(() =>
  state.filesByParams.filter(
    f => !state.selectedDocuments.some(s => s.id === f.id)
  )
);

const allFilesLink = ref();

const refTable = ref(null);

const getFilesToClick = file => {
  emits('getFilesToClick', file);
};

const dbPushFile = file => {
  emits('dbPushFile', file);
};

const fetchFiles = async filterOptions => {
  await filesStore.fetchFilesByParams({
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
  refTable.value.scrollToTop();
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

  state.checkedDocuments = [];

  state.loader = true;
  state.currentPage = 0;
  filesStore.clearAllFiles();

  await fetchFiles(state.filterOptions);
  state.loader = false;
};

const keySearch = async (str: string): Promise<void> => {
  if (str === state.searchData) return;
  filesStore.clearAllFiles();
  state.searchData = str;
  state.currentPage = 0;
  await fetchFiles(state.filterOptions);
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage++;
  const res = await fetchFiles(state.filterOptions);
  state.loader = false;
  return res;
};

const callPagination = (event: Event): void => {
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
};

const setChecked = files => {
  state.checkedDocuments = files;
};

const setSelected = () => {
  state.selectedDocuments = [
    ...state.selectedDocuments,
    ...state.checkedDocuments
  ];
  emits('setFiles', state.selectedDocuments);
  state.checkedDocuments = [];
};

watch(
  () => props.selectedDocuments,
  () => {
    state.selectedDocuments = props.selectedDocuments;
  }
);

onMounted(async (): Promise<void> => {
  state.targetLink = allFilesLink.value;
  state.loader = true;
  filesStore.clearAllFiles();
  await fetchFiles(state.filterOptions);
  state.loader = false;
  state.selectedDocuments = props.selectedDocuments;
});
</script>

<style scoped>
.file-window__table-wrapper {
  display: grid;
  justify-items: center;
  align-items: center;
  min-width: calc((100vw - 240px) / 2);
  background-color: white;
  border-radius: 15px;

  &.in-modal {
    min-width: min-content;
  }
}

.file-window__switch {
  gap: 6px;
  height: 36px;
  font-size: 14px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}

.file-window__filters {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}

.file-window__dropdown {
  --width: 354px;
  margin-left: 15px;
  font-size: 14px;
}

.add_button {
  margin-top: 10px;
  margin-left: auto;
}
</style>
