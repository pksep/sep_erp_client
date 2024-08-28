<template>
  <div>
    <YSwitch
      :items="categoriesFiles"
      @click="e => getType('all', e.target)"
      ref="allFilesLink"
    />
    <div class="type-issue">
      <template
        v-for="[title, status] of Object.entries(categoriesActive)"
        :key="title"
      >
        <YButton
          :class="{ active: status }"
          type="ghost"
          size="medium"
          @click="e => getType(getGivenType(title), e.target)"
        >
          {{ title }}
        </YButton>
      </template>
    </div>

    <div class="scroll-table" ref="scrollRef" style="height: 600px">
      <Tables
        :documents="state.filesByParams"
        search_data=""
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keySearch"
      />
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/utils/pagination';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useFilesStore } from '@/stores/files';

const categoriesFiles = ['Все', 'Архив', 'DXF', 'Без связи', 'Без типа'];

const categories = [
  'Медиа (тип МД)',
  'Конструкторская документация (тип КД)',
  'Чертежи (тип ЧЖ)',
  'Сопутствующие документы (тип СД)'
];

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

const getGivenType = (types: string) => String(types).slice(-3).split(')')[0];

const categoriesActive = new Object();

for (const element of categories) {
  if (element === categories[0]) {
    categoriesActive[element] = true;
  }
  categoriesActive[element] = false;
}

const toggleIsActive = (item, objects) => {
  for (const [key, val] of Object.entries(objects)) {
    if (objects[item] && key === item) {
      break;
    } else if (objects[key]) {
      objects[key] = !val;
    } else if (item !== undefined) {
      objects[item] = !val;
    }
  }
};

const getType = async (types, e = state.targetLink) => {
  switch (e.textContent) {
    case 'Все':
      types = 'all';
      break;
    case 'Архив':
      types = 'ban';
      break;
    case 'Без связи':
      types = 'noTies';
      break;
    case 'Без типа':
      types = 'nonType';
      break;
    default:
      break;
  }

  toggleIsActive(e.textContent, categoriesActive);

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

<style scoped>
.scroll-table {
    padding: 1rem;
    background-color: white;
    border-radius: 10px;
    border: 0.5px solid #E0E0E0;
}

.type-issue {
  display: flex;
  flex-direction: row;
  margin-top: 20px;
  place-content: space-between;
  button {
    padding: 20px 10px;
    &.active {
      background-color: white;
    }
  }
}
</style>
