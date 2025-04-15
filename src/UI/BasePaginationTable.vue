<template>
  <Loader v-if="state.loader" />
  <div class="data-items" v-if="!props.light">
    <span
      >Кол-во:
      <span class="data-items__count">
        {{ props.totalItemsCount }}
      </span>
    </span>
    <span>
      Без операций:
      <span class="data-items__count">
        {{ props.withOperationsItemsCount }}
      </span>
    </span>
  </div>
  <div :class="`base-pagination-table ${props.type}`">
    <div class="base-pagination-table__heading">
      <h3>{{ props.title }}</h3>
    </div>
    <div class="base-pagination-table__wrapper">
      <div class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <slot name="header"></slot>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td-search" colspan="3">
                <YSearch
                  :placeholder="props.placeholder"
                  show-history
                  v-model="state.searchData"
                />
              </td>
            </tr>
          </thead>
          <tbody
            class="table-yui-kit__tbody"
            @scroll="e => nextTick(() => callPagination(e))"
            ref="scroll"
          >
            <slot name="table-body"></slot>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch, ref, nextTick } from 'vue';
import { handleScroll } from '@/utils/pagination';
import {
  IBasePaginationTableProps,
  IUnmountPagination
} from './interfaces/base-pagination-table';

const emit = defineEmits(['unmountPagination', 'clearAllItemsMutation']);
const props = withDefaults(defineProps<IBasePaginationTableProps>(), {
  width: '28.2vw',
  itemsLength: 0,
  light: false,
  isShowResponsibleFilter: true,
  totalItemsCount: 0,
  isScrolling: false,
  withOperationsItemsCount: 0,
  listCbed: () => [],
  listDetal: () => [],
  placeholder: 'Поиск по обозначению и наименованию'
});

const state = reactive({
  currentPage: 0,
  searchData: '',
  isScrolling: false,
  loader: false
});

const scroll = ref(null);

watch(
  () => props.loader,
  () => {
    state.loader = props.loader;
  }
);

watch(
  () => props.listCbed,
  async newValue => {
    if (newValue.length > 0) {
      clearFilters();
      await updateData({ cbed: newValue });
    }
  }
);

watch(
  () => state.searchData,
  async () => {
    clearFilters();
    await updateData();
  }
);

watch(
  () => props.listDetal,
  async newValue => {
    if (newValue.length > 0) {
      clearFilters();
      await updateData({ cbed: props.listCbed, detal: newValue });
    }
  }
);

const scrollToTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

const clearFilters = (): void => {
  scrollToTop();
  emit('clearAllItemsMutation');
  state.isScrolling = false;
  state.currentPage = 0;
};

const updateData = async (list?: {
  cbed?: Array<any>;
  detal?: Array<any>;
}): Promise<void> => {
  const payload: IUnmountPagination = {
    page: state.currentPage,
    searchString: state.searchData,
    listCbed: JSON.stringify(list?.cbed || []),
    listDetal: JSON.stringify(list?.detal || [])
  };

  state.loader = true;
  emit('unmountPagination', payload);
  state.loader = false;
};

const paginationFetch = async () => {
  state.currentPage += 1;
  const res = await updateData();
  return res;
};

const callPagination = (event: Event): void => {
  if (scroll.value.scrollTop > 0) {
    state.loader = true;
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: props.totalItemsCount,
      allFilesLength: props.itemsLength,
      state: state,
      scrollElement: `.${props.type}`,
      el: document
    });

    state.loader = false;
  }
};

onMounted(async () => {
  clearFilters();
  await updateData();
});

defineExpose({
  clearFilters
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.data-items {
  --primary: var(--white);
  background: var(--primary);
  display: flex;
  gap: 30px;
  border-radius: 5px;
  padding: 10px 15px;
  margin-bottom: 10px;
  margin-top: 15px;

  & .data-items__count {
    color: black;
    margin-left: 3px;
  }

  & span {
    color: #757d8a;
    font-size: 16px;
  }
}

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;

  & h3 {
    color: #77a6ff;
    font-weight: bold;
    font-size: 16px;
    margin: 15px;
  }
}

div.table-yui-kit__border {
  width: var(--width, 26.9vw);
  margin: 12px;
  margin-top: 0;
  overflow: visible;
  box-sizing: content-box;
}
</style>
