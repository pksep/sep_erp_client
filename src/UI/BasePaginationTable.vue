<template>
  <div>
    <div class="data-items" :style="{ width: props.width }">
      <span
        >Кол-во:
        <span class="data-items__count">
          {{ props.totalItemsCount }}</span
        ></span
      >
      <span>
        Без операций:
        <span class="data-items__count">
          {{ props.withOperationsItemsCount }}
        </span>
      </span>
    </div>
    <div :class="`base-pagination-table ${props.type}`" ref="scrollRef">
      <MiniLoader v-if="state.loader" />
      <h3>{{ props.title }}</h3>
      <YScroll
        :style="{ width: addPxValues(props.width, '-5px'), height: '62vh' }"
      >
        <table
          class="table-yui-kit"
          :style="{ width: addPxValues(props.width, '-24px') }"
        >
          <thead class="table-yui-kit__thead">
            <slot name="header"></slot>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td-search" colspan="3">
                <YSearch
                  :placeholder="'Поиск по Артиклу и Наименованию'"
                  :showHistory="true"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </thead>
          <tbody>
            <slot name="table-body"> </slot>
            <tr class="table-yui-kit__empty"></tr>
          </tbody>
        </table>
      </YScroll>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch, ref, onUnmounted, nextTick } from 'vue';
import { handleScroll } from '@/utils/pagination';
import {
  IBasePaginationTableProps,
  IUnmountPagination
} from './interfaces/base-pagination-table';

const emit = defineEmits(['unmountPagination', 'clearAllItemsMutation']);
const props = withDefaults(defineProps<IBasePaginationTableProps>(), {
  width: '470px',
  itemsLength: 0,
  isShowResponsibleFilter: true,
  totalItemsCount: 0,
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
const scrollRef = ref(null);

const addPxValues = (pxString, appendValue) => {
  const currentValue = parseInt(pxString.replace('px', ''));
  const appendValueInt = parseInt(appendValue.replace('px', ''));
  const result = currentValue + appendValueInt;
  return result + 'px';
};

watch(
  () => props.listDetal,
  async () => {
    state.loader = true;
    clearFilters();
    await updateData();
    state.loader = false;
  }
);
watch(
  () => props.listCbed,
  async () => {
    state.loader = true;
    clearFilters();
    await updateData();
    state.loader = false;
  }
);

const clearFilters = () => {
  emit('clearAllItemsMutation');
  state.searchData = '';
  state.currentPage = 1;
};

const updateData = async () => {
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

const keySearch = async string => {
  state.loader = true;
  emit('clearAllItemsMutation');
  state.searchData = string.trim();
  state.currentPage = 1;
  await updateData();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  const res = await updateData();
  state.loader = false;
  return res;
};

const callPagination = event => {
  if (scrollRef.value) {
    state.loader = true;
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: props.totalItemsCount,
      allFilesLength: props.itemsLength,
      changeIsScrol: changeScroll,
      isScrolling: state.isScrolling,
      scrollElement: `.${props.type}`,
      el: document
    });

    state.loader = false;
  }
};

onMounted(async () => {
  state.loader = true;
  clearFilters();
  await updateData();
  state.loader = false;
  scrollRef.value = document.querySelector(`.${props.type}`);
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

defineExpose({
  clearFilters
});
</script>
<style scoped>
.data-items {
  background: white;
  border-radius: 5px;
  border: 0.5px solid #e7e7e7;
  padding: 10px 15px;
  margin-bottom: 10px;
  height: 39px;
  margin-top: 15px;
  & .data-items__count {
    color: black;
    margin-left: 5px;
  }
  & span {
    color: #757d8a;
  }
}

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: white;
  border-radius: 10px;
  height: 62vh;
  border: 0.5px solid #e0e0e0;
  overflow-y: auto;
  align-content: start;
  overflow-x: hidden;
  & h3 {
    color: #77a6ff;
    font-weight: bold;
    font-size: 16px;
    margin: 15px;
  }
}
</style>

<style>
table.table-yui-kit thead.table-yui-kit__thead {
  position: sticky;
  top: 0px;
  background: white;
}

table.table-yui-kit tr.table-yui-kit__empty {
  height: 100%;
}

table.table-yui-kit {
  width: initial;
  table-layout: fixed;
  height: 60vh;
  margin: 0 12px 12px;
  margin-bottom: 12px !important;
}

table.table-yui-kit td {
  border: initial;
  text-align: left;
}

table.table-yui-kit tr.table-yui-kit__tr {
  &:first-child {
    td.table-yui-kit__td {
      border-top: 0.5px solid #e0e0e0;
    }
  }
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 68px;
  color: #1d2433;
  &:first-child {
    border-left: 0.5px solid #e0e0e0;
  }
  &:last-child {
    border-right: 0.5px solid #e0e0e0;
  }
}

.ps__thumb-x,
.ps__rail-x {
  display: none;
}
</style>
