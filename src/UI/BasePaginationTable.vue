<template>
  <div class="base-pagination-table-component">
    <div class="data-items">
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
      <MiniLoader v-if="state.loader" />
      <div class="base-pagination-table__wrapper">
        <div
          class="table-yui-kit__border"
          @scroll="e => nextTick(() => callPagination(e))"
          ref="scroll"
        >
          <table class="table-yui-kit">
            <thead class="table-yui-kit__thead">
            <slot name="header"></slot>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td-search" colspan="3">
                <YSearch
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  :show-history="true"
                  v-model="state.searchData"
                />
              </td>
            </tr>
            </thead>
            <tbody>
            <slot name="table-body"></slot>
<!--            <tr class="table-yui-kit__empty"></tr>-->
            </tbody>
          </table>
        </div>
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
  isShowResponsibleFilter: true,
  totalItemsCount: 0,
  isScrolling: false,
  withOperationsItemsCount: 0,
  listCbed: () => [],
  listDetal: () => []
});

const state = reactive({
  currentPage: 1,
  searchData: '',
  isScrolling: false,
  loader: false
});

watch(
  () => props.listDetal,
  async () => {
    state.loader = true;
    clearFilters('');
    await updateData();
    state.loader = false;
  }
);
watch(
  () => props.listCbed,
  async () => {
    state.loader = true;
    clearFilters('');
    await updateData();
    state.loader = false;
  }
);

const scroll = ref(null);

const scrollToTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

const clearFilters = (str: string = ''): void => {
  scrollToTop();
  emit('clearAllItemsMutation');
  state.isScrolling = false;
  state.searchData = str;
  state.currentPage = 1;
};

const updateData = async (): Promise<void> => {
  state.loader = true;
  const payload: IUnmountPagination = {
    page: state.currentPage,
    searchString: state.searchData,
    listCbed: JSON.stringify(props.listCbed),
    listDetal: JSON.stringify(props.listDetal)
  };

  await emit('unmountPagination', payload);
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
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
  state.loader = true;
  clearFilters('');
  await updateData();
  state.loader = false;
});

watch(
  () => state.searchData,
  async () => {
    state.loader = true;
    clearFilters(state.searchData);
    await updateData();
    state.loader = false;
  }
);

defineExpose({
  clearFilters
});
</script>
<style>
@import url('@/assets/style/base-pagination-table-globals.css');

.base-pagination-table-component {
  & .data-items {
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

  & .base-pagination-table {
    display: grid;
    justify-items: center;
    background: white;
    border-radius: 10px;
    align-content: start;
  }

  & .base-pagination-table__heading {
    display: grid;
    justify-items: center;
    background: var(--white);
    width: 100%;
    z-index: 1;

    & h3 {
      color: #77a6ff;
      font-weight: bold;
      font-size: 16px;
      margin: 15px;
    }
  }

  & div.table-yui-kit__border {
    width: 26.9vw;
    margin: 0 12px 12px 12px;
    overflow: visible;
    box-sizing: content-box;

    & td:last-child, & th:last-child, & td.table-yui-kit__td-search{
      border-right: none !important;
    }

    & tbody {
      display: block;
      width: calc(26.9vw + 10px);
      height: calc(58vh - 120px);
      overflow-y: auto;
      margin-bottom: 10px;

      & tr {
        display: table;
        width: 26.9vw;
        table-layout: fixed;

        &:last-child{
          border-right: 0;
          border-bottom: 0.5px solid #E0E0E0;
        }
      }
    }
  }
}
</style>
