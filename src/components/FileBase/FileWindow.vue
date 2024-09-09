<template>
  <div>
    <YSwitch
      :items="categoriesFiles"
      @click="e => getType('all', e.target)"
      class="file-window__switch"
      ref="allFilesLink"
    />
    <div class="buttons-yui">
      <YButton
        v-for="item of state.categories"
        :key="item.title"
        :class="{ active: item.active }"
        type="ghost"
        size="medium"
        @click="e => changeCategoriesType(item, e.target)"
      >
        {{ item.title }}
      </YButton>
    </div>

    <custom-scrollbar :thumbwidth="2" :style="{ height: '577px' }">
      <div class="table-scroll-yui" ref="scrollRef">
        <Tables
          :documents="state.filesByParams"
          search_data=""
          @pushFile="getFilesToClick"
          @dbPushFile="dbPushFile"
          @keySearch="keySearch"
        />
      </div>
    </custom-scrollbar>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';
import { ICategoriesFile } from './interfaces/file-window';

const categoriesFiles = ['Все', 'Архив', 'DXF', 'Без связи', 'Без типа'];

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
    { title: 'Медиа (тип МД)', active: false },
    { title: 'Конструкторская документация (тип КД)', active: false },
    { title: 'Чертежи (тип ЧЖ)', active: false },
    { title: 'Сопутствующие документы (тип СД)', active: false }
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

const changeCategoriesType = async (item: ICategoriesFile, e): void => {
  state.categories.map(el => (el.active = false));
  item.active = true;

  const categoriestTitle =
    item.title !== 'PDF'
      ? String(item.title).slice(-3).split(')')[0]
      : item.title;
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
    case 'DXF':
      types = 'DXF';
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
    scrollElement: '.table-scroll-yui',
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

  scrollRef.value = document.querySelector('.table-scroll-yui');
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
:global(div.table-scroll-yui::-webkit-scrollbar) {
  display: none; /* Скрывает скроллбар в Chrome, Safari и Opera */
}

:global(div.table-scroll-yui) {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* Internet Explorer 10+ */
}

.scrollbar__wrapper {
  width: 59.5rem;
}

.scrollbar__thumbPlaceholder--vertical {
  width: 6px;
  background-color: #77a6ff;
  border-radius: 5px !important;
}

.scrollbar__thumb {
  background-color: #77a6ff !important;
  border-radius: 5px !important;
}

.table-scroll-yui {
  display: grid;
  justify-items: center;
  align-items: center;
  padding: 0.05rem 0.75rem;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: white;
  border-radius: 10px;
  height: 577px;
  border: 0.5px solid #e0e0e0;
}

.buttons-yui {
  display: flex;
  flex-direction: row;
  margin-top: 20px;
  margin-bottom: 20px;
  place-content: space-between;
  button {
    padding: 11px 13px;
    height: inherit;
    &.active {
      background-color: white;
    }
  }
}

.file-window__switch {
  width: 30rem !important;
}
</style>
